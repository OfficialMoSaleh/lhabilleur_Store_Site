import React, { useState, useEffect, useMemo } from 'react';
import CommonSection from '../components/Ui/CommonSection';
import Helmet from '../components/Helmet/Helmet';
import { Container, Row, Col } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { wishlistActions } from '../redux/slices/wishlistSlice';
import { cartActions } from '../redux/slices/cartSlice';
import { toast } from 'react-toastify';
import useAuth from '../custom-hooks/useAuth';
import ConfirmModal from '../components/Ui/ConfirmModal';
import { getProductImg, handleImgError } from '../utils/imageHelper';
import { subscribeToProducts, getInitialProducts } from '../services/productService';
import '../styles/wishlist.css';
import useLanguage from '../custom-hooks/useLanguage';

const Wishlist = () => {
  const { lang, tr, localize, categoryLabel } = useLanguage();
  const isAr = lang === 'ar';

  // Wishlist entries only store the English name, so look up the live catalog
  // to show the Arabic name (productNameAr) when it exists.
  const [catalog, setCatalog] = useState(getInitialProducts);
  useEffect(() => {
    const unsubscribe = subscribeToProducts((latest) => setCatalog(latest));
    return () => unsubscribe();
  }, []);
  const catalogById = useMemo(() => {
    const map = {};
    (catalog || []).forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [catalog]);
  const nameOf = (item) => localize(
      { productName: item.productName, productNameAr: item.productNameAr || catalogById[item.id]?.productNameAr },
      'productName'
    );

  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  const handleRemove = (id) => {
    dispatch(wishlistActions.removeFromWishlist(id));
    toast.info(tr('Item removed from wishlist', 'تمت إزالة القطعة من المفضلة'));
  };

  const handleMoveToCart = (item) => {
    if (!currentUser) {
      toast.info(tr('Please sign in to add items to your cart & sync your profile', 'يرجى تسجيل الدخول لإضافة القطع إلى السلة ومزامنة حسابك'));
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    dispatch(
      cartActions.addItem({
        id: item.id,
        productName: item.productName,
        productNameAr: item.productNameAr || catalogById[item.id]?.productNameAr,
        price: item.price,
        imgUrl: item.imgUrl,
      })
    );
    dispatch(wishlistActions.removeFromWishlist(item.id));
    toast.success(tr('Moved piece to shopping bag!', 'تم نقل القطعة إلى حقيبة التسوق!'));
  };

  return (
    <Helmet title={tr("My Wishlist", "المفضلة")}>
      <CommonSection title={isAr ? "القطع المحفوظة" : "Saved Pieces"} />

      <section className="wishlist__section py-5">
        <Container>
          {wishlistItems.length === 0 ? (
            <div className="wishlist__empty text-center py-5">
              <div className="wishlist__empty-icon mb-3">
                <i className="ri-heart-3-line"></i>
              </div>
              <h3 className="fw-bold mb-2">{isAr ? 'قائمة المفضلة فارغة' : 'Your Wishlist is Empty'}</h3>
              <p className="text-muted mb-4">
                {isAr
                  ? 'استكشف مجموعتنا واضغط على أيقونة القلب لحفظ القطع المفضلة لديك.'
                  : 'Explore our collections and tap the heart icon to save your favorite pieces for later.'}
              </p>
              <Link to="/shop" className="buy__btn">
                <i className="ri-store-2-line"></i> {isAr ? 'استكشف الأتيليه' : 'Explore Atelier'}
              </Link>
            </div>
          ) : (
            <>
              <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
                <h5 className="fw-bold m-0" style={{ color: 'var(--primary-color)' }}>
                  {isAr ? `القطع المحفوظة (${wishlistItems.length})` : `Saved Pieces (${wishlistItems.length})`}
                </h5>
                <button
                  type="button"
                  onClick={() => setIsClearModalOpen(true)}
                  className="btn btn-sm btn-outline-danger"
                >
                  <i className="ri-delete-bin-line me-1"></i> {isAr ? 'حذف الكل' : 'Clear All'}
                </button>
              </div>

              <Row className="g-4">
                {wishlistItems.map((item) => (
                  <Col key={item.id} lg="3" md="4" sm="6">
                    <div className="wishlist__card">
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="wishlist__card-remove"
                        title={tr('Remove from wishlist', 'إزالة من المفضلة')}
                        aria-label={tr('Remove item', 'إزالة القطعة')}
                      >
                        <i className="ri-close-line"></i>
                      </button>

                      <Link to={`/shop/${item.id}`} className="wishlist__card-img-link">
                        <img
                          src={getProductImg(item)}
                          onError={(e) => handleImgError(e, item)}
                          alt={nameOf(item)}
                          className="wishlist__card-img"
                        />
                      </Link>

                      <div className="wishlist__card-body">
                        <span className="wishlist__card-cat">{categoryLabel(item.category)}</span>
                        <h6 className="wishlist__card-title">
                          <Link to={`/shop/${item.id}`}>{nameOf(item)}</Link>
                        </h6>
                        <div className="wishlist__card-price">${item.price}</div>

                        <button
                          type="button"
                          onClick={() => handleMoveToCart(item)}
                          className="wishlist__move-btn w-100 mt-2"
                        >
                          <i className="ri-shopping-bag-line me-1"></i> {tr('Move to Bag', 'نقل إلى الحقيبة')}
                        </button>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </Container>
      </section>

      {/* Clear Wishlist Confirmation Modal */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={() => {
          dispatch(wishlistActions.clearWishlist());
          setIsClearModalOpen(false);
          toast.info(tr('All saved pieces removed from wishlist', 'تمت إزالة جميع القطع المحفوظة من المفضلة'));
        }}
        title={tr('Clear All Saved Pieces?', 'حذف جميع القطع المحفوظة؟')}
        badge={tr('Wishlist Action', 'إجراء على المفضلة')}
        message={tr(
          'Are you sure you want to remove all saved items from your wishlist? This action will immediately clear your saved list.',
          'هل أنت متأكد من إزالة جميع القطع من المفضلة؟ سيتم مسح قائمتك المحفوظة فوراً.'
        )}
        confirmText={tr('Yes, Clear All', 'نعم، احذف الكل')}
        cancelText={tr('Keep Pieces', 'الإبقاء على القطع')}
        confirmVariant="danger"
        icon="ri-delete-bin-line"
      />
    </Helmet>
  );
};

export default Wishlist;
