import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import useLanguage from '../../custom-hooks/useLanguage';

const ProductFormModal = ({
  isOpen,
  editingProduct,
  productFormData,
  setProductFormData,
  imageUploading,
  pendingUploadUrl,
  handleProductImageUpload,
  handleProductSubmit,
  closeProductForm,
}) => {
  const { t, tr } = useLanguage();
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="admin__modal-backdrop" onClick={closeProductForm}>
          <motion.div
            className="admin__modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
          >
            <div className="admin__modal-header">
              <h3 className="admin__modal-title">
                <i className={editingProduct ? 'ri-edit-line me-2' : 'ri-add-circle-line me-2'}></i>
                {editingProduct ? t('mod_edit_piece') : t('mod_add_piece')}
              </h3>
              <button
                type="button"
                className="admin__modal-close"
                onClick={closeProductForm}
                aria-label={tr('Close', 'إغلاق')}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div className="admin__form-group">
                <label className="admin__form-label">{t('mod_piece_title')}</label>
                <input
                  type="text"
                  className="admin__form-input"
                  placeholder={tr('e.g. Minimalist Travertine Dining Table', 'الاسم بالإنجليزية، مثال: طاولة طعام ترافرتين')}
                  required
                  value={productFormData.productName}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, productName: e.target.value })
                  }
                />
              </div>

              <div className="admin__form-group">
                <label className="admin__form-label">{tr('Piece title (Arabic)', 'اسم القطعة (بالعربية)')}</label>
                <input
                  type="text"
                  dir="rtl"
                  lang="ar"
                  className="admin__form-input"
                  placeholder={tr('Optional: Arabic name shown in Arabic mode', 'اختياري، مثال: طاولة طعام ترافرتين')}
                  value={productFormData.productNameAr || ''}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, productNameAr: e.target.value })
                  }
                />
              </div>

              <Row>
                <Col md="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('mod_category')}</label>
                    <select
                      className="admin__form-select"
                      value={productFormData.category}
                      onChange={(e) =>
                        setProductFormData({ ...productFormData, category: e.target.value })
                      }
                    >
                      <option value="sofa">{t('cat_sofa')}</option>
                      <option value="chair">{t('cat_chair')}</option>
                      <option value="table">{t('cat_table')}</option>
                      <option value="lighting">{t('cat_lighting')}</option>
                      <option value="decor">{t('cat_decor')}</option>
                    </select>
                  </div>
                </Col>

                <Col md="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('mod_price')}</label>
                    <input
                      type="number"
                      className="admin__form-input"
                      placeholder={tr('e.g. 450', 'مثال: 450')}
                      required
                      min="0"
                      value={productFormData.price}
                      onChange={(e) =>
                        setProductFormData({ ...productFormData, price: e.target.value })
                      }
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('mod_material')}</label>
                    <input
                      type="text"
                      className="admin__form-input"
                      placeholder={tr('e.g. Carrara Marble & Solid Oak', 'الخامة بالإنجليزية، مثال: رخام كرارا وخشب بلوط')}
                      value={productFormData.material}
                      onChange={(e) =>
                        setProductFormData({ ...productFormData, material: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin__form-group">
                    <label className="admin__form-label">{tr('Material (Arabic)', 'الخامة (بالعربية)')}</label>
                    <input
                      type="text"
                      dir="rtl"
                      lang="ar"
                      className="admin__form-input"
                      placeholder={tr('Optional: Arabic material name', 'اختياري، مثال: رخام كرارا وخشب بلوط')}
                      value={productFormData.materialAr || ''}
                      onChange={(e) =>
                        setProductFormData({ ...productFormData, materialAr: e.target.value })
                      }
                    />
                  </div>
                </Col>

                <Col md="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('mod_stock')}</label>
                    <input
                      type="number"
                      min="0"
                      className="admin__form-input"
                      placeholder={tr('e.g. 15', 'مثال: 15')}
                      value={productFormData.stockQuantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        const qty = isNaN(val) ? 0 : Math.max(0, val);
                        setProductFormData({
                          ...productFormData,
                          stockQuantity: qty,
                          inStock: qty > 0,
                        });
                      }}
                      required
                    />
                  </div>
                </Col>
              </Row>

              <div className="admin__form-group">
                <label className="admin__form-label">{t('mod_short_desc')}</label>
                <input
                  type="text"
                  className="admin__form-input"
                  placeholder={tr('Brief description for catalog...', 'وصف مختصر للكتالوج (بالإنجليزية)...')}
                  value={productFormData.shortDesc}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, shortDesc: e.target.value })
                  }
                />
              </div>

              <div className="admin__form-group">
                <label className="admin__form-label">
                  {tr('Short description (Arabic)', 'الوصف المختصر (بالعربية)')}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  lang="ar"
                  className="admin__form-input"
                  placeholder={tr('Optional Arabic summary for the catalog...', 'وصف مختصر اختياري للكتالوج...')}
                  value={productFormData.shortDescAr || ''}
                  onChange={(e) =>
                    setProductFormData({ ...productFormData, shortDescAr: e.target.value })
                  }
                />
              </div>

              <div className="admin__form-group">
                <label className="admin__form-label">
                  <i className="ri-image-add-line me-1" style={{ color: 'var(--admin-gold)' }}></i>
                  {t('mod_image')}
                </label>

                <div className="d-flex flex-column gap-2">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <input
                      type="file"
                      id="pieceImageFileInput"
                      accept="image/*"
                      className="d-none"
                      disabled={imageUploading}
                      onChange={handleProductImageUpload}
                    />
                    <label
                      htmlFor="pieceImageFileInput"
                      className="btn btn-sm btn-outline-warning d-flex align-items-center gap-2 px-3 py-2 cursor-pointer mb-0"
                      style={{ borderRadius: '8px', cursor: 'pointer' }}
                    >
                      <i
                        className={`${
                          imageUploading ? 'ri-loader-4-line ri-spin' : 'ri-upload-cloud-2-line'
                        } fs-5`}
                      ></i>
                      <span>{imageUploading ? t('mod_uploading') : t('mod_choose_img')}</span>
                    </label>
                    <span className="text-muted small">
                      {tr(
                        'PNG, JPG or WEBP up to 15MB (compressed and hosted on Cloudinary)',
                        'PNG أو JPG أو WEBP حتى 15 ميجابايت (تُضغط وتُرفع على Cloudinary)'
                      )}
                    </span>
                  </div>

                  <div className="mt-1">
                    <input
                      type="text"
                      className="admin__form-input"
                      placeholder={tr('Or paste an external image link (https://...)', 'أو الصق رابط صورة خارجي (https://...)')}
                      value={productFormData.imgUrl}
                      onChange={(e) =>
                        setProductFormData({ ...productFormData, imgUrl: e.target.value })
                      }
                    />
                  </div>

                  {productFormData.imgUrl && (
                    <div
                      className="d-flex align-items-center justify-content-between p-2 mt-2 rounded"
                      style={{
                        background: 'var(--admin-surface-soft)',
                        border: '1px solid var(--admin-border-strong)',
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <img
                          key={productFormData.imgUrl}
                          src={productFormData.imgUrl}
                          alt={tr('Preview', 'معاينة')}
                          style={{
                            width: '56px',
                            height: '56px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '1px solid var(--admin-gold)',
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <div>
                          <span className="text-white small fw-bold d-block">
                            {tr('Image Preview Active', 'معاينة الصورة')}
                          </span>
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {productFormData.imgUrl.startsWith('data:')
                              ? tr(
                                  'Legacy embedded image (use Migrate on the catalog tab)',
                                  'صورة مضمّنة قديمة (استخدم زر النقل في تبويب الكتالوج)'
                                )
                              : pendingUploadUrl && productFormData.imgUrl === pendingUploadUrl
                              ? tr('Uploaded (ready to save)', 'تم الرفع (جاهزة للحفظ)')
                              : tr('Web URL Asset', 'صورة من رابط ويب')}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setProductFormData({ ...productFormData, imgUrl: '' })}
                        title={tr('Remove image', 'إزالة الصورة')}
                      >
                        <i className="ri-delete-bin-line"></i> {tr('Clear', 'مسح')}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-3 mt-4 pt-2 border-top border-secondary">
                <button type="button" className="btn btn-outline-secondary" onClick={closeProductForm}>
                  {t('mod_cancel')}
                </button>
                <button type="submit" className="admin__action-btn" disabled={imageUploading}>
                  <i className="ri-check-line"></i>{' '}
                  {editingProduct ? t('mod_update_piece') : t('mod_save_catalog')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProductFormModal;
