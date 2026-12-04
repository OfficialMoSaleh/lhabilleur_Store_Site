import React, { useRef, useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation, Link } from "react-router-dom";
import "./Header.css";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../assets/images/eco-logo.png";
import { Container, Row } from "react-bootstrap";
import { useSelector } from "react-redux";
import useAuth from "../../custom-hooks/useAuth";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase.config";
import { toast } from "react-toastify";
import QuickSearchModal from "../Ui/QuickSearchModal";
import ConfirmModal from "../Ui/ConfirmModal";
import AnnouncementBar from "./AnnouncementBar";
import useLanguage from "../../custom-hooks/useLanguage";

// 5 Focused links on desktop for calm spacing
const desktopNavLinks = [
  { path: "/shop", key: "nav_shop", display: "Collection" },
  { path: "/about", key: "nav_about", display: "The Atelier" },
  { path: "/lookbook", key: "nav_lookbook", display: "Lookbook" },
  { path: "/services", key: "nav_services", display: "Services" },
  { path: "/contact", key: "nav_contact", display: "Showrooms" },
];

// Full navigation inside mobile drawer
const mobileNavLinks = [
  { path: "/", key: "nav_home", display: "Home", icon: "ri-home-4-line" },
  { path: "/shop", key: "nav_shop", display: "Collection", icon: "ri-store-2-line" },
  { path: "/about", key: "nav_about", display: "The Atelier & Story", icon: "ri-compass-3-line" },
  { path: "/lookbook", key: "nav_lookbook", display: "Editorial Lookbook", icon: "ri-layout-masonry-line" },
  { path: "/services", key: "nav_services", display: "Bespoke Services", icon: "ri-pencil-ruler-2-line" },
  { path: "/contact", key: "nav_contact", display: "Flagship Showrooms", icon: "ri-map-pin-2-line" },
];

const Header = () => {
  const { lang, toggleLanguage, t, tr } = useLanguage();
  const headerRef = useRef(null);
  const profileActionRef = useRef(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const wishlistQuantity = useSelector((state) => state.wishlist.totalQuantity);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  // Close menus when route changes
  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  // Reset avatar error state whenever currentUser photoURL updates
  useEffect(() => {
    setAvatarError(false);
  }, [currentUser?.photoURL]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileDrawerOpen]);

  useEffect(() => {
    let ticking = false;
    let isSticky = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const shouldBeSticky = window.scrollY > 30;
          if (shouldBeSticky !== isSticky) {
            isSticky = shouldBeSticky;
            if (shouldBeSticky) {
              headerRef.current?.classList.add("sticky__header");
            } else {
              headerRef.current?.classList.remove("sticky__header");
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    const handleClickOutside = (event) => {
      if (
        profileActionRef.current &&
        !profileActionRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleConfirmLogout = async () => {
    setIsLogoutModalOpen(false);
    setIsProfileOpen(false);
    setIsMobileDrawerOpen(false);
    try {
      await signOut(auth);
      toast.success(tr("Successfully logged out", "تم تسجيل الخروج بنجاح"));
      navigate("/login");
    } catch (err) {
      toast.error(err.message || tr("Failed to log out", "تعذّر تسجيل الخروج"));
    }
  };

  const toggleProfileActions = () => {
    setIsProfileOpen((prev) => !prev);
  };

  const displayName = currentUser?.displayName || currentUser?.email?.split("@")[0] || tr("Member", "عضو");
  const userInitial = displayName.charAt(0).toUpperCase();
  // UI only: shows the admin link. Access is enforced by AdminRoute + firestore.rules.
  const isAdmin = currentUser?.role === 'admin';

  return (
    <>
      {/* Dynamic Animated Announcement Bar */}
      <AnnouncementBar />

      {/* Main Navigation Bar */}
      <header className="header" ref={headerRef}>
        <Container>
          <Row>
            <div className="nav__wrapper">
              {/* Brand Logo */}
              <NavLink to={"/"} className="logo">
                <img src={logo} alt={tr("L'Habilleur Logo", "شعار لابييه")} width="28" height="28" />
                <div className="logo__text">
                  <span className="logo__brand-title">L'HABILLEUR</span>
                  <span>{tr("ATELIER", "أتيليه")}</span>
                </div>
              </NavLink>

              {/* Desktop Navigation Links (Hidden on <= 991px) */}
              <nav className="navigation d-none d-lg-flex" aria-label={tr("Desktop menu", "القائمة الرئيسية")}>
                <ul className="menu">
                  {desktopNavLinks.map((item, index) => (
                    <li className="nav__item" key={index}>
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          isActive ? "active-link" : ""
                        }
                      >
                        {t(item.key)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Header Right Icons & Actions */}
              <div className="nav__icons">
                {/* Language Toggle (AR / EN) */}
                <button
                  type="button"
                  className="header__icon-btn"
                  onClick={toggleLanguage}
                  title={tr("Switch to Arabic", "التبديل إلى الإنجليزية")}
                  aria-label={tr("Toggle Language", "تبديل اللغة")}
                  style={{ width: "auto", padding: "0 10px", fontSize: "0.78rem", fontWeight: 700 }}
                >
                  {lang === "ar" ? "EN" : "عربي"}
                </button>

                {/* Instant Search Button */}
                <button
                  type="button"
                  className="header__icon-btn"
                  onClick={() => setIsSearchOpen(true)}
                  title={tr("Search Atelier Collection", "ابحث في مجموعة الأتيليه")}
                  aria-label={tr("Search", "بحث")}
                >
                  <i className="ri-search-line"></i>
                </button>

                {/* Wishlist Icon */}
                <button
                  type="button"
                  className="header__icon-btn"
                  onClick={() => navigate("/wishlist")}
                  title={t("hdr_saved_pieces")}
                  aria-label={t("nav_wishlist")}
                >
                  <i className="ri-heart-3-line"></i>
                  {wishlistQuantity > 0 && (
                    <span className="header__icon-badge">{wishlistQuantity}</span>
                  )}
                </button>

                {/* Shopping Bag Icon */}
                <button
                  type="button"
                  className="header__icon-btn"
                  onClick={() => navigate("/cart")}
                  title={t("hdr_shopping_bag")}
                  aria-label={tr("Shopping Cart", "سلة التسوق")}
                >
                  <i className="ri-shopping-bag-line"></i>
                  {totalQuantity > 0 && (
                    <span className="header__icon-badge">{totalQuantity}</span>
                  )}
                </button>

                {/* User Profile / Auth Links (Desktop Only - on mobile it is unified inside the single mobile menu) */}
                {currentUser ? (
                  <div className="profile d-none d-lg-block" ref={profileActionRef}>
                    <button
                      type="button"
                      className="profile__trigger-btn"
                      onClick={toggleProfileActions}
                      aria-label={tr("Toggle user profile menu", "فتح قائمة الحساب")}
                    >
                      {currentUser.photoURL && !avatarError ? (
                        <img
                          src={currentUser.photoURL}
                          alt={displayName}
                          className="profile-picture"
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                          onError={() => setAvatarError(true)}
                        />
                      ) : (
                        <span className="profile-picture-initial">
                          {userInitial}
                        </span>
                      )}
                      <span className="profile__trigger-name d-none d-xl-inline">
                        {displayName.split(" ")[0]}
                      </span>
                      <i className={`ri-arrow-down-s-line profile__chevron ${isProfileOpen ? "rotated" : ""}`}></i>
                    </button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          className="profile__dropdown"
                          initial={{ opacity: 0, y: 10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.96 }}
                          transition={{ duration: 0.18 }}
                        >
                          <div className="profile__dropdown-header">
                            <div className="profile__dropdown-avatar">
                              {currentUser.photoURL && !avatarError ? (
                                <img
                                  src={currentUser.photoURL}
                                  alt={displayName}
                                  referrerPolicy="no-referrer"
                                  crossOrigin="anonymous"
                                  onError={() => setAvatarError(true)}
                                />
                              ) : (
                                <span>{userInitial}</span>
                              )}
                            </div>
                            <div className="profile__dropdown-meta">
                              <h6 className="profile__dropdown-name">{displayName}</h6>
                              <p className="profile__dropdown-email">{currentUser.email}</p>
                              <span className="profile__dropdown-badge">
                                <i className="ri-shield-check-fill"></i> {t('hdr_verified')}
                              </span>
                            </div>
                          </div>

                          <div className="profile__dropdown-divider"></div>

                          <ul className="profile__dropdown-list">
                            <li>
                              <Link
                                to="/profile"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-user-settings-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{t('nav_profile')}</span>
                                  <small>{lang === 'ar' ? 'الحساب والعنوان والأمان' : 'Account, address & security'}</small>
                                </div>
                              </Link>
                            </li>
                            {isAdmin && (
                              <li>
                                <Link
                                  to="/admin"
                                  className="profile__dropdown-link"
                                  style={{
                                    background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.18), rgba(212, 175, 55, 0.05))',
                                    border: '1px solid rgba(212, 175, 55, 0.4)',
                                    borderRadius: '10px',
                                    marginBottom: '8px',
                                  }}
                                  onClick={() => setIsProfileOpen(false)}
                                >
                                  <div
                                    className="profile__dropdown-icon"
                                    style={{
                                      background: '#d4af37',
                                      color: '#070e1b',
                                      fontWeight: 'bold',
                                    }}
                                  >
                                    <i className="ri-shield-flash-line"></i>
                                  </div>
                                  <div className="profile__dropdown-text">
                                    <span style={{ color: '#d4af37', fontWeight: '800' }}>{t('hdr_cmd_center')}</span>
                                    <small style={{ color: '#c59b27', fontWeight: '600' }}>{t('hdr_admin_mode')}</small>
                                  </div>
                                </Link>
                              </li>
                            )}

                            <li>
                              <Link
                                to="/profile"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-user-settings-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{t('nav_profile')}</span>
                                  <small>{tr('Account, address & security', 'الحساب والعنوان والأمان')}</small>
                                </div>
                              </Link>
                            </li>

                            <li>
                              <Link
                                to="/orders"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-shopping-bag-3-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{t('nav_orders')}</span>
                                  <small>{lang === 'ar' ? 'تتبع الشحنات النشطة' : 'Track active shipments'}</small>
                                </div>
                              </Link>
                            </li>

                            <li>
                              <Link
                                to="/wishlist"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-heart-3-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{t('hdr_saved_pieces')}</span>
                                  <small>
                                    {lang === 'ar'
                                      ? `${wishlistQuantity} قطعة محفوظة`
                                      : `${wishlistQuantity} item${wishlistQuantity === 1 ? '' : 's'} saved`}
                                  </small>
                                </div>
                              </Link>
                            </li>

                            <li>
                              <Link
                                to="/cart"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-shopping-cart-2-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{t('hdr_shopping_bag')}</span>
                                  <small>
                                    {lang === 'ar'
                                      ? `${totalQuantity} قطعة مضافة`
                                      : `${totalQuantity} item${totalQuantity === 1 ? '' : 's'} added`}
                                  </small>
                                </div>
                              </Link>
                            </li>

                            <li>
                              <Link
                                to="/shop"
                                className="profile__dropdown-link"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <div className="profile__dropdown-icon">
                                  <i className="ri-store-2-line"></i>
                                </div>
                                <div className="profile__dropdown-text">
                                  <span>{lang === 'ar' ? 'تصفح الأتيليه' : 'Browse Atelier'}</span>
                                  <small>{lang === 'ar' ? 'استكشف الكتالوج الكامل' : 'Explore full catalogue'}</small>
                                </div>
                              </Link>
                            </li>
                          </ul>

                          <div className="profile__dropdown-divider"></div>

                          <button
                            type="button"
                            className="profile__dropdown-logout"
                            onClick={() => {
                              setIsProfileOpen(false);
                              setIsLogoutModalOpen(true);
                            }}
                          >
                            <i className="ri-logout-box-r-line"></i>
                            <span>{t('nav_logout')}</span>
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  /* Desktop Auth Links */
                  <div className="auth-links d-none d-lg-flex">
                    <NavLink
                      to="/login"
                      className={({ isActive }) =>
                        isActive ? "auth-link-login active" : "auth-link-login"
                      }
                    >
                      {t('nav_login')}
                    </NavLink>
                    <NavLink
                      to="/signup"
                      className={({ isActive }) =>
                        isActive ? "auth-link-signup active" : "auth-link-signup"
                      }
                    >
                      {tr('Register', 'إنشاء حساب')}
                    </NavLink>
                  </div>
                )}

                {/* Mobile / Tablet Hamburger Button */}
                <button
                  type="button"
                  className="header__icon-btn mobile__menu-btn d-lg-none"
                  onClick={() => setIsMobileDrawerOpen(true)}
                  aria-label={tr("Open mobile menu", "فتح القائمة")}
                  title={tr("Menu", "القائمة")}
                >
                  <i className="ri-menu-3-line"></i>
                </button>
              </div>
            </div>
          </Row>
        </Container>
      </header>

      {/* Luxury Slide-Out Navigation Drawer for Mobile & Tablet */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <div
            className="mobile-drawer__backdrop"
            onClick={() => setIsMobileDrawerOpen(false)}
          >
            <motion.div
              className="mobile-drawer"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
            >
              {/* Drawer Top Bar */}
              <div className="mobile-drawer__header">
                <div className="logo">
                  <img src={logo} alt={tr("L'Habilleur Logo", "شعار لابييه")} width="28" height="28" />
                  <div className="logo__text">
                    <span className="logo__brand-title">L'HABILLEUR</span>
                    <span>{tr("ATELIER", "أتيليه")}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mobile-drawer__close"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  aria-label={tr("Close navigation", "إغلاق القائمة")}
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              {/* Drawer Main Navigation Links */}
              <div className="mobile-drawer__body">
                <span className="mobile-drawer__section-label">{t('hdr_navigation')}</span>
                <ul className="mobile-drawer__links">
                  {mobileNavLinks.map((item, idx) => (
                    <li key={idx}>
                      <NavLink
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive }) =>
                          isActive ? "mobile-drawer__link active" : "mobile-drawer__link"
                        }
                        onClick={() => setIsMobileDrawerOpen(false)}
                      >
                        <i className={item.icon}></i>
                        <span>{t(item.key)}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>

                <div className="mobile-drawer__divider"></div>

                {/* Quick Utility Links */}
                <span className="mobile-drawer__section-label">{t('hdr_quick_access')}</span>
                <div className="mobile-drawer__quick">
                  <Link
                    to="/wishlist"
                    className="mobile-drawer__quick-item"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <i className="ri-heart-3-line"></i>
                      <span>{t('hdr_saved_pieces')}</span>
                    </div>
                    {wishlistQuantity > 0 && (
                      <span className="badge bg-danger rounded-pill">{wishlistQuantity}</span>
                    )}
                  </Link>

                  <Link
                    to="/cart"
                    className="mobile-drawer__quick-item"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <i className="ri-shopping-bag-line"></i>
                      <span>{t('hdr_shopping_bag')}</span>
                    </div>
                    {totalQuantity > 0 && (
                      <span className="badge bg-primary rounded-pill">{totalQuantity}</span>
                    )}
                  </Link>

                  <Link
                    to="/profile"
                    className="mobile-drawer__quick-item"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <i className="ri-user-settings-line"></i>
                      <span>{t('nav_profile')}</span>
                    </div>
                  </Link>

                  <Link
                    to="/orders"
                    className="mobile-drawer__quick-item"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <i className="ri-file-list-3-line"></i>
                      <span>{t('nav_orders')}</span>
                    </div>
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="mobile-drawer__quick-item"
                      style={{
                        background: 'rgba(212, 175, 55, 0.15)',
                        border: '1px solid var(--admin-gold)',
                        color: 'var(--admin-gold)',
                        fontWeight: 'bold',
                      }}
                      onClick={() => setIsMobileDrawerOpen(false)}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i className="ri-shield-flash-line"></i>
                        <span>{tr("Atelier Command Center", "مركز تحكم الأتيليه")}</span>
                      </div>
                    </Link>
                  )}
                </div>
              </div>

              {/* Drawer User Profile / Auth Area */}
              <div className="mobile-drawer__footer">
                {currentUser ? (
                  <div className="mobile-drawer__user">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      {currentUser.photoURL && !avatarError ? (
                        <img
                          src={currentUser.photoURL}
                          alt={displayName}
                          className="profile-picture"
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                          onError={() => setAvatarError(true)}
                        />
                      ) : (
                        <span className="profile-picture-initial">{userInitial}</span>
                      )}
                      <div>
                        <strong className="d-block text-dark small">{displayName}</strong>
                        <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                          {currentUser.email}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm w-100"
                      onClick={() => {
                        setIsMobileDrawerOpen(false);
                        setIsLogoutModalOpen(true);
                      }}
                    >
                      <i className="ri-logout-box-r-line me-1"></i> {t('nav_logout')}
                    </button>
                  </div>
                ) : (
                  <div className="mobile-drawer__auth d-flex gap-2">
                    <Link
                      to="/login"
                      className="btn btn-outline-dark btn-sm flex-fill"
                      onClick={() => setIsMobileDrawerOpen(false)}
                    >
                      {t('nav_login')}
                    </Link>
                    <Link
                      to="/signup"
                      className="btn btn-primary btn-sm flex-fill"
                      onClick={() => setIsMobileDrawerOpen(false)}
                    >
                      {tr('Register', 'إنشاء حساب')}
                    </Link>
                  </div>
                )}

                <div className="mobile-drawer__concierge mt-3 text-center">
                  <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                    {tr("Concierge & WhatsApp VIP Desk", "الكونسيرج ومكتب واتساب لكبار العملاء")}
                  </small>
                  <a
                    href="tel:+20221234567"
                    dir="ltr"
                    className="fw-bold text-dark text-decoration-none"
                    style={{ fontSize: '0.85rem' }}
                  >
                    +20 (2) 2123-4567
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Sign Out Confirmation Modal */}
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title={tr("Sign Out Confirmation", "تأكيد تسجيل الخروج")}
        badge={tr("Atelier Security", "أمان الأتيليه")}
        message={tr(
          "Are you sure you want to sign out of your account? Your shopping bag and saved pieces will remain securely preserved in your cloud profile for your next visit.",
          "هل أنت متأكد من تسجيل الخروج من حسابك؟ ستبقى حقيبة التسوق والقطع المحفوظة محفوظة بأمان في حسابك السحابي لزيارتك القادمة."
        )}
        confirmText={tr("Yes, Sign Out", "نعم، تسجيل الخروج")}
        cancelText={tr("Stay Signed In", "البقاء متصلاً")}
        confirmVariant="danger"
        icon="ri-logout-box-r-line"
      />
    </>
  );
};

export default Header;
