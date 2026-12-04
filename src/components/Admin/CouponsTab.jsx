import React from 'react';
import { Row, Col } from 'react-bootstrap';
import useLanguage from '../../custom-hooks/useLanguage';

const CouponsTab = ({
  coupons,
  couponFormData,
  setCouponFormData,
  handleCreateCoupon,
  handleToggleCoupon,
  handleDeleteCoupon,
  handleSeedCoupons,
  loadDashboardData,
}) => {
  const { t, tr, localize } = useLanguage();
  const maxPercentage = Math.max(
    0,
    ...coupons.map((c) => (c.type === 'percentage' ? Number(c.value) || 0 : 0))
  );

  return (
    <div>
      {coupons.length === 0 && (
        <div className="admin__chart-panel" style={{ marginBottom: 16 }}>
          <strong className="text-white">{t('cp_empty_title')}</strong>
          <p className="text-muted small mb-2">
            {t('cp_empty_desc')}
          </p>
          <button
            type="button"
            className="btn btn-sm btn-outline-warning"
            onClick={handleSeedCoupons}
          >
            {t('cp_import_btn')}
          </button>
        </div>
      )}

      {/* Promo Engine Overview KPIs */}
      <Row className="g-3 mb-4">
        <Col lg="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon gold">
              <i className="ri-coupon-3-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cp_total')}</span>
              <h3 className="admin__kpi-value">{coupons.length}</h3>
              <span className="admin__kpi-trend positive">
                <i className="ri-shield-check-line"></i> {tr('Catalog Wide', 'على كامل الكتالوج')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon green">
              <i className="ri-checkbox-circle-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cp_active')}</span>
              <h3 className="admin__kpi-value">{coupons.filter((c) => c.active).length}</h3>
              <span className="admin__kpi-trend positive">
                <i className="ri-flashlight-line"></i> {tr('Live at Checkout', 'مفعّلة عند الدفع')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon blue">
              <i className="ri-gift-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cp_redemptions')}</span>
              <h3 className="admin__kpi-value">
                {coupons.reduce((sum, c) => sum + (Number(c.usageCount) || 0), 0)}
              </h3>
              <span className="admin__kpi-trend neutral">
                <i className="ri-user-heart-line"></i> {tr('Loyal Patrons', 'عملاء أوفياء')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon amber">
              <i className="ri-percent-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cp_max_priv')}</span>
              <h3 className="admin__kpi-value">{maxPercentage}%</h3>
              <span className="admin__kpi-trend positive">
                <i className="ri-vip-crown-line"></i> {tr('Royal Connoisseur', 'أعلى امتياز')}
              </span>
            </div>
          </div>
        </Col>
      </Row>

      <Row className="g-4">
        <Col lg="5">
          <div className="admin__chart-panel">
            <div className="admin__chart-header">
              <h3 className="admin__chart-title">
                <i className="ri-add-circle-line" style={{ color: 'var(--admin-gold)' }}></i>
                {t('cp_issue_title')}
              </h3>
            </div>

            <form onSubmit={handleCreateCoupon}>
              <div className="admin__form-group">
                <label className="admin__form-label">{t('cp_code')}</label>
                <input
                  type="text"
                  className="admin__form-input text-uppercase fw-bold"
                  placeholder={tr('e.g. SUMMER25, CONNOISSEUR', 'مثال: SUMMER25، CONNOISSEUR')}
                  required
                  value={couponFormData.code}
                  onChange={(e) =>
                    setCouponFormData({
                      ...couponFormData,
                      code: e.target.value.toUpperCase().replace(/\s+/g, ''),
                    })
                  }
                />
                <small className="text-muted d-block mt-1">
                  {tr(
                    'Customers will type this exact uppercase string at cart or checkout.',
                    'سيكتب العملاء هذا الكود بالأحرف الكبيرة كما هو في السلة أو عند الدفع.'
                  )}
                </small>
              </div>

              <Row>
                <Col sm="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('cp_type')}</label>
                    <select
                      className="admin__form-select"
                      value={couponFormData.type}
                      onChange={(e) =>
                        setCouponFormData({ ...couponFormData, type: e.target.value })
                      }
                    >
                      <option value="percentage">{t('cp_pct')}</option>
                      <option value="fixed">{t('cp_fixed')}</option>
                    </select>
                  </div>
                </Col>

                <Col sm="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">
                      {couponFormData.type === 'percentage'
                        ? t('cp_rate_pct')
                        : t('cp_amount_usd')}
                    </label>
                    <input
                      type="number"
                      className="admin__form-input"
                      placeholder={couponFormData.type === 'percentage' ? '15' : '50'}
                      required
                      min="1"
                      max={couponFormData.type === 'percentage' ? 95 : 5000}
                      value={couponFormData.value}
                      onChange={(e) =>
                        setCouponFormData({ ...couponFormData, value: e.target.value })
                      }
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col sm="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('cp_min_spend')}</label>
                    <input
                      type="number"
                      className="admin__form-input"
                      placeholder={tr('0 (No minimum)', '0 (بدون حد أدنى)')}
                      min="0"
                      value={couponFormData.minOrderAmount}
                      onChange={(e) =>
                        setCouponFormData({ ...couponFormData, minOrderAmount: e.target.value })
                      }
                    />
                  </div>
                </Col>

                <Col sm="6">
                  <div className="admin__form-group">
                    <label className="admin__form-label">{t('cp_max_cap')}</label>
                    <input
                      type="number"
                      className="admin__form-input"
                      placeholder={tr('e.g. 300', 'مثال: 300')}
                      min="1"
                      value={couponFormData.maxDiscount}
                      onChange={(e) =>
                        setCouponFormData({ ...couponFormData, maxDiscount: e.target.value })
                      }
                    />
                  </div>
                </Col>
              </Row>

              <div className="admin__form-group">
                <label className="admin__form-label">{t('cp_desc')}</label>
                <input
                  type="text"
                  className="admin__form-input"
                  placeholder={tr('e.g. 15% Seasonal Privilege for Haute Living Patrons', 'مثال: خصم موسمي 15% لعملاء الأتيليه المميزين')}
                  value={couponFormData.description}
                  onChange={(e) =>
                    setCouponFormData({ ...couponFormData, description: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="admin__action-btn w-100 justify-content-center py-2 mt-2"
              >
                <i className="ri-flashlight-line"></i> {t('cp_mint_btn')}
              </button>
            </form>
          </div>
        </Col>

        <Col lg="7">
          <div className="admin__chart-panel">
            <div className="admin__chart-header d-flex justify-content-between align-items-center">
              <h3 className="admin__chart-title mb-0">
                <i className="ri-file-list-3-line" style={{ color: 'var(--admin-gold)' }}></i>
                {t('cp_ledger_title')} ({coupons.length})
              </h3>
              <button
                type="button"
                className="admin__btn-export py-1 px-3"
                onClick={loadDashboardData}
                title={tr('Sync vouchers', 'مزامنة الكوبونات')}
              >
                <i className="ri-refresh-line"></i> {t('cp_sync')}
              </button>
            </div>

            <div className="admin__table-card">
              <div className="table-responsive">
                <table className="admin__table">
                  <thead>
                    <tr>
                      <th>{t('cp_th_voucher')}</th>
                      <th>{t('cp_th_privilege')}</th>
                      <th>{t('cp_th_threshold')}</th>
                      <th>{t('cp_th_status')}</th>
                      <th className="text-end">{t('cp_th_actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          {t('cp_none')}
                        </td>
                      </tr>
                    ) : (
                      coupons.map((coupon) => (
                        <tr key={coupon.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span
                                className="badge text-dark fw-bold px-2 py-1"
                                style={{ background: 'var(--admin-gold)', letterSpacing: '0.8px' }}
                              >
                                {coupon.code}
                              </span>
                            </div>
                            <div className="small text-muted mt-1" style={{ maxWidth: '180px' }}>
                              {localize(coupon, 'description') || tr('VIP Privilege', 'امتياز خاص')}
                            </div>
                          </td>
                          <td>
                            <strong className="text-white">
                              {coupon.type === 'percentage'
                                ? tr(`${coupon.value}% OFF`, `خصم ${coupon.value}%`)
                                : tr(`$${coupon.value} OFF`, `خصم $${coupon.value}`)}
                            </strong>
                            {coupon.maxDiscount && coupon.type === 'percentage' && (
                              <div className="small text-muted">{tr('Cap', 'الحد الأقصى')}: ${coupon.maxDiscount}</div>
                            )}
                          </td>
                          <td>
                            <span className="text-muted small">
                              {Number(coupon.minOrderAmount) > 0
                                ? tr(`Orders > $${coupon.minOrderAmount}`, `الطلبات فوق $${coupon.minOrderAmount}`)
                                : t('cp_no_min')}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`admin__status-badge ${
                                coupon.active ? 'delivered' : 'pending'
                              }`}
                            >
                              {coupon.active ? `🟢 ${t('cp_active_badge')}` : `⏸️ ${t('cp_paused_badge')}`}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="d-flex align-items-center justify-content-end gap-1">
                              <button
                                type="button"
                                className="admin__btn-row-action"
                                onClick={() => handleToggleCoupon(coupon)}
                                title={coupon.active ? tr('Pause voucher', 'إيقاف الكوبون') : tr('Activate voucher', 'تفعيل الكوبون')}
                              >
                                <i
                                  className={
                                    coupon.active ? 'ri-pause-circle-line' : 'ri-play-circle-line'
                                  }
                                ></i>
                              </button>
                              <button
                                type="button"
                                className="admin__btn-row-action text-danger"
                                onClick={() => handleDeleteCoupon(coupon)}
                                title={tr('Delete voucher', 'حذف الكوبون')}
                              >
                                <i className="ri-delete-bin-line"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default CouponsTab;
