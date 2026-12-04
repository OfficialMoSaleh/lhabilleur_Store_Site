import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import CommonSection from "../components/Ui/CommonSection";
import Helmet from "../components/Helmet/Helmet";
import { Container, Row, Col } from "react-bootstrap";
import "../styles/shop.css";
import { subscribeToProducts, getInitialProducts } from "../services/productService";
import ProductsList from "../components/Ui/ProductsList";
import RecentlyViewed from "../components/Ui/RecentlyViewed";
import useLanguage from "../custom-hooks/useLanguage";

const MAX_CATALOG_PRICE = 700;
const MIN_CATALOG_PRICE = 85;

const matchesMaterial = (productMaterial, filter) => {
  if (!filter) return true;
  const mat = (productMaterial || "").toLowerCase();
  switch (filter) {
    case "wood":
      return (
        mat.includes("wood") ||
        mat.includes("oak") ||
        mat.includes("ash") ||
        mat.includes("walnut")
      );
    case "boucle":
      return mat.includes("bouclé") || mat.includes("boucle");
    case "linen":
      return mat.includes("linen");
    case "velvet":
      return mat.includes("velvet");
    case "marble":
      return (
        mat.includes("marble") ||
        mat.includes("travertine") ||
        mat.includes("stone")
      );
    case "brass":
      return mat.includes("brass") || mat.includes("metal");
    case "ceramic":
      return (
        mat.includes("ceramic") ||
        mat.includes("stoneware") ||
        mat.includes("earthenware")
      );
    default:
      return true;
  }
};

const materialLabels = {
  wood: { en: "Solid Wood & Oak", ar: "خشب طبيعي وبلوط" },
  boucle: { en: "Textured Bouclé", ar: "قماش بوكليه" },
  linen: { en: "Belgian Linen", ar: "كتان بلجيكي" },
  velvet: { en: "Tailored Velvet", ar: "قطيفة فاخرة" },
  marble: { en: "Marble & Travertine", ar: "رخام وترافرتين" },
  brass: { en: "Brushed Brass & Metal", ar: "نحاس مصقول ومعدن" },
  ceramic: { en: "Ceramic Stoneware", ar: "سيراميك وخزف" },
};

const CATEGORY_KEYS = ["sofa", "chair", "table", "lighting", "decor"];

function Shop() {
  const { t, tr, lang, categoryLabel } = useLanguage();
  const isAr = lang === "ar";
  const materialLabel = (key) =>
    materialLabels[key] ? tr(materialLabels[key].en, materialLabels[key].ar) : key;
  const sortLabel = (key) =>
    key === "low-to-high"
      ? t("shop_sort_asc")
      : key === "high-to-low"
      ? t("shop_sort_desc")
      : tr("Top Rated", "الأعلى تقييماً");
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [filterCategory, setFilterCategory] = useState(categoryParam || "");
  const [filterMaterial, setFilterMaterial] = useState("");
  const [priceLimit, setPriceLimit] = useState(MAX_CATALOG_PRICE);
  const [sortOrder, setSortOrder] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [allProducts, setAllProducts] = useState(getInitialProducts);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((latest) => {
      setAllProducts(latest);
    });
    return () => unsubscribe();
  }, []);

  // Sync category query param
  useEffect(() => {
    if (categoryParam) {
      setFilterCategory(categoryParam);
    } else {
      setFilterCategory("");
    }
  }, [categoryParam]);

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setFilterCategory(val);
    if (val) {
      setSearchParams({ category: val });
    } else {
      setSearchParams({});
    }
  };

  const handleResetFilters = () => {
    setFilterCategory("");
    setFilterMaterial("");
    setPriceLimit(MAX_CATALOG_PRICE);
    setSortOrder("");
    setSearchTerm("");
    setSearchParams({});
  };

  const hasActiveFilters =
    filterCategory !== "" ||
    filterMaterial !== "" ||
    priceLimit < MAX_CATALOG_PRICE ||
    searchTerm !== "" ||
    sortOrder !== "";

  // Unified reactive filtering & sorting pipeline
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // 1. Category Filter
    if (filterCategory) {
      result = result.filter((item) => item.category === filterCategory);
    }

    // 2. Material Filter
    if (filterMaterial) {
      result = result.filter((item) =>
        matchesMaterial(item.material, filterMaterial)
      );
    }

    // 3. Price Filter
    if (priceLimit < MAX_CATALOG_PRICE) {
      result = result.filter((item) => item.price <= priceLimit);
    }

    // 4. Search Filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      const has = (v) => typeof v === "string" && v.toLowerCase().includes(term);
      result = result.filter(
        (item) =>
          has(item.productName) ||
          has(item.productNameAr) ||
          has(item.material) ||
          has(item.materialAr) ||
          has(item.category) ||
          has(categoryLabel(item.category)) ||
          has(item.shortDesc) ||
          has(item.shortDescAr)
      );
    }

    // 5. Sorting
    if (sortOrder === "low-to-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-to-low") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOrder === "rating") {
      result.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
    }

    return result;
  }, [allProducts, filterCategory, filterMaterial, priceLimit, searchTerm, sortOrder, categoryLabel]);

  return (
    <Helmet title={tr("Shop Collection", "المتجر")}>
      <CommonSection title={t("shop_title")} />

      <section className="py-4">
        <Container>
          {/* Main Controls Row */}
          <Row className="shop__controls-row g-3">
            {/* Search Input */}
            <Col lg="4" md="12">
              <div className="search__box mb-0">
                <input
                  type="text"
                  placeholder={t("shop_search_ph")}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  value={searchTerm}
                  aria-label={tr("Search catalog", "ابحث في الكتالوج")}
                />
                <span>
                  <i className="ri-search-line" />
                </span>
              </div>
            </Col>

            {/* Category Filter */}
            <Col lg="3" md="4" sm="6">
              <div className="filter__widget mb-0">
                <select
                  onChange={handleCategoryChange}
                  value={filterCategory}
                  aria-label={tr("Filter by category", "تصفية حسب الفئة")}
                >
                  <option value="">{t("shop_all_cats")}</option>
                  {CATEGORY_KEYS.map((key) => (
                    <option key={key} value={key}>{categoryLabel(key)}</option>
                  ))}
                </select>
              </div>
            </Col>

            {/* Material Filter */}
            <Col lg="3" md="4" sm="6">
              <div className="filter__widget mb-0">
                <select
                  onChange={(e) => setFilterMaterial(e.target.value)}
                  value={filterMaterial}
                  aria-label={tr("Filter by material", "تصفية حسب الخامة")}
                >
                  <option value="">{t("shop_all_mats")}</option>
                  {Object.keys(materialLabels).map((key) => (
                    <option key={key} value={key}>{materialLabel(key)}</option>
                  ))}
                </select>
              </div>
            </Col>

            {/* Sort Order */}
            <Col lg="2" md="4" sm="12">
              <div className="filter__widget mb-0">
                <select
                  onChange={(e) => setSortOrder(e.target.value)}
                  value={sortOrder}
                  aria-label={tr("Sort products", "ترتيب المنتجات")}
                >
                  <option value="">{t("shop_sort_default")}</option>
                  <option value="low-to-high">{t("shop_sort_asc")}</option>
                  <option value="high-to-low">{t("shop_sort_desc")}</option>
                  <option value="rating">{sortLabel("rating")}</option>
                </select>
              </div>
            </Col>
          </Row>

          {/* Interactive Price Filter Card */}
          <div className="price-filter-card">
            <div className="price-filter__header">
              <span className="price-filter__title">
                <i className="ri-money-dollar-circle-line"></i> {tr("Maximum Price Limit", "الحد الأقصى للسعر")}
              </span>
              <span className="price-filter__value">
                {priceLimit >= MAX_CATALOG_PRICE
                  ? tr(`All Prices (Up to $${MAX_CATALOG_PRICE})`, `كل الأسعار (حتى ${MAX_CATALOG_PRICE}$)`)
                  : tr(`Up to $${priceLimit}`, `حتى ${priceLimit}$`)}
              </span>
            </div>

            <input
              type="range"
              min={MIN_CATALOG_PRICE}
              max={MAX_CATALOG_PRICE}
              step="15"
              value={priceLimit}
              onChange={(e) => setPriceLimit(Number(e.target.value))}
              className="price-filter__slider"
              aria-label={tr("Maximum Price Range", "نطاق السعر الأقصى")}
            />

            <div className="price-filter__presets">
              <span className="text-muted small me-1">{tr("Quick Presets:", "اختيارات سريعة:")}</span>
              <button
                type="button"
                className={`price-preset-btn ${priceLimit >= MAX_CATALOG_PRICE ? "active" : ""}`}
                onClick={() => setPriceLimit(MAX_CATALOG_PRICE)}
              >
                {tr("All", "الكل")}
              </button>
              <button
                type="button"
                className={`price-preset-btn ${priceLimit === 150 ? "active" : ""}`}
                onClick={() => setPriceLimit(150)}
              >
                {tr("Under $150", "أقل من 150$")}
              </button>
              <button
                type="button"
                className={`price-preset-btn ${priceLimit === 300 ? "active" : ""}`}
                onClick={() => setPriceLimit(300)}
              >
                {tr("Under $300", "أقل من 300$")}
              </button>
              <button
                type="button"
                className={`price-preset-btn ${priceLimit === 450 ? "active" : ""}`}
                onClick={() => setPriceLimit(450)}
              >
                {tr("Under $450", "أقل من 450$")}
              </button>
            </div>
          </div>

          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="active-filters-wrapper">
              <span className="active-filters__label">{tr("Active Filters:", "الفلاتر النشطة:")}</span>

              {filterCategory && (
                <span className="filter-chip">
                  {tr("Category:", "الفئة:")} {categoryLabel(filterCategory)}
                  <button
                    type="button"
                    onClick={() => {
                      setFilterCategory("");
                      setSearchParams({});
                    }}
                    title={tr("Remove category filter", "إزالة فلتر الفئة")}
                  >
                    ×
                  </button>
                </span>
              )}

              {filterMaterial && (
                <span className="filter-chip">
                  {tr("Material:", "الخامة:")} {materialLabel(filterMaterial)}
                  <button
                    type="button"
                    onClick={() => setFilterMaterial("")}
                    title={tr("Remove material filter", "إزالة فلتر الخامة")}
                  >
                    ×
                  </button>
                </span>
              )}

              {priceLimit < MAX_CATALOG_PRICE && (
                <span className="filter-chip">
                  {tr(`Price: Up to $${priceLimit}`, `السعر: حتى ${priceLimit}$`)}
                  <button
                    type="button"
                    onClick={() => setPriceLimit(MAX_CATALOG_PRICE)}
                    title={tr("Remove price limit", "إزالة حد السعر")}
                  >
                    ×
                  </button>
                </span>
              )}

              {searchTerm && (
                <span className="filter-chip">
                  {tr("Search:", "بحث:")} "{searchTerm}"
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    title={tr("Clear search", "مسح البحث")}
                  >
                    ×
                  </button>
                </span>
              )}

              {sortOrder && (
                <span className="filter-chip">
                  {tr("Sort:", "الترتيب:")} {sortLabel(sortOrder)}
                  <button
                    type="button"
                    onClick={() => setSortOrder("")}
                    title={tr("Reset sort", "إعادة ضبط الترتيب")}
                  >
                    ×
                  </button>
                </span>
              )}

              <button
                type="button"
                className="filter-chip--clear-all ms-auto"
                onClick={handleResetFilters}
              >
                <i className="ri-refresh-line me-1"></i> {tr("Reset All Filters", "إعادة ضبط كل الفلاتر")}
              </button>
            </div>
          )}

          {/* Results Count Meta */}
          <div className="shop__results-meta">
            <span>
              {isAr ? (
                <>عرض <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? "قطعة" : "قطع"} من الأتيليه</>
              ) : (
                <>Showing <strong>{filteredProducts.length}</strong> atelier piece{filteredProducts.length === 1 ? "" : "s"}</>
              )}
            </span>
          </div>

          {/* Products Grid */}
          <Row>
            {filteredProducts.length === 0 ? (
              <div className="no-products">
                <i className="ri-search-eye-line fs-2 d-block mb-2 text-muted"></i>
                {tr("No pieces found matching your selected criteria.", "لا توجد قطع مطابقة لاختياراتك.")}
                <div className="mt-3">
                  <button
                    type="button"
                    className="buy__btn"
                    onClick={handleResetFilters}
                  >
                    {tr("Clear Filters", "مسح الفلاتر")}
                  </button>
                </div>
              </div>
            ) : (
              <ProductsList data={filteredProducts} />
            )}
          </Row>

          {/* Recently Viewed Pieces History at Bottom of Catalog */}
          <RecentlyViewed />
        </Container>
      </section>
    </Helmet>
  );
}

export default Shop;
