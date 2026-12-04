import React from 'react';
import { Row, Col } from 'react-bootstrap';
import useLanguage from '../../custom-hooks/useLanguage';

const SettingsTab = ({
  currentUser,
  storeSettings,
  setStoreSettings,
  handleSettingsSubmit,
}) => {
  const { t, tr } = useLanguage();
  return (
    <Row className="g-4">
      <Col lg="6">
        <div className="admin__chart-panel h-100">
          <div className="admin__chart-header">
            <h3 className="admin__chart-title">
              <i className="ri-shield-user-line" style={{ color: 'var(--admin-gold)' }}></i>
              {t('set_profile_title')}
            </h3>
          </div>

          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, var(--admin-navy), var(--admin-navy-soft))',
                color: '#f3d678',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.9rem',
                fontWeight: 'bold',
              }}
            >
              {(currentUser?.displayName || currentUser?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="m-0 text-white fw-bold">
                {currentUser?.displayName || t('cli_admin')}
              </h4>
              <span className="small font-monospace" style={{ color: 'var(--admin-gold-dark)', fontWeight: 600 }}>{currentUser?.email}</span>
              <div className="badge bg-success mt-1 d-block" style={{ width: 'fit-content' }}>
                {t('cli_admin')}
              </div>
            </div>
          </div>

          <div className="border-top border-secondary pt-3 text-muted small">
            <p className="mb-1" style={{ color: 'var(--admin-ink-secondary)' }}>
              <strong className="text-white">{t('set_protocol')}</strong>{' '}
              {tr(
                'Firebase Role-Based Access Control (RBAC).',
                'التحكم في الوصول حسب الصلاحيات عبر Firebase (RBAC).'
              )}
            </p>
            <p className="mb-0" style={{ color: 'var(--admin-ink-secondary)' }}>
              <strong className="text-white">{t('set_privileges')}</strong>{' '}
              {tr(
                'Full control over orders, clients ledger, and catalog items.',
                'تحكم كامل في الطلبات وسجل العملاء وقطع الكتالوج.'
              )}
            </p>
          </div>
        </div>
      </Col>

      <Col lg="6">
        <div className="admin__chart-panel h-100">
          <div className="admin__chart-header">
            <h3 className="admin__chart-title">
              <i className="ri-equalizer-line" style={{ color: '#38bdf8' }}></i>
              {t('set_config_title')}
            </h3>
          </div>

          <form onSubmit={handleSettingsSubmit} className="d-flex flex-column gap-3">
            <div
              className="d-flex justify-content-between align-items-center p-3 rounded"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <div>
                <strong className="text-white d-block">{t('set_public_status')}</strong>
                <div style={{ color: 'var(--admin-ink-muted)', fontSize: '0.84rem' }}>
                  {t('set_public_desc')}
                </div>
              </div>
              <select
                className="admin__sort-select"
                value={storeSettings.storeStatus}
                onChange={(e) =>
                  setStoreSettings({ ...storeSettings, storeStatus: e.target.value })
                }
              >
                <option value="online">🟢 {t('admin_status_online')}</option>
                <option value="maintenance">🟡 {t('admin_status_maintenance')}</option>
              </select>
            </div>

            <div
              className="d-flex justify-content-between align-items-center p-3 rounded"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <div>
                <strong className="text-white d-block">{t('set_fleet')}</strong>
                <div style={{ color: 'var(--admin-ink-muted)', fontSize: '0.84rem' }}>
                  {t('set_fleet_desc')}
                </div>
              </div>
              <select
                className="admin__sort-select"
                value={storeSettings.whiteGloveDelivery}
                onChange={(e) =>
                  setStoreSettings({ ...storeSettings, whiteGloveDelivery: e.target.value })
                }
              >
                <option value="active">🟢 {t('cp_active_badge')}</option>
                <option value="paused">🔴 {t('cp_paused_badge')}</option>
              </select>
            </div>

            <div
              className="p-3 rounded"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <strong className="text-white d-block mb-2">{t('set_delivery_pricing')}</strong>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="admin__form-label">{t('set_fee_label')}</label>
                  <input
                    type="number"
                    min="0"
                    className="admin__form-input"
                    value={storeSettings.shippingFee ?? 0}
                    onChange={(e) =>
                      setStoreSettings({
                        ...storeSettings,
                        shippingFee: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="admin__form-label">{t('set_thresh_label')}</label>
                  <input
                    type="number"
                    min="0"
                    className="admin__form-input"
                    value={storeSettings.freeShippingThreshold ?? 0}
                    onChange={(e) =>
                      setStoreSettings({
                        ...storeSettings,
                        freeShippingThreshold: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }} className="mt-2">
                {tr(
                  'A fee of 0 keeps delivery free for everyone. The threshold is checked before vouchers. Pausing the delivery fleet stops checkout.',
                  'رسوم 0 تعني توصيلاً مجانياً للجميع. يُحتسب حد الشحن المجاني قبل تطبيق الكوبونات. إيقاف أسطول التوصيل يوقف إتمام الطلبات.'
                )}
              </div>
            </div>

            <div
              className="p-3 rounded"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <strong className="text-white d-block mb-2">{t('set_payments_title')}</strong>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="admin__form-label">{t('set_instapay_label')}</label>
                  <input
                    type="text"
                    className="admin__form-input"
                    placeholder={tr('e.g. lhabilleur@instapay or 010xxxxxxx', 'مثال: lhabilleur@instapay أو 010xxxxxxx')}
                    value={storeSettings.instapayHandle ?? ''}
                    onChange={(e) =>
                      setStoreSettings({ ...storeSettings, instapayHandle: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="admin__form-label">{t('set_paypal_label')}</label>
                  <input
                    type="text"
                    className="admin__form-input"
                    placeholder={tr('e.g. https://paypal.me/yourhandle', 'مثال: https://paypal.me/yourhandle')}
                    value={storeSettings.paypalLink ?? ''}
                    onChange={(e) =>
                      setStoreSettings({ ...storeSettings, paypalLink: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div
              className="p-3 rounded"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <label className="admin__form-label">{t('set_banner_label')}</label>
              <input
                type="text"
                className="admin__form-input"
                value={storeSettings.announcementText}
                onChange={(e) =>
                  setStoreSettings({ ...storeSettings, announcementText: e.target.value })
                }
              />
              <label className="admin__form-label mt-3">
                {tr('Announcement text (Arabic)', 'نص شريط الإعلانات (بالعربية)')}
              </label>
              <input
                type="text"
                dir="rtl"
                lang="ar"
                className="admin__form-input"
                placeholder={tr(
                  'Optional: shown in Arabic mode (built-in Arabic copy is used if empty)',
                  'اختياري: يظهر في الوضع العربي (يُستخدم النص العربي الافتراضي إذا تُرك فارغاً)'
                )}
                value={storeSettings.announcementTextAr ?? ''}
                onChange={(e) =>
                  setStoreSettings({ ...storeSettings, announcementTextAr: e.target.value })
                }
              />
            </div>

            <div className="d-flex justify-content-end">
              <button type="submit" className="admin__action-btn">
                <i className="ri-save-line"></i> {t('set_save_btn')}
              </button>
            </div>
          </form>
        </div>
      </Col>
    </Row>
  );
};

export default SettingsTab;
