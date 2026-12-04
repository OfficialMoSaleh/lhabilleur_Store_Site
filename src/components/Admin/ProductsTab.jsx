import React, { useState, useMemo } from 'react';
import { Row, Col } from 'react-bootstrap';
import { getProductImg, handleImgError } from '../../utils/imageHelper';
import useLanguage from '../../custom-hooks/useLanguage';

const ProductsTab = ({
  legacyImageProducts,
  migrating,
  handleMigrateImages,
  productSearch,
  setProductSearch,
  productCategoryFilter,
  setProductCategoryFilter,
  openAddProductModal,
  filteredProducts,
  handleToggleStock,
  openEditProductModal,
  handleDeletePiece,
  handleQuickUpdateProduct,
}) => {
  const { t, tr, localize, categoryLabel } = useLanguage();
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'in' | 'low' | 'out'
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');

  const commitInlinePrice = async (piece) => {
    const parsed = Number(priceDraft);
    setEditingPriceId(null);
    if (isNaN(parsed) || parsed < 0 || parsed === Number(piece.price)) return;
    await handleQuickUpdateProduct(piece, { price: parsed });
  };

  const displayedProducts = useMemo(() => {
    return filteredProducts.filter((piece) => {
      const qty = piece.stockQuantity ?? piece.stock ?? 0;
      const inStock = piece.inStock !== false && qty > 0;
      if (stockFilter === 'in') return inStock && qty > 5;
      if (stockFilter === 'low') return inStock && qty <= 5;
      if (stockFilter === 'out') return !inStock;
      return true;
    });
  }, [filteredProducts, stockFilter]);

  return (
    <div>
      {legacyImageProducts.length > 0 && (
        <div className="admin__chart-panel mb-3">
          <strong style={{ color: 'var(--admin-navy)' }}>
            {tr(
              `${legacyImageProducts.length} product photo${
                legacyImageProducts.length === 1 ? ' is' : 's are'
              } still stored inside Firestore.`,
              `${legacyImageProducts.length} من صور المنتجات ما زالت محفوظة داخل Firestore.`
            )}
          </strong>
          <p className="text-muted small mb-2">
            {tr(
              'Move them to the image host (Cloudinary) so products load faster and never hit the 1 MiB document limit.',
              'انقلها إلى خدمة الصور (Cloudinary) لتحميل المنتجات بشكل أسرع وتجنّب حد المستند البالغ 1 ميجابايت.'
            )}
          </p>
          <button
            type="button"
            className="btn btn-sm btn-outline-warning"
            disabled={migrating}
            onClick={handleMigrateImages}
          >
            {migrating
              ? tr('Moving photos...', 'جاري نقل الصور...')
              : tr('Move photos to Cloudinary', 'نقل الصور إلى Cloudinary')}
          </button>
        </div>
      )}

      <div className="admin__chart-panel">
        <div className="admin__toolbar">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <div className="admin__search-box">
              <i className="ri-search-line"></i>
              <input
                type="text"
                className="admin__search-input"
                placeholder={t('prod_search_ph')}
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
              />
            </div>

            <div className="admin__filter-group">
              {['all', 'sofa', 'chair', 'table', 'lighting', 'decor'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`admin__filter-pill ${productCategoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setProductCategoryFilter(cat)}
                >
                  {cat === 'all' ? t('st_all') : categoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="admin__sort-select"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              aria-label={tr('Filter by stock', 'تصفية حسب المخزون')}
            >
              <option value="all">{t('prod_all_stock')} ({filteredProducts.length})</option>
              <option value="in">{t('prod_healthy_stock')}</option>
              <option value="low">{t('prod_low_stock')}</option>
              <option value="out">{t('prod_out_stock')}</option>
            </select>

            <div className="admin__view-toggle" role="group" aria-label={tr('View mode', 'طريقة العرض')}>
              <button
                type="button"
                className={`admin__view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <i className="ri-list-check-2"></i> {t('prod_table')}
              </button>
              <button
                type="button"
                className={`admin__view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <i className="ri-grid-fill"></i> {t('prod_grid')}
              </button>
            </div>

            <button type="button" className="admin__action-btn" onClick={openAddProductModal}>
              <i className="ri-add-line"></i> {t('prod_add_new')}
            </button>
          </div>
        </div>

        {displayedProducts.length === 0 ? (
          <div className="text-center py-5 text-muted">
            {t('prod_none')}
          </div>
        ) : viewMode === 'table' ? (
          <div className="admin__table-container">
            <table className="admin__table">
              <thead>
                <tr>
                  <th>{t('prod_th_piece')}</th>
                  <th>{t('prod_th_category')}</th>
                  <th>{t('prod_th_material')}</th>
                  <th>{t('prod_th_price')}</th>
                  <th>{t('prod_th_stock')}</th>
                  <th className="text-end">{t('prod_th_actions')}</th>
                </tr>
              </thead>
              <tbody>
                {displayedProducts.map((piece) => {
                  const qty = piece.stockQuantity ?? piece.stock ?? 0;
                  const inStock = piece.inStock !== false && qty > 0;
                  const badgeClass = !inStock ? 'cancelled' : qty <= 5 ? 'pending' : 'delivered';

                  return (
                    <tr key={piece.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={getProductImg(piece)}
                            onError={(e) => handleImgError(e, piece)}
                            alt={localize(piece, 'productName')}
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: 10,
                              objectFit: 'cover',
                              border: '1px solid var(--admin-border)',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <strong style={{ color: 'var(--admin-navy)' }} className="d-block">
                              {localize(piece, 'productName')}
                            </strong>
                            <span className="admin__user-id-code">{tr('ID', 'المعرّف')}: {piece.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="admin__payment-badge text-uppercase">{categoryLabel(piece.category)}</span>
                      </td>
                      <td>{localize(piece, 'material') || <span className="text-muted">—</span>}</td>
                      <td>
                        {editingPriceId === piece.id ? (
                          <div className="d-inline-flex align-items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              className="admin__form-input py-1 px-2"
                              style={{ width: 90 }}
                              value={priceDraft}
                              autoFocus
                              onChange={(e) => setPriceDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitInlinePrice(piece);
                                if (e.key === 'Escape') setEditingPriceId(null);
                              }}
                              onBlur={() => commitInlinePrice(piece)}
                            />
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none fw-bold"
                            style={{ color: 'var(--admin-navy)' }}
                            title={tr('Click to quick-edit price', 'اضغط لتعديل السعر سريعاً')}
                            onClick={() => {
                              setEditingPriceId(piece.id);
                              setPriceDraft(String(piece.price ?? 0));
                            }}
                          >
                            ${Number(piece.price || 0).toLocaleString()}{' '}
                            <i className="ri-pencil-line small text-muted"></i>
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="d-inline-flex align-items-center gap-1">
                          <button
                            type="button"
                            className="admin__btn-details"
                            style={{ width: 26, height: 26 }}
                            onClick={() =>
                              handleQuickUpdateProduct(piece, {
                                stockQuantity: Math.max(0, qty - 1),
                              })
                            }
                            title={tr('Decrease stock', 'إنقاص المخزون')}
                            disabled={qty <= 0}
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStock(piece)}
                            className={`admin__status-badge ${badgeClass} border-0`}
                            style={{ cursor: 'pointer', minWidth: 88, justifyContent: 'center' }}
                            title={tr('Click to toggle stock availability', 'اضغط لتبديل حالة التوفر')}
                          >
                            {inStock ? `${qty} ${t('prod_in_stock_qty')}` : t('prod_out_zero')}
                          </button>
                          <button
                            type="button"
                            className="admin__btn-details"
                            style={{ width: 26, height: 26 }}
                            onClick={() =>
                              handleQuickUpdateProduct(piece, {
                                stockQuantity: qty + 1,
                              })
                            }
                            title={tr('Increase stock', 'زيادة المخزون')}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="text-end">
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <button
                            type="button"
                            className="admin__btn-invoice py-1 px-2"
                            onClick={() => openEditProductModal(piece)}
                          >
                            <i className="ri-edit-line"></i> {t('prod_edit')}
                          </button>
                          <button
                            type="button"
                            className="admin__btn-delete-order"
                            onClick={() => handleDeletePiece(piece.id, localize(piece, 'productName'))}
                            title={tr('Remove Piece', 'حذف القطعة')}
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Row className="g-3">
            {displayedProducts.map((piece) => {
              const qty = piece.stockQuantity ?? piece.stock ?? 0;
              const inStock = piece.inStock !== false && qty > 0;

              return (
                <Col lg="4" md="6" key={piece.id}>
                  <div className="admin__product-card">
                    <div style={{ position: 'relative' }}>
                      <img
                        src={getProductImg(piece)}
                        onError={(e) => handleImgError(e, piece)}
                        alt={localize(piece, 'productName')}
                        className="admin__product-thumb"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleStock(piece)}
                        className="badge position-absolute top-0 end-0 m-3 border-0"
                        style={{
                          background: inStock
                            ? qty <= 5
                              ? 'rgba(217, 119, 6, 0.95)'
                              : 'rgba(4, 120, 87, 0.95)'
                            : 'rgba(185, 28, 28, 0.95)',
                          color: '#ffffff',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          fontSize: '0.72rem',
                          padding: '5px 10px',
                          borderRadius: '8px',
                        }}
                        title={tr('Click to toggle availability', 'اضغط لتبديل حالة التوفر')}
                      >
                        {inStock ? `${qty} ${t('prod_units')}` : t('prod_out_zero')}
                      </button>
                    </div>

                    <div className="admin__product-info">
                      <span className="admin__product-cat">{categoryLabel(piece.category)}</span>
                      <h4 className="admin__product-name">{localize(piece, 'productName')}</h4>
                      {localize(piece, 'material') && (
                        <span
                          style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }}
                          className="d-block mb-2"
                        >
                          {tr('Material', 'الخامة')}: {localize(piece, 'material')}
                        </span>
                      )}

                      <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top border-secondary">
                        <span className="admin__product-price">${piece.price}</span>
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning py-1 px-2"
                            onClick={() => openEditProductModal(piece)}
                          >
                            <i className="ri-edit-line"></i> {t('prod_edit')}
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger py-1 px-2"
                            onClick={() => handleDeletePiece(piece.id, localize(piece, 'productName'))}
                            title={tr('Remove Piece', 'حذف القطعة')}
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        )}
      </div>
    </div>
  );
};

export default ProductsTab;
