import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { subscribeToProducts, getInitialProducts, getProductById } from "../services/productService";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/Ui/CommonSection";
import "../styles/product-details.css";
import ProductsList from "../components/Ui/ProductsList";
import { useDispatch, useSelector } from "react-redux";
import { cartActions } from "../redux/slices/cartSlice";
import { wishlistActions } from "../redux/slices/wishlistSlice";
import { toast } from "react-toastify";
import useAuth from "../custom-hooks/useAuth";
import { fetchProductReviews, addProductReview } from "../services/reviewService";
import RecentlyViewed from "../components/Ui/RecentlyViewed";
import { addToRecentlyViewed } from "../services/recentlyViewedService";
import { getProductImg, handleImgError } from "../utils/imageHelper";
import SizeGuideModal from "../components/Ui/SizeGuideModal";
import useLanguage from "../custom-hooks/useLanguage";

const specDetails = {
  sofa: {
    dimensions: '88"W × 38"D × 34"H',
    dimensionsAr: 'عرض 88" × عمق 38" × ارتفاع 34"',
    materials: "Kiln-Dried FSC® Hardwood & Velvet",
    materialsAr: "خشب صلب معتمد من FSC® مجفف بالأفران ومخمل",
    warranty: "10-Year Structural Frame Guarantee",
    warrantyAr: "ضمان الهيكل الإنشائي لمدة 10 سنوات",
    delivery: "White-Glove In-Home Assembly",
    deliveryAr: "توصيل مؤمّن مع التركيب داخل المنزل",
  },
  chair: {
    dimensions: '32"W × 34"D × 36"H',
    dimensionsAr: 'عرض 32" × عمق 34" × ارتفاع 36"',
    materials: "Solid European Ash & Bouclé Fabric",
    materialsAr: "خشب الدردار الأوروبي الصلب وقماش البوكليه",
    warranty: "5-Year Craftsmanship Guarantee",
    warrantyAr: "ضمان الصناعة الحرفية لمدة 5 سنوات",
    delivery: "Express Courier (3-5 Business Days)",
    deliveryAr: "شحن سريع (3-5 أيام عمل)",
  },
  table: {
    dimensions: '78"W × 38"D × 30"H (Standard Proportion)',
    dimensionsAr: 'عرض 78" × عمق 38" × ارتفاع 30" (المقاس القياسي)',
    materials: "Honed Natural Marble, Solid Ash & European Oak",
    materialsAr: "رخام طبيعي مصقول وخشب الدردار الصلب والبلوط الأوروبي",
    warranty: "10-Year Structural Frame Guarantee",
    warrantyAr: "ضمان الهيكل الإنشائي لمدة 10 سنوات",
    delivery: "White-Glove In-Home Assembly",
    deliveryAr: "توصيل مؤمّن مع التركيب داخل المنزل",
  },
  lighting: {
    dimensions: 'Adjustable Drop / Cord (Up to 72"H)',
    dimensionsAr: 'سلك تعليق قابل للضبط (حتى ارتفاع 72")',
    materials: "Solid Brushed Brass & Mouth-Blown Frosted Glass",
    materialsAr: "نحاس مصقول صلب وزجاج مصنفر منفوخ يدويًا",
    warranty: "5-Year Fixture & Electrical Guarantee",
    warrantyAr: "ضمان الوحدة والتوصيلات الكهربائية لمدة 5 سنوات",
    delivery: "Insured Fragile-Care Express Delivery",
    deliveryAr: "توصيل سريع مؤمّن مع عناية خاصة بالقطع الهشة",
  },
  decor: {
    dimensions: 'Artisanal Dimensions (Handcrafted)',
    dimensionsAr: 'أبعاد حرفية (مصنوعة يدويًا)',
    materials: "Stoneware Ceramic, Belgian Linen & Cast Brass",
    materialsAr: "سيراميك حجري وكتان بلجيكي ونحاس مصبوب",
    warranty: "3-Year Artisan Authenticity Guarantee",
    warrantyAr: "ضمان أصالة الحرفة لمدة 3 سنوات",
    delivery: "Secure Shock-Proof Packaging",
    deliveryAr: "تغليف آمن مقاوم للصدمات",
  },
};

function ProductDetails() {
  const { lang, tr, localize, categoryLabel } = useLanguage();
  const isAr = lang === 'ar';
  const [tab, setTab] = useState("desc");
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  
  // Authenticated review states
  const [userRating, setUserRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const { id } = useParams();
  const [allProducts, setAllProducts] = useState(getInitialProducts);
  const [asyncProduct, setAsyncProduct] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((latest) => {
      setAllProducts(latest);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // If product not found in current cached products list, fetch it by ID directly
    const found = allProducts.find((item) => item.id === id);
    if (!found) {
      getProductById(id).then((p) => {
        if (p) setAsyncProduct(p);
      });
    }
  }, [id, allProducts]);

  const product = allProducts.find((item) => item.id === id) || asyncProduct;

  const [reviewsList, setReviewsList] = useState(product ? product.reviews || [] : []);

  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);
  const isWishlisted = product ? wishlistItems.some((w) => w.id === product.id) : false;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setQuantity(1);
      setReviewText("");
      setUserRating(5);
      addToRecentlyViewed(product);

      // Fetch live verified reviews from Firestore
      const loadReviews = async () => {
        try {
          const remoteReviews = await fetchProductReviews(product.id);
          if (remoteReviews && remoteReviews.length > 0) {
            setReviewsList([...remoteReviews, ...(product.reviews || [])]);
          } else {
            setReviewsList(product.reviews || []);
          }
        } catch (err) {
          setReviewsList(product.reviews || []);
        }
      };
      loadReviews();
    }
  }, [product]);

  if (!product) {
    return (
      <Helmet title={tr('Product Not Found', 'القطعة غير موجودة')}>
        <CommonSection title={tr('Product Not Found', 'القطعة غير موجودة')} />
        <Container className="py-5 text-center">
          <h2 className="fw-bold mb-3">{tr('Piece not found!', 'لم يتم العثور على القطعة!')}</h2>
          <p className="text-muted mb-4">
            {tr(
              'The piece you are looking for is no longer available in the current atelier catalog.',
              'القطعة التي تبحث عنها لم تعد متوفرة في كتالوج الأتيليه الحالي.'
            )}
          </p>
          <Link to="/shop" className="buy__btn">
            {tr('Return to Collection', 'العودة إلى المجموعة')}
          </Link>
        </Container>
      </Helmet>
    );
  }

  const { price, category } = product;
  const productName = localize(product, 'productName');
  const description = localize(product, 'description');
  const shortDesc = localize(product, 'shortDesc');
  const categoryName = categoryLabel(category);

  // Live calculated average rating and review count
  const totalRatingsSum = reviewsList.reduce((acc, curr) => acc + Number(curr.rating || 5), 0);
  const calculatedAvgRating = reviewsList.length > 0
    ? (totalRatingsSum / reviewsList.length).toFixed(1)
    : Number(product.avgRating || 4.8).toFixed(1);
  const totalReviewsCount = reviewsList.length;

  const rawSpecs = specDetails[category] || {
    dimensions: 'Standard Luxury Dimensions',
    dimensionsAr: 'أبعاد فاخرة قياسية',
    materials: 'Artisanal Handcrafted Materials',
    materialsAr: 'خامات حرفية مصنوعة يدويًا',
    warranty: '5-Year Atelier Warranty',
    warrantyAr: 'ضمان الأتيليه لمدة 5 سنوات',
    delivery: 'Complimentary Express Courier',
    deliveryAr: 'شحن سريع مجاني',
  };
  const specs = {
    dimensions: localize(rawSpecs, 'dimensions'),
    materials: localize(rawSpecs, 'materials'),
    warranty: localize(rawSpecs, 'warranty'),
    delivery: localize(rawSpecs, 'delivery'),
  };

  const relatedProducts = allProducts.filter(
    (item) => item.category === category && item.id !== product.id
  ).slice(0, 4);

  const originalPrice = Math.round(price * 1.25);
  const installmentAmount = (price / 4).toFixed(2);

  const stockCount = product.stockQuantity !== undefined ? Number(product.stockQuantity) : product.stock !== undefined ? Number(product.stock) : 14;
  const isOutOfStock = product.inStock === false || stockCount <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.warning(tr('This piece is currently fully committed / out of stock.', 'هذه القطعة محجوزة بالكامل / نفذت الكمية حاليًا.'));
      return;
    }

    if (!currentUser) {
      toast.info(tr('Please sign in to add items to your cart & sync your profile', 'يرجى تسجيل الدخول لإضافة القطع إلى السلة ومزامنة ملفك الشخصي'));
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    for (let i = 0; i < quantity; i++) {
      dispatch(
        cartActions.addItem({
          id: product.id,
          imgUrl: product.imgUrl,
          productName: product.productName,
          productNameAr: product.productNameAr,
          price: product.price,
        })
      );
    }
    toast.success(
      isAr
        ? `أُضيفت ${quantity} ${quantity > 1 ? 'قطع' : 'قطعة'} إلى حقيبة التسوق`
        : `Added ${quantity} piece${quantity > 1 ? 's' : ''} to shopping bag`
    );
  };

  const handleBuyNow = () => {
    if (!currentUser) {
      toast.info(tr('Please sign in to proceed with your order', 'يرجى تسجيل الدخول لمتابعة طلبك'));
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    handleAddToCart();
    navigate('/checkout');
  };

  const handleToggleWishlist = () => {
    if (!currentUser) {
      toast.info(tr('Please sign in to save pieces to your wishlist', 'يرجى تسجيل الدخول لحفظ القطع في المفضلة'));
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    dispatch(wishlistActions.toggleWishlist(product));
    if (isWishlisted) {
      toast.info(tr('Removed from saved wishlist', 'أُزيلت من المفضلة'));
    } else {
      toast.success(tr('Saved to your wishlist!', 'حُفظت في المفضلة!'));
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      toast.info(tr("Please sign in to submit a client appraisal", "يرجى تسجيل الدخول لإرسال تقييمك"));
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (!userRating || userRating < 1 || userRating > 5) {
      toast.error(tr("Please choose a rating star (1 to 5)", "يرجى اختيار تقييم من 1 إلى 5 نجوم"));
      return;
    }

    if (!reviewText.trim()) {
      toast.error(tr("Please enter your appraisal commentary", "يرجى كتابة تعليقك على القطعة"));
      return;
    }

    setIsSubmittingReview(true);
    try {
      const savedReview = await addProductReview({
        productId: product.id,
        userId: currentUser.uid,
        userName: currentUser.displayName,
        userEmail: currentUser.email,
        userPhoto: currentUser.photoURL,
        rating: userRating,
        text: reviewText.trim(),
      });

      setReviewsList((prev) => [savedReview, ...prev]);
      setReviewText("");
      setUserRating(5);
      toast.success(tr("Thank you! Your verified appraisal has been recorded.", "شكرًا لك! تم تسجيل تقييمك الموثق."));
    } catch (err) {
      toast.error(tr("Failed to post appraisal. Please try again.", "تعذّر نشر التقييم. يرجى المحاولة مرة أخرى."));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <Helmet title={productName}>
      <CommonSection title={productName} />

      <section className="product__details-section">
        <Container>
          <Row className="g-5">
            {/* Left Column: Image Gallery Showcase */}
            <Col lg="6" md="12">
              <div className="product__gallery-wrapper">
                <div className="product__showcase-main">
                  <span className="product__showcase-badge">{isAr ? 'صناعة الأتيليه' : 'ATELIER CRAFT'}</span>
                  <img
                    src={getProductImg(product)}
                    onError={(e) => handleImgError(e, product)}
                    alt={productName}
                    width="500"
                    height="380"
                    fetchpriority="high"
                    decoding="async"
                  />
                </div>

                {/* Related Designs in this Category with instant navigation */}
                {relatedProducts.length > 0 && (
                  <div className="product__category-designs">
                    <div className="product__category-designs-header">
                      <span className="product__category-designs-title">
                        <i className="ri-layout-grid-line me-1"></i> {isAr ? `تصاميم أخرى من ${categoryName}:` : `More ${categoryName.toUpperCase()} Designs:`}
                      </span>
                      <span className="text-muted small">{isAr ? 'اختر قطعة للتبديل' : 'Select piece to switch'}</span>
                    </div>

                    <div className="product__thumbnails-row">
                      {/* Current Product */}
                      <div
                        className="product__thumb-item active current-piece"
                        title={`${productName} (${tr('Current Piece', 'القطعة الحالية')})`}
                      >
                        <img
                          src={getProductImg(product)}
                          onError={(e) => handleImgError(e, product)}
                          alt={productName}
                          width="70"
                          height="70"
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="thumb-current-indicator">{isAr ? 'الحالية' : 'Current'}</span>
                      </div>

                      {/* Other Pieces in the Same Category */}
                      {relatedProducts.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="product__thumb-item"
                          onClick={() => navigate(`/shop/${item.id}`)}
                          title={`${tr('Switch to:', 'التبديل إلى:')} ${localize(item, 'productName')} ($${item.price})`}
                        >
                          <img
                            src={getProductImg(item)}
                            onError={(e) => handleImgError(e, item)}
                            alt={localize(item, 'productName')}
                            width="70"
                            height="70"
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="thumb-price-tag">${item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Col>

            {/* Right Column: In-Depth Product Information & Actions */}
            <Col lg="6" md="12">
              <div className="product__info-wrapper">
                <div className="product__brand-label">{tr("L'HABILLEUR ATELIER", 'أتيليه لابييه')} &bull; {isAr ? categoryName : categoryName.toUpperCase()}</div>
                <h1 className="product__title">{productName}</h1>

                {/* Stock Indicator & Rating */}
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                  <div className="product__stock-indicator">
                    <span
                      className="product__pulse-dot"
                      style={{
                        background: isOutOfStock
                          ? '#ef4444'
                          : stockCount <= 5
                          ? '#f59e0b'
                          : '#10b981',
                        boxShadow: isOutOfStock
                          ? '0 0 8px rgba(239, 68, 68, 0.7)'
                          : stockCount <= 5
                          ? '0 0 8px rgba(245, 158, 11, 0.7)'
                          : '0 0 8px rgba(16, 185, 129, 0.7)',
                      }}
                    ></span>
                    <span style={{ color: isOutOfStock ? '#f87171' : stockCount <= 5 ? '#fbbf24' : '#cbd5e1' }}>
                      {isOutOfStock
                        ? (isAr ? 'نفذت الكمية • الطلب متوقف مؤقتاً' : 'Out of Stock • Commission on Hold')
                        : stockCount <= 5
                        ? (isAr ? `مخزون محدود • متبقي ${stockCount} قطع فقط` : `Limited Stock • Only ${stockCount} pieces left in Atelier`)
                        : (isAr ? `متوفر • ${stockCount} قطعة جاهزة للشحن` : `In Stock • ${stockCount} pieces ready for white-glove dispatch`)}
                    </span>
                  </div>

                  <div className="product__rating-summary">
                    <div className="product__rating-stars">
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-half-s-fill"></i>
                    </div>
                    <span className="product__rating-label">{calculatedAvgRating}</span>
                    <span
                      className="product__rating-link"
                      onClick={() => setTab("rev")}
                    >
                      ({totalReviewsCount} {isAr ? 'تقييم' : 'reviews'})
                    </span>
                  </div>
                </div>

                {/* Pricing & Installments Box */}
                <div className="product__pricing-box">
                  <div className="product__price-row">
                    <span className="product__price-current">${price}</span>
                    <span className="product__price-original">${originalPrice}</span>
                    <span className="product__price-save">{isAr ? 'وفر 20%' : 'Save 20%'}</span>
                  </div>
                  <p className="product__installment-text">
                    <i className="ri-shield-flash-line me-1 text-primary"></i>
                    {isAr
                      ? <>أو 4 دفعات بدون فوائد بقيمة <strong>${installmentAmount}</strong> شهرياً.</>
                      : <>Or 4 interest-free installments of <strong>${installmentAmount}</strong> with Atelier Pay.</>}
                  </p>
                </div>

                {/* Short Description */}
                <p className="product__description-snippet">{shortDesc}</p>

                {/* Interactive Purchase Controls */}
                <div className="product__cta-box">
                  <div className="product__cta-row">
                    <div className="product__qty-stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={isOutOfStock}
                        aria-label={tr('Decrease quantity', 'تقليل الكمية')}
                      >
                        <i className="ri-subtract-line"></i>
                      </button>
                      <span>{isOutOfStock ? 0 : quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
                        disabled={isOutOfStock || quantity >= stockCount}
                        aria-label={tr('Increase quantity', 'زيادة الكمية')}
                      >
                        <i className="ri-add-line"></i>
                      </button>
                    </div>

                    <button
                      type="button"
                      className={`product__add-bag-btn ${isOutOfStock ? 'disabled opacity-50' : ''}`}
                      onClick={handleAddToCart}
                      disabled={isOutOfStock}
                    >
                      <i className="ri-shopping-bag-line"></i>{' '}
                      {isOutOfStock
                        ? (isAr ? 'نفذت الكمية' : 'Fully Committed')
                        : (isAr ? `أضف إلى الحقيبة ($${price * quantity})` : `Add to Bag ($${price * quantity})`)}
                    </button>

                    <button
                      type="button"
                      className={`product__wishlist-cta ${isWishlisted ? 'active' : ''}`}
                      onClick={handleToggleWishlist}
                      title={isWishlisted ? tr('Saved in Wishlist', 'محفوظة في المفضلة') : tr('Save to Wishlist', 'حفظ في المفضلة')}
                      aria-label={tr('Toggle wishlist', 'تبديل المفضلة')}
                    >
                      <i className={isWishlisted ? 'ri-heart-fill' : 'ri-heart-line'}></i>
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`product__buy-now-btn ${isOutOfStock ? 'disabled opacity-50' : ''}`}
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                  >
                    {isOutOfStock ? (isAr ? 'القطعة غير متوفرة' : 'Piece Out of Stock') : (
                      <>
                        {isAr ? 'اشترِ الآن فوراً' : 'Buy Now with Instant Checkout'}{' '}
                        <i className={`ri-arrow-${isAr ? 'left' : 'right'}-line ms-1`}></i>
                      </>
                    )}
                  </button>
                </div>

                {/* Key Technical Specifications Grid */}
                <div className="product__specs-grid">
                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-ruler-2-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">{isAr ? 'الأبعاد' : 'Dimensions'}</span>
                      <span className="product__spec-value">{specs.dimensions}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-leaf-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">{isAr ? 'الخامات' : 'Materials'}</span>
                      <span className="product__spec-value">{specs.materials}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-shield-star-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">{isAr ? 'الضمان' : 'Warranty'}</span>
                      <span className="product__spec-value">{specs.warranty}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-truck-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">{isAr ? 'التوصيل' : 'Courier Delivery'}</span>
                      <span className="product__spec-value">{specs.delivery}</span>
                    </div>
                  </div>
                </div>

                {/* Size & Dimensions Guide Button */}
                <div className="mb-4">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill fw-semibold shadow-sm"
                    onClick={() => setIsSizeGuideOpen(true)}
                  >
                    <i className="ri-ruler-2-line text-warning fs-5"></i>
                    <span>{isAr ? 'عرض دليل الأبعاد المعمارية ومساحة المداخل' : 'View Architectural Dimensions & Doorway Space Guide'}</span>
                  </button>
                </div>

                {/* 4 Trust & Assurance Value Cards */}
                <div className="product__assurance-row">
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>{isAr ? 'توصيل وشحن مؤمّن مجاني' : 'Free White-Glove Courier Delivery'}</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>{isAr ? 'تجربة منزلية خالية من المخاطر لمدة 30 يوماً' : '30-Day Risk-Free In-Home Trial'}</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>{isAr ? 'جودة حرفية أصلية معتمدة 100%' : '100% Certified Authentic Craft'}</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>{isAr ? 'الدفع عند الاستلام أو إلكترونياً بأمان' : 'Cash on Delivery or Secure Card'}</span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Tabs Section: Detailed Description & Customer Reviews */}
      <section className="pt-0">
        <Container>
          <Row>
            <Col lg="12">
              <div className="tab__wrapper">
                <button
                  type="button"
                  className={`tab__item ${tab === "desc" ? "active__tab" : ""}`}
                  onClick={() => setTab("desc")}
                >
                  {isAr ? 'الوصف المعماري' : 'Architectural Description'}
                </button>
                <button
                  type="button"
                  className={`tab__item ${tab === "rev" ? "active__tab" : ""}`}
                  onClick={() => setTab("rev")}
                >
                  {isAr ? `تقييمات العملاء (${totalReviewsCount})` : `Customer Reviews (${totalReviewsCount})`}
                </button>
              </div>

              {tab === "desc" ? (
                <div className="tab__content">
                  <p>{description}</p>
                </div>
              ) : (
                <div className="py-4">
                  <Row className="g-4">
                    {/* Reviews Breakdown & List */}
                    <Col lg="7" md="12">
                      <div className="reviews__score-card mb-4">
                        <h2>{calculatedAvgRating}</h2>
                        <div className="product__rating-stars justify-content-center mb-2">
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-half-s-fill"></i>
                        </div>
                        <p className="text-muted small m-0">
                          {isAr ? 'بناءً على تقييمات عملاء الأتيليه الموثقين' : 'Based on verified atelier client appraisals'}
                        </p>

                        <div className="mt-3 pt-3 border-top text-start">
                          <div className="reviews__breakdown-bar">
                            <span>{isAr ? '5 نجوم' : '5 Stars'}</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '85%' }}></div>
                            </div>
                            <span>85%</span>
                          </div>
                          <div className="reviews__breakdown-bar">
                            <span>{isAr ? '4 نجوم' : '4 Stars'}</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '12%' }}></div>
                            </div>
                            <span>12%</span>
                          </div>
                          <div className="reviews__breakdown-bar">
                            <span>{isAr ? '3 نجوم' : '3 Stars'}</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '3%' }}></div>
                            </div>
                            <span>3%</span>
                          </div>
                        </div>
                      </div>

                      <div className="reviews__list">
                        {reviewsList.length > 0 ? (
                          reviewsList.map((item, index) => (
                            <div key={item.id || index} className="review__item">
                              <div className="review__item-header">
                                <span className="review__author">
                                  {item.userName || tr("Verified Buyer", "مشترٍ موثق")}
                                  <i className="ri-shield-check-fill" title={tr("Verified Customer", "عميل موثق")}></i>
                                </span>
                                <div className="review__stars">
                                  {[...Array(Math.round(item.rating || 5))].map((_, i) => (
                                    <i key={i} className="ri-star-s-fill"></i>
                                  ))}
                                </div>
                              </div>
                              <p className="review__text">{localize(item, 'text')}</p>
                            </div>
                          ))
                        ) : (
                          <div className="review__item">
                            <div className="review__item-header">
                              <span className="review__author">
                                {tr('Alexandra S.', 'ألكسندرا س.')}
                                <i className="ri-shield-check-fill"></i>
                              </span>
                              <div className="review__stars">
                                <i className="ri-star-s-fill"></i>
                                <i className="ri-star-s-fill"></i>
                                <i className="ri-star-s-fill"></i>
                                <i className="ri-star-s-fill"></i>
                                <i className="ri-star-s-fill"></i>
                              </div>
                            </div>
                            <p className="review__text">
                              {tr(
                                'Spectacular craftsmanship. The wood finish and upholstery texture are even more exquisite in person than on camera.',
                                'حرفية مذهلة. لمسة الخشب النهائية وملمس التنجيد أروع على الطبيعة مما يظهر في الصور.'
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </Col>

                    {/* Review Form - Exclusive to Authenticated Members */}
                    <Col lg="5" md="12">
                      {!currentUser ? (
                        <div className="review__form-card text-center py-4">
                          <div className="mb-3">
                            <i
                              className="ri-shield-user-line"
                              style={{ fontSize: "2.8rem", color: "#f8af3b" }}
                            ></i>
                          </div>
                          <h4 className="fw-bold mb-2">{isAr ? 'التقييم للأعضاء فقط' : 'Member Appraisal Only'}</h4>
                          <p className="text-muted small mb-4" style={{ maxWidth: "300px", margin: "0 auto" }}>
                            {isAr
                              ? 'للحفاظ على مصداقية التقييمات، كتابة التقييمات متاحة فقط للأعضاء المسجلين.'
                              : 'To preserve authentic appraisals from verified atelier clients, reviews are exclusively available to registered members.'}
                          </p>
                          <button
                            type="button"
                            className="buy__btn w-100"
                            onClick={() =>
                              navigate("/login", { state: { from: location.pathname } })
                            }
                          >
                            {isAr ? 'سجّل الدخول لكتابة تقييم' : 'Sign In to Leave an Appraisal'} {isAr ? '←' : '→'}
                          </button>
                        </div>
                      ) : (
                        <div className="review__form-card">
                          <div className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                            <div>
                              <h4 className="m-0">{isAr ? 'شارك تقييمك' : 'Share Your Appraisal'}</h4>
                              <span className="text-muted small">{isAr ? 'تقييم عميل موثق' : 'Verified Client Feedback'}</span>
                            </div>
                            <span className="badge bg-light text-dark border px-2 py-1 small">
                              <i className="ri-shield-check-fill text-warning me-1"></i>
                              {currentUser.displayName || currentUser.email?.split("@")[0]}
                            </span>
                          </div>

                          <form onSubmit={submitHandler}>
                            <div className="mb-3">
                              <label className="text-muted small fw-semibold d-block mb-1">
                                {isAr ? 'تقييمك' : 'Your Rating'}
                              </label>
                              <div className="review__star-select">
                                {[1, 2, 3, 4, 5].map((num) => (
                                  <span
                                    key={num}
                                    onClick={() => setUserRating(num)}
                                    className={userRating >= num ? "selected" : ""}
                                    title={isAr ? `${num} ${num === 1 ? 'نجمة' : num === 2 ? 'نجمتان' : 'نجوم'}` : `${num} stars`}
                                  >
                                    <i className="ri-star-s-fill"></i>
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="mb-3">
                              <label className="text-muted small fw-semibold d-block mb-1">
                                {isAr ? 'تجربتك ورأيك في الخامة والجودة' : 'Your Experience & Craftsmanship Feedback'}
                              </label>
                              <textarea
                                rows={4}
                                placeholder={isAr ? 'صف التصميم والجودة والراحة...' : 'Describe the aesthetic, quality, ergonomics, and living comfort...'}
                                className="review__textarea"
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              className="buy__btn w-100"
                              disabled={isSubmittingReview}
                            >
                              {isSubmittingReview ? (
                                <>
                                  <i className="ri-loader-4-line ri-spin me-2"></i>
                                  {isAr ? 'جاري حفظ التقييم...' : 'Recording Appraisal...'}
                                </>
                              ) : (
                                isAr ? "إرسال التقييم الموثق" : "Submit Verified Appraisal"
                              )}
                            </button>
                          </form>
                        </div>
                      )}
                    </Col>
                  </Row>
                </div>
              )}
            </Col>

            {/* Curated Matching Pieces */}
            {relatedProducts.length > 0 && (
              <>
                <Col lg="12" className="mt-5 pt-3">
                  <h3 className="section__title">{isAr ? 'قطع متناسقة مقترحة' : 'Curated Complementary Pieces'}</h3>
                </Col>
                <ProductsList data={relatedProducts} />
              </>
            )}

            {/* Recently Viewed Pieces */}
            <Col lg="12">
              <RecentlyViewed currentProductId={product.id} />
            </Col>
          </Row>
        </Container>
      </section>

      {/* Architectural Dimensions & Space Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        product={product}
      />
    </Helmet>
  );
}

export default ProductDetails;
