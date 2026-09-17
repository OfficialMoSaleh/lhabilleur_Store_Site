import React, { useState, useRef, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import products from "../assets/data/products";
import Helmet from "../components/Helmet/Helmet";
import CommonSection from "../components/Ui/CommonSection";
import "../styles/product-details.css";
import ProductsList from "../components/Ui/ProductsList";
import { useDispatch, useSelector } from "react-redux";
import { cartActions } from "../redux/slices/cartSlice";
import { wishlistActions } from "../redux/slices/wishlistSlice";
import { toast } from "react-toastify";
import useAuth from "../custom-hooks/useAuth";

const specDetails = {
  sofa: {
    dimensions: '88"W × 38"D × 34"H',
    materials: "Kiln-Dried FSC® Hardwood & Velvet",
    warranty: "10-Year Structural Frame Guarantee",
    delivery: "White-Glove In-Home Assembly",
  },
  chair: {
    dimensions: '32"W × 34"D × 36"H',
    materials: "Solid European Ash & Bouclé Fabric",
    warranty: "5-Year Craftsmanship Guarantee",
    delivery: "Express Courier (3-5 Business Days)",
  },
  table: {
    dimensions: '78"W × 38"D × 30"H (Standard Proportion)',
    materials: "Honed Natural Marble, Solid Ash & European Oak",
    warranty: "10-Year Structural Frame Guarantee",
    delivery: "White-Glove In-Home Assembly",
  },
  lighting: {
    dimensions: 'Adjustable Drop / Cord (Up to 72"H)',
    materials: "Solid Brushed Brass & Mouth-Blown Frosted Glass",
    warranty: "5-Year Fixture & Electrical Guarantee",
    delivery: "Insured Fragile-Care Express Delivery",
  },
  decor: {
    dimensions: 'Artisanal Dimensions (Handcrafted)',
    materials: "Stoneware Ceramic, Belgian Linen & Cast Brass",
    warranty: "3-Year Artisan Authenticity Guarantee",
    delivery: "Secure Shock-Proof Packaging",
  },
};

function ProductDetails() {
  const [tab, setTab] = useState("desc");
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState(null);
  const [rating, setRating] = useState(null);

  const reviewUser = useRef("");
  const reviewMsg = useRef("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const { id } = useParams();
  const product = products.find((item) => item.id === id);

  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);
  const isWishlisted = product ? wishlistItems.some((w) => w.id === product.id) : false;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setSelectedImg(product.imgUrl);
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <Helmet title="Product Not Found | L'HABILLEUR">
        <CommonSection title="Product Not Found" />
        <Container className="py-5 text-center">
          <h2 className="fw-bold mb-3">Piece not found!</h2>
          <p className="text-muted mb-4">
            The piece you are looking for is no longer available in the current atelier catalog.
          </p>
          <Link to="/shop" className="buy__btn">
            Return to Collection
          </Link>
        </Container>
      </Helmet>
    );
  }

  const {
    imgUrl,
    productName,
    price,
    avgRating = 4.8,
    reviews = [],
    description,
    shortDesc,
    category,
  } = product;

  const specs = specDetails[category] || {
    dimensions: 'Standard Luxury Dimensions',
    materials: 'Artisanal Handcrafted Materials',
    warranty: '5-Year Atelier Warranty',
    delivery: 'Complimentary Express Courier',
  };

  const relatedProducts = products.filter(
    (item) => item.category === category && item.id !== product.id
  ).slice(0, 4);

  const originalPrice = Math.round(price * 1.25);
  const installmentAmount = (price / 4).toFixed(2);

  const handleAddToCart = () => {
    if (!currentUser) {
      toast.info('Please sign in to add items to your cart & sync your profile');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    for (let i = 0; i < quantity; i++) {
      dispatch(
        cartActions.addItem({
          id: product.id,
          imgUrl: product.imgUrl,
          productName: product.productName,
          price: product.price,
        })
      );
    }
    toast.success(`Added ${quantity} piece${quantity > 1 ? 's' : ''} to shopping bag`);
  };

  const handleBuyNow = () => {
    if (!currentUser) {
      toast.info('Please sign in to proceed with your order');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    handleAddToCart();
    navigate('/checkout');
  };

  const handleToggleWishlist = () => {
    if (!currentUser) {
      toast.info('Please sign in to save pieces to your wishlist');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    dispatch(wishlistActions.toggleWishlist(product));
    if (isWishlisted) {
      toast.info('Removed from saved wishlist');
    } else {
      toast.success('Saved to your wishlist!');
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    if (!rating) {
      toast.error("Please choose a rating star");
      return;
    }

    toast.success("Thank you! Review submitted for curation.");
    if (reviewUser.current) reviewUser.current.value = "";
    if (reviewMsg.current) reviewMsg.current.value = "";
    setRating(null);
  };

  return (
    <Helmet title={`${productName} | L'HABILLEUR`}>
      <CommonSection title={productName} />

      <section className="product__details-section">
        <Container>
          <Row className="g-5">
            {/* Left Column: Image Gallery Showcase */}
            <Col lg="6" md="12">
              <div className="product__gallery-wrapper">
                <div className="product__showcase-main">
                  <span className="product__showcase-badge">ATELIER CRAFT</span>
                  <img src={selectedImg || imgUrl} alt={productName} />
                </div>

                {/* Thumbnails Angle Selector */}
                <div className="product__thumbnails-row">
                  <div
                    className={`product__thumb-item ${selectedImg === imgUrl ? 'active' : ''}`}
                    onClick={() => setSelectedImg(imgUrl)}
                  >
                    <img src={imgUrl} alt="Main Angle" />
                  </div>
                  {relatedProducts.length > 0 && (
                    <div
                      className={`product__thumb-item ${selectedImg === relatedProducts[0].imgUrl ? 'active' : ''}`}
                      onClick={() => setSelectedImg(relatedProducts[0].imgUrl)}
                    >
                      <img src={relatedProducts[0].imgUrl} alt="Detail Angle" />
                    </div>
                  )}
                  {relatedProducts.length > 1 && (
                    <div
                      className={`product__thumb-item ${selectedImg === relatedProducts[1].imgUrl ? 'active' : ''}`}
                      onClick={() => setSelectedImg(relatedProducts[1].imgUrl)}
                    >
                      <img src={relatedProducts[1].imgUrl} alt="Perspective Angle" />
                    </div>
                  )}
                </div>
              </div>
            </Col>

            {/* Right Column: In-Depth Product Information & Actions */}
            <Col lg="6" md="12">
              <div className="product__info-wrapper">
                <div className="product__brand-label">L'HABILLEUR ATELIER &bull; {category.toUpperCase()}</div>
                <h1 className="product__title">{productName}</h1>

                {/* Stock Indicator & Rating */}
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                  <div className="product__stock-indicator">
                    <span className="product__pulse-dot"></span>
                    <span>In Stock &bull; Ready to Dispatch in 24 Hours</span>
                  </div>

                  <div className="product__rating-summary">
                    <div className="product__rating-stars">
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-s-fill"></i>
                      <i className="ri-star-half-s-fill"></i>
                    </div>
                    <span className="product__rating-label">{avgRating}</span>
                    <span
                      className="product__rating-link"
                      onClick={() => setTab("rev")}
                    >
                      ({reviews.length || 18} reviews)
                    </span>
                  </div>
                </div>

                {/* Pricing & Installments Box */}
                <div className="product__pricing-box">
                  <div className="product__price-row">
                    <span className="product__price-current">${price}</span>
                    <span className="product__price-original">${originalPrice}</span>
                    <span className="product__price-save">Save 20%</span>
                  </div>
                  <p className="product__installment-text">
                    <i className="ri-shield-flash-line me-1 text-primary"></i>
                    Or 4 interest-free installments of <strong>${installmentAmount}</strong> with Atelier Pay.
                  </p>
                </div>

                {/* Short Description */}
                <p className="product__description-snippet">{shortDesc}</p>

                {/* Interactive Purchase Controls ("دسمة") */}
                <div className="product__cta-box">
                  <div className="product__cta-row">
                    <div className="product__qty-stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                      >
                        <i className="ri-subtract-line"></i>
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        aria-label="Increase quantity"
                      >
                        <i className="ri-add-line"></i>
                      </button>
                    </div>

                    <button
                      type="button"
                      className="product__add-bag-btn"
                      onClick={handleAddToCart}
                    >
                      <i className="ri-shopping-bag-line"></i> Add to Bag (${price * quantity})
                    </button>

                    <button
                      type="button"
                      className={`product__wishlist-cta ${isWishlisted ? 'active' : ''}`}
                      onClick={handleToggleWishlist}
                      title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                      aria-label="Toggle wishlist"
                    >
                      <i className={isWishlisted ? 'ri-heart-fill' : 'ri-heart-line'}></i>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="product__buy-now-btn"
                    onClick={handleBuyNow}
                  >
                    Buy Now with Instant Checkout <i className="ri-arrow-right-line ms-1"></i>
                  </button>
                </div>

                {/* Key Technical Specifications Grid ("دسمة") */}
                <div className="product__specs-grid">
                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-ruler-2-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">Dimensions</span>
                      <span className="product__spec-value">{specs.dimensions}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-leaf-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">Materials</span>
                      <span className="product__spec-value">{specs.materials}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-shield-star-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">Warranty</span>
                      <span className="product__spec-value">{specs.warranty}</span>
                    </div>
                  </div>

                  <div className="product__spec-card">
                    <div className="product__spec-icon">
                      <i className="ri-truck-line"></i>
                    </div>
                    <div className="product__spec-content">
                      <span className="product__spec-label">Courier Delivery</span>
                      <span className="product__spec-value">{specs.delivery}</span>
                    </div>
                  </div>
                </div>

                {/* 4 Trust & Assurance Value Cards */}
                <div className="product__assurance-row">
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>Free White-Glove Courier Delivery</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>30-Day Risk-Free In-Home Trial</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>100% Certified Authentic Craft</span>
                  </div>
                  <div className="product__assurance-item">
                    <i className="ri-checkbox-circle-fill"></i>
                    <span>Cash on Delivery or Secure Card</span>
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
                  Architectural Description
                </button>
                <button
                  type="button"
                  className={`tab__item ${tab === "rev" ? "active__tab" : ""}`}
                  onClick={() => setTab("rev")}
                >
                  Customer Reviews ({reviews.length || 18})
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
                        <h2>{avgRating}</h2>
                        <div className="product__rating-stars justify-content-center mb-2">
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-s-fill"></i>
                          <i className="ri-star-half-s-fill"></i>
                        </div>
                        <p className="text-muted small m-0">Based on verified atelier client appraisals</p>

                        <div className="mt-3 pt-3 border-top text-start">
                          <div className="reviews__breakdown-bar">
                            <span>5 Stars</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '85%' }}></div>
                            </div>
                            <span>85%</span>
                          </div>
                          <div className="reviews__breakdown-bar">
                            <span>4 Stars</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '12%' }}></div>
                            </div>
                            <span>12%</span>
                          </div>
                          <div className="reviews__breakdown-bar">
                            <span>3 Stars</span>
                            <div className="reviews__progress-track">
                              <div className="reviews__progress-fill" style={{ width: '3%' }}></div>
                            </div>
                            <span>3%</span>
                          </div>
                        </div>
                      </div>

                      <div className="reviews__list">
                        {reviews.length > 0 ? (
                          reviews.map((item, index) => (
                            <div key={index} className="review__item">
                              <div className="review__item-header">
                                <span className="review__author">
                                  {item.userName || "Verified Buyer"}
                                  <i className="ri-shield-check-fill" title="Verified Customer"></i>
                                </span>
                                <div className="review__stars">
                                  {[...Array(Math.round(item.rating || 5))].map((_, i) => (
                                    <i key={i} className="ri-star-s-fill"></i>
                                  ))}
                                </div>
                              </div>
                              <p className="review__text">{item.text}</p>
                            </div>
                          ))
                        ) : (
                          <div className="review__item">
                            <div className="review__item-header">
                              <span className="review__author">
                                Alexandra S.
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
                              Spectacular craftsmanship. The wood finish and upholstery texture are even more exquisite in person than on camera.
                            </p>
                          </div>
                        )}
                      </div>
                    </Col>

                    {/* Review Form */}
                    <Col lg="5" md="12">
                      <div className="review__form-card">
                        <h4>Share Your Appraisal</h4>
                        <form onSubmit={submitHandler}>
                          <input
                            type="text"
                            placeholder="Your Name / Signature"
                            className="review__input"
                            ref={reviewUser}
                            required
                          />

                          <div className="mb-3">
                            <label className="text-muted small fw-semibold d-block mb-1">
                              Your Rating
                            </label>
                            <div className="review__star-select">
                              {[1, 2, 3, 4, 5].map((num) => (
                                <span
                                  key={num}
                                  onClick={() => setRating(num)}
                                  className={rating >= num ? "selected" : ""}
                                  title={`${num} stars`}
                                >
                                  <i className="ri-star-s-fill"></i>
                                </span>
                              ))}
                            </div>
                          </div>

                          <textarea
                            rows={4}
                            placeholder="Describe the aesthetic, quality, and comfort..."
                            className="review__textarea"
                            ref={reviewMsg}
                            required
                          />

                          <button type="submit" className="buy__btn w-100">
                            Submit Appraisal
                          </button>
                        </form>
                      </div>
                    </Col>
                  </Row>
                </div>
              )}
            </Col>

            {/* Curated Matching Pieces */}
            {relatedProducts.length > 0 && (
              <>
                <Col lg="12" className="mt-5 pt-3">
                  <h3 className="section__title">Curated Complementary Pieces</h3>
                </Col>
                <ProductsList data={relatedProducts} />
              </>
            )}
          </Row>
        </Container>
      </section>
    </Helmet>
  );
}

export default ProductDetails;
