import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useLanguage from '../../custom-hooks/useLanguage';

const CourierDispatchModal = ({
  courierDispatchOrder,
  setCourierDispatchOrder,
  courierName,
  setCourierName,
  trackingNumber,
  setTrackingNumber,
  handleCourierSubmit,
}) => {
  const { t, tr } = useLanguage();
  return (
    <AnimatePresence>
      {courierDispatchOrder && (
        <div
          className="admin__modal-backdrop"
          onClick={() => setCourierDispatchOrder(null)}
        >
          <motion.div
            className="admin__modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
          >
            <div className="admin__modal-header">
              <h3 className="admin__modal-title">
                <i className="ri-truck-line me-2"></i> {t('mod_courier_title')}
              </h3>
              <button
                type="button"
                className="admin__modal-close"
                onClick={() => setCourierDispatchOrder(null)}
                aria-label={tr('Close', 'إغلاق')}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>

            <form onSubmit={handleCourierSubmit}>
              <p className="text-white small mb-3">
                {tr(
                  `Assign carrier and tracking reference for commission #${courierDispatchOrder.orderNumber}:`,
                  `حدّد شركة الشحن ورقم التتبع للطلب #${courierDispatchOrder.orderNumber}:`
                )}
              </p>

              <div className="admin__form-group">
                <label className="admin__form-label">{t('mod_courier_partner')}</label>
                <select
                  className="admin__form-select"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                >
                  <option value="Atelier White-Glove">{tr('Atelier White-Glove Fleet', 'أسطول الأتيليه للتوصيل الفاخر')}</option>
                  <option value="Aramex">{tr('Aramex Express', 'أرامكس إكسبريس')}</option>
                  <option value="Bosta">{tr('Bosta Logistics', 'بوسطة')}</option>
                  <option value="DHL">{tr('DHL Express', 'دي إتش إل إكسبريس')}</option>
                  <option value="FedEx">{tr('FedEx International', 'فيديكس الدولية')}</option>
                </select>
              </div>

              <div className="admin__form-group">
                <label className="admin__form-label">{t('mod_tracking_code')}</label>
                <input
                  type="text"
                  className="admin__form-input"
                  placeholder={tr('e.g. EG-88349201', 'مثال: EG-88349201')}
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </div>

              <div className="d-flex justify-content-end gap-3 mt-4 pt-2 border-top border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setCourierDispatchOrder(null)}
                >
                  {t('mod_cancel')}
                </button>
                <button type="submit" className="admin__action-btn">
                  <i className="ri-send-plane-line"></i> {t('mod_confirm_dispatch')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CourierDispatchModal;
