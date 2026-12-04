import React, { useState, useEffect } from 'react';
import CommonSection from '../components/Ui/CommonSection';
import Helmet from '../components/Helmet/Helmet';
import { Container, Row, Col, Form, FormGroup } from 'react-bootstrap';
import '../styles/checkout.css';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../custom-hooks/useAuth';
import { cartActions } from '../redux/slices/cartSlice';
import { createOrder } from '../services/orderService';
import { validateCoupon } from '../services/couponService';
import useStoreSettings from '../custom-hooks/useStoreSettings';
import { computeShippingFee, isDeliveryPaused, isStoreInMaintenance } from '../utils/shipping';
import ConfirmModal from '../components/Ui/ConfirmModal';
import { getProductImg, handleImgError } from '../utils/imageHelper';
import useLanguage from '../custom-hooks/useLanguage';

import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

const Checkout = () => {
  const { currentUser } = useAuth();
  const { t, tr, lang, localize } = useLanguage();
  const isAr = lang === 'ar';

  // Voucher / order messages come from services in English; show Arabic equivalents in AR mode.
  const localizeCouponMessage = (res) => {
    if (!isAr) return res.message;
    if (res.valid) {
      return `تم تطبيق كود الامتياز "${res.coupon?.code}"! وفّرت $${res.discountAmount}.`;
    }
    const msg = String(res.message || '');
    const codeMatch = msg.match(/"([^"]+)"/);
    const code = codeMatch ? codeMatch[1] : '';
    if (/inactive/i.test(msg)) return `كود الامتياز "${code}" غير مفعّل حالياً.`;
    if (/minimum purchase/i.test(msg)) {
      const nums = msg.match(/\$(\d+(?:\.\d+)?)/g) || [];
      return `يتطلب هذا الكود حداً أدنى للشراء ${nums[0] || ''}. (الإجمالي الحالي: ${nums[1] || ''})`;
    }
    if (/not found|invalid/i.test(msg) && code) return `كود الامتياز "${code}" غير موجود أو غير صالح.`;
    return 'يرجى إدخال كود قسيمة صالح.';
  };

  const localizeOrderError = (error) => {
    const msg = error?.message || '';
    if (!isAr) return msg || 'Failed to place order. Please try again.';
    const stock = msg.match(/Only (\d+) of (.+) left/);
    if (stock) return `متبقي ${stock[1]} فقط من ${stock[2]}.`;
    if (/sign in/i.test(msg)) return 'يرجى تسجيل الدخول لإتمام الطلب.';
    if (/shipping details/i.test(msg)) return 'يرجى استكمال جميع بيانات الشحن.';
    if (/Voucher "([^"]+)" was not found/.test(msg)) return 'كود القسيمة غير موجود.';
    return 'تعذّر إتمام الطلب. يرجى المحاولة مرة أخرى.';
  };

  const paymentMethodLabel = (method) => {
    if (method === 'InstaPay / Mobile Wallet') return t('pay_instapay');
    if (method === 'PayPal / Online Card') return t('pay_paypal');
    return t('pay_cod');
  };
  const cartItems = useSelector((state) => state.cart.cartItems);
  const totalQty = useSelector((state) => state.cart.totalQuantity);
  const totalAmount = useSelector((state) => state.cart.totalAmount);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [paymentRef, setPaymentRef] = useState('');
  const [isOrderConfirmOpen, setIsOrderConfirmOpen] = useState(false);

  // VIP Promo Voucher State
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);

  const storeSettings = useStoreSettings();
  const storeOnline = !isStoreInMaintenance(storeSettings);
  const deliveryPaused = isDeliveryPaused(storeSettings);
  // Free-delivery threshold is checked on the subtotal before the voucher (same as the server).
  const shippingFee = computeShippingFee(totalAmount, storeSettings);

  const finalDueAmount = Math.max(0, totalAmount - discountAmount) + shippingFee;

  const handleApplyCoupon = async (e) => {
    if (e) e.preventDefault();
    if (!couponCodeInput.trim()) {
      toast.warning(tr('Please enter a voucher code', 'يرجى إدخال كود القسيمة'));
      return;
    }
    setCouponLoading(true);
    try {
      const res = await validateCoupon(couponCodeInput, totalAmount);
      if (res.valid) {
        setAppliedCoupon(res.coupon);
        setDiscountAmount(res.discountAmount);
        toast.success(localizeCouponMessage(res));
      } else {
        toast.error(localizeCouponMessage(res));
      }
    } catch (err) {
      toast.error(tr('Failed to validate voucher', 'تعذّر التحقق من القسيمة'));
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCodeInput('');
    toast.info(tr('Voucher privilege removed', 'تمت إزالة القسيمة'));
  };

  const [formData, setFormData] = useState(() => {
    const savedFormData = localStorage.getItem('checkoutFormData');
    return savedFormData
      ? JSON.parse(savedFormData)
      : {
        name: '',
        email: '',
        phoneNumber: '',
        address: '',
        city: '',
        postalCode: '',
        country: '',
      };
  });

  const { name, email, phoneNumber, address, city, postalCode, country } = formData;

  // Auto-fill user name, email, saved address and phone number from profile
  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || currentUser.displayName || '',
        email: prev.email || currentUser.email || '',
      }));

      // If address or phone are missing, pull from Firestore user profile
      const fetchSavedProfile = async () => {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setFormData((prev) => ({
              ...prev,
              phoneNumber: prev.phoneNumber || data.phoneNumber || '',
              address: prev.address || data.address || '',
              city: prev.city || data.city || '',
              postalCode: prev.postalCode || data.postalCode || '',
              country: prev.country || data.country || 'Egypt',
            }));
          }
        } catch (e) {
          // fallback quietly
        }
      };

      fetchSavedProfile();
    }
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  useEffect(() => {
    localStorage.setItem('checkoutFormData', JSON.stringify(formData));
  }, [formData]);

  const handlePlaceOrder = (e) => {
    if (e) e.preventDefault();

    if (!storeOnline) {
      toast.warning(tr('The atelier is in maintenance mode. Orders are paused for now.', 'الأتيليه في وضع الصيانة حالياً، واستقبال الطلبات متوقف مؤقتاً.'));
      return;
    }

    if (deliveryPaused) {
      toast.warning(tr('Delivery is paused right now. Please try again later.', 'التوصيل متوقف حالياً. يرجى المحاولة لاحقاً.'));
      return;
    }

    if (totalQty === 0) {
      toast.error(tr('Your cart is empty', 'حقيبة التسوق فارغة'));
      return navigate('/shop');
    }

    if (!currentUser) {
      toast.info(tr('Please sign in to complete your purchase', 'يرجى تسجيل الدخول لإتمام عملية الشراء'));
      return navigate('/login', { state: { from: '/checkout' } });
    }

    if (
      !name.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim() ||
      !country.trim()
    ) {
      toast.error(tr('Please fill in all shipping details', 'يرجى استكمال جميع بيانات الشحن'));
      return;
    }

    if (paymentMethod === 'InstaPay / Mobile Wallet' && !paymentRef.trim()) {
      toast.error(tr('Please enter your InstaPay / Wallet transfer reference or sender number', 'يرجى إدخال مرجع التحويل عبر إنستاباي / المحفظة أو رقم المُرسِل'));
      return;
    }

    // Open confirmation modal to confirm order placement
    setIsOrderConfirmOpen(true);
  };

  const executeOrderPlacement = async () => {
    setLoading(true);

    try {
      const order = await createOrder({
        userId: currentUser.uid,
        userEmail: currentUser.email || email.trim(),
        customerName: name.trim(),
        phoneNumber: phoneNumber.trim(),
        shippingAddress: {
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
          ...(paymentRef.trim() ? { paymentRef: paymentRef.trim() } : {}),
        },
        cartItems,
        totalAmount: finalDueAmount,
        totalQty,
        paymentMethod,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        discountAmount: discountAmount || 0,
        shippingFee,
      });

      // Clear Redux Cart & Local Storage Cart
      dispatch(cartActions.clearCart());

      setIsOrderConfirmOpen(false);
      toast.success(tr(`Order placed successfully! Reference: ${order.orderNumber}`, `تم تسجيل طلبك بنجاح! رقم المرجع: ${order.orderNumber}`), {
        autoClose: 3500,
      });

      setLoading(false);
      navigate('/orders');
    } catch (error) {
      setLoading(false);
      console.error('Failed to create order:', error);
      toast.error(localizeOrderError(error));
    }
  };

  return (
    <Helmet title={tr('Checkout', 'إتمام الطلب')}>
      <CommonSection title={t('chk_title')} />
      <section className="checkout__section py-5">
        <Container>
          <Row className="g-4">
            <Col lg="7" md="12">
              <div className="checkout__billing-card">
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <h4 className="fw-bold m-0" style={{ color: 'var(--primary-color)' }}>
                    {t('chk_billing')}
                  </h4>
                  <span className="badge bg-light text-dark border px-3 py-2">
                    <i className="ri-truck-line me-1 text-primary"></i> {isAr ? 'توصيل سريع مجاني' : 'Free Express Delivery'}
                  </span>
                </div>

                <Form className="billing__form" onSubmit={handlePlaceOrder}>
                  <Row className="g-3">
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'الاسم الكامل' : 'Full Name'}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('e.g. John Doe', 'مثال: أحمد محمود')}
                          name="name"
                          value={name}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</label>
                        <input
                          type="email"
                          className="form-control"
                          placeholder={tr('e.g. john@example.com', 'مثال: name@example.com')}
                          name="email"
                          value={email}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'رقم الهاتف' : 'Phone Number'}</label>
                        <input
                          type="tel"
                          className="form-control"
                          placeholder={tr('e.g. +1 555 123 4567', 'مثال: 01001234567')}
                          name="phoneNumber"
                          value={phoneNumber}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'الدولة' : 'Country'}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('e.g. United States', 'مثال: مصر')}
                          name="country"
                          value={country}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="12">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'عنوان الشارع بالتفصيل' : 'Street Address'}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('Apartment, suite, unit, building, floor', 'الشقة، المبنى، الدور، اسم الشارع')}
                          name="address"
                          value={address}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'المدينة' : 'City'}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('e.g. New York', 'مثال: القاهرة')}
                          name="city"
                          value={city}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                    <Col md="6">
                      <FormGroup className="form__group">
                        <label className="form-label fw-semibold text-muted small">{isAr ? 'الرمز البريدي' : 'Postal Code / Zip'}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('e.g. 10001', 'مثال: 11511')}
                          name="postalCode"
                          value={postalCode}
                          onChange={handleChange}
                          required
                        />
                      </FormGroup>
                    </Col>
                  </Row>

                  <div className="checkout__payment-method mt-4 p-3 rounded border">
                    <h6 className="fw-bold mb-3">{t('pay_title')}</h6>

                    {/* Option 1: Cash on Delivery */}
                    <div className="mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="radio"
                          id="cod"
                          name="paymentMethod"
                          checked={paymentMethod === 'Cash on Delivery'}
                          onChange={() => setPaymentMethod('Cash on Delivery')}
                          className="form-check-input mt-0"
                        />
                        <label htmlFor="cod" className="form-check-label fw-bold mb-0 cursor-pointer">
                          {t('pay_cod')}
                        </label>
                      </div>
                      <p className="text-muted small mt-1 mb-0 ms-4">
                        {t('pay_cod_desc')}
                      </p>
                    </div>

                    {/* Option 2: InstaPay / Mobile Wallet (Free, 0% Fee) */}
                    <div className="mb-3 pt-2 border-top">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="radio"
                          id="instapay"
                          name="paymentMethod"
                          checked={paymentMethod === 'InstaPay / Mobile Wallet'}
                          onChange={() => setPaymentMethod('InstaPay / Mobile Wallet')}
                          className="form-check-input mt-0"
                        />
                        <label htmlFor="instapay" className="form-check-label fw-bold mb-0 cursor-pointer">
                          {t('pay_instapay')} <span className="badge bg-success ms-1">{t('pay_instapay_badge')}</span>
                        </label>
                      </div>
                      {paymentMethod === 'InstaPay / Mobile Wallet' && (
                        <div className="ms-4 mt-2 p-2 rounded bg-light border">
                          <div className="small mb-2">
                            {tr('Transfer', 'حوّل')} <strong>${finalDueAmount.toLocaleString()}</strong> {tr('to:', 'إلى:')}{' '}
                            <strong className="text-dark">
                              {storeSettings.instapayHandle || 'lhabilleur@instapay'}
                            </strong>
                          </div>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder={tr('Enter Transfer Reference / Sender Phone *', 'أدخل مرجع التحويل / رقم هاتف المُرسِل *')}
                            value={paymentRef}
                            onChange={(e) => setPaymentRef(e.target.value)}
                          />
                        </div>
                      )}
                    </div>

                    {/* Option 3: PayPal / Online Card (Free Sandbox) */}
                    <div className="pt-2 border-top">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="radio"
                          id="paypal"
                          name="paymentMethod"
                          checked={paymentMethod === 'PayPal / Online Card'}
                          onChange={() => setPaymentMethod('PayPal / Online Card')}
                          className="form-check-input mt-0"
                        />
                        <label htmlFor="paypal" className="form-check-label fw-bold mb-0 cursor-pointer">
                          {t('pay_paypal')} <span className="badge bg-secondary ms-1">{t('pay_paypal_badge')}</span>
                        </label>
                      </div>
                      {paymentMethod === 'PayPal / Online Card' && (
                        <div className="ms-4 mt-2 p-2 rounded bg-light border small">
                          {storeSettings.paypalLink ? (
                            <div className="mb-2">
                              {tr('Pay via', 'ادفع عبر')}{' '}
                              <a
                                href={storeSettings.paypalLink}
                                target="_blank"
                                rel="noreferrer"
                                className="fw-bold text-decoration-underline"
                              >
                                {storeSettings.paypalLink}
                              </a>{' '}
                              {tr('then paste your transaction ID below (optional in sandbox).', 'ثم الصق رقم العملية بالأسفل (اختياري في الوضع التجريبي).')}
                            </div>
                          ) : (
                            <div className="text-muted mb-2">
                              {tr('Sandbox mode active — no real card charge. You can connect PayPal.Me or Paymob/Stripe keys anytime in Atelier Settings.', 'الوضع التجريبي مفعّل — لن يتم خصم أي مبلغ فعلي من بطاقتك.')}
                            </div>
                          )}
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder={tr('Optional PayPal / Card Reference ID', 'رقم مرجع PayPal / البطاقة (اختياري)')}
                            value={paymentRef}
                            onChange={(e) => setPaymentRef(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </Form>
              </div>
            </Col>

            <Col lg="5" md="12">
              <div className="checkout__summary-card">
                <h5 className="fw-bold mb-3 pb-2 border-bottom text-white">{isAr ? 'ملخص الطلب' : 'Order Summary'}</h5>

                {/* Items preview list */}
                <div className="checkout__items-list mb-3">
                  {cartItems.length > 0 ? (
                    cartItems.map((item) => (
                      <div key={item.id} className="checkout__item-row d-flex align-items-center gap-3 py-2">
                        <img
                          src={getProductImg(item)}
                          onError={(e) => handleImgError(e, item)}
                          alt={localize(item, 'productName')}
                          className="checkout__item-img rounded"
                        />
                        <div className="flex-grow-1 min-w-0">
                          <h6 className="checkout__item-title text-white mb-0 text-truncate">
                            {localize(item, 'productName')}
                          </h6>
                          <span className="text-white-50 small">
                            {tr('Qty:', 'الكمية:')} {item.quantity} × ${item.price}
                          </span>
                        </div>
                        <span className="text-white fw-bold">${item.totalPrice}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-white-50 py-3 text-center">{tr('Your cart is empty', 'حقيبة التسوق فارغة')}</div>
                  )}
                </div>

                {/* VIP Privilege Voucher Input */}
                <div className="checkout__coupon-box p-3 rounded mb-3" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px dashed rgba(212, 175, 55, 0.4)' }}>
                  <label className="text-warning small fw-bold mb-2 d-flex align-items-center gap-1">
                    <i className="ri-coupon-3-line"></i> {isAr ? 'قسيمة امتياز VIP / كود الخصم' : 'VIP Privilege Voucher / Promo Code'}
                  </label>
                  {!appliedCoupon ? (
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm text-uppercase fw-semibold"
                        placeholder={tr('e.g. ATELIER10, LUXURY50', 'مثال: ATELIER10، LUXURY50')}
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon(e)}
                        style={{ background: 'rgba(0, 0, 0, 0.3)', color: '#fff', borderColor: 'rgba(255, 255, 255, 0.2)' }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-warning text-nowrap px-3"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading}
                      >
                        {couponLoading ? (isAr ? 'جاري التحقق...' : 'Checking...') : (isAr ? 'تطبيق' : 'Apply')}
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      <div>
                        <span className="badge bg-success me-2">{appliedCoupon.code}</span>
                        <span className="text-white small fw-bold">{tr(`-$${discountAmount} Off`, `خصم $${discountAmount}`)}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm text-danger p-0 border-0"
                        onClick={handleRemoveCoupon}
                        title={tr('Remove code', 'إزالة الكود')}
                      >
                        <i className="ri-close-circle-fill fs-5"></i>
                      </button>
                    </div>
                  )}
                  <small className="text-white-50 d-block mt-1" style={{ fontSize: '0.72rem' }}>
                    {isAr ? (
                      <>أكواد حصرية: <strong>ATELIER10</strong> (خصم 10%)، <strong>LUXURY50</strong> (خصم $50 للطلبات فوق $300)</>
                    ) : (
                      <>Exclusive codes: <strong>ATELIER10</strong> (10% off), <strong>LUXURY50</strong> ($50 off &gt;$300)</>
                    )}
                  </small>
                </div>

                <div className="checkout__totals border-top pt-3">
                  <div className="d-flex justify-content-between text-white-50 mb-2">
                    <span>{isAr ? 'إجمالي الكمية:' : 'Total Quantity:'}</span>
                    <span className="text-white">{totalQty} {isAr ? 'قطع' : 'items'}</span>
                  </div>
                  <div className="d-flex justify-content-between text-white-50 mb-2">
                    <span>{isAr ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                    <span className="text-white">${totalAmount}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="d-flex justify-content-between text-warning mb-2 fw-semibold">
                      <span>{isAr ? `خصم الكوبون (${appliedCoupon?.code}):` : `Voucher Discount (${appliedCoupon?.code}):`}</span>
                      <span>-${discountAmount}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between text-white-50 mb-3">
                    <span>{isAr ? 'الشحن السريع:' : 'Express Delivery:'}</span>
                    {shippingFee > 0 ? (
                      <span className="text-white fw-bold">${shippingFee}</span>
                    ) : (
                      <span className="text-success fw-bold">{tr('FREE', 'مجاني')}</span>
                    )}
                  </div>
                  <div className="d-flex justify-content-between align-items-center pt-3 border-top mb-4">
                    <h5 className="text-white fw-bold mb-0">{tr('Total Due:', 'الإجمالي المستحق:')}</h5>
                    <div className="text-end">
                      {discountAmount > 0 && (
                        <span className="text-white-50 text-decoration-line-through small d-block">
                          ${totalAmount}
                        </span>
                      )}
                      <h4 className="text-warning fw-bolder mb-0">${finalDueAmount}</h4>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={loading || totalQty === 0 || !storeOnline || deliveryPaused}
                    className="checkout__order-btn w-100"
                  >
                    {loading ? (
                      <>
                        <i className="ri-loader-4-line ri-spin me-2"></i> {tr('Placing Order...', 'جارٍ تسجيل الطلب...')}
                      </>
                    ) : (
                      <>
                        {tr('Place Order', 'تأكيد الطلب')} (${finalDueAmount}) <i className={`ri-arrow-${isAr ? 'left' : 'right'}-line ms-1`}></i>
                      </>
                    )}
                  </button>

                  <div className="text-center mt-3">
                    <Link to="/cart" className="text-white-50 small text-decoration-underline">
                      {isAr ? '→ تعديل محتويات الحقيبة' : '← Modify Cart Items'}
                    </Link>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Order Placement Confirmation Modal */}
      <ConfirmModal
        isOpen={isOrderConfirmOpen}
        onClose={() => !loading && setIsOrderConfirmOpen(false)}
        onConfirm={executeOrderPlacement}
        title={tr('Confirm Order Commission', 'تأكيد الطلب')}
        badge={tr('Final Confirmation', 'التأكيد النهائي')}
        message={tr('Please review your delivery destination and total before finalizing your order placement with the Atelier.', 'يرجى مراجعة عنوان التوصيل والإجمالي قبل تأكيد طلبك لدى الأتيليه.')}
        confirmText={tr('Confirm & Place Order', 'تأكيد وإرسال الطلب')}
        cancelText={tr('Review Details', 'مراجعة البيانات')}
        confirmVariant="primary"
        icon="ri-checkbox-circle-line"
        isLoading={loading}
      >
        <div className="confirm-modal__details-card">
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted small">{tr('Items Total:', 'إجمالي القطع:')}</span>
            <strong className="text-dark small">
              {isAr ? `${totalQty} ${totalQty > 1 ? 'قطع' : 'قطعة'}` : `${totalQty} piece${totalQty > 1 ? 's' : ''}`} (${totalAmount})
            </strong>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted small">{tr('Deliver To:', 'التوصيل إلى:')}</span>
            <strong className="text-dark small text-end" style={{ maxWidth: '240px' }}>
              {name.trim()} &bull; {address.trim()}, {city.trim()}
            </strong>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted small">{tr('Phone:', 'الهاتف:')}</span>
            <strong className="text-dark small">{phoneNumber.trim()}</strong>
          </div>
          <div className="d-flex justify-content-between border-top pt-2">
            <span className="text-muted small">{tr('Payment Method:', 'طريقة الدفع:')}</span>
            <span className="badge bg-success small">{paymentMethodLabel(paymentMethod)}</span>
          </div>
        </div>
      </ConfirmModal>
    </Helmet>
  );
};

export default Checkout;