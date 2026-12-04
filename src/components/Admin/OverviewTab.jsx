import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { getProductImg, handleImgError } from '../../utils/imageHelper';
import useLanguage from '../../custom-hooks/useLanguage';

const OverviewTab = ({
  stats,
  products,
  orders,
  chartTimeframe,
  setChartTimeframe,
  chartData,
  categoryStats,
  setActiveTab,
  setSelectedInvoiceOrder,
  openEditProductModal,
  getRelativeTime,
}) => {
  const { t, tr, isAr, localize, categoryLabel } = useLanguage();
  const nextArrow = isAr ? '←' : '→';
  const inStockCount = products.filter((p) => p.inStock !== false).length;
  const lowStockProducts = products
    .filter((p) => {
      const qty = p.stockQuantity ?? p.stock ?? 0;
      return qty <= 5;
    })
    .sort((a, b) => (a.stockQuantity ?? a.stock ?? 0) - (b.stockQuantity ?? b.stock ?? 0));

  const pipelineSegments = [
    { key: 'pending', label: t('st_pending'), count: stats.pending, color: '#d97706' },
    { key: 'processing', label: t('st_processing'), count: stats.processing, color: '#2563eb' },
    { key: 'shipped', label: t('st_shipped'), count: stats.shipped, color: '#7c3aed' },
    { key: 'delivered', label: t('st_delivered'), count: stats.delivered, color: '#059669' },
    { key: 'cancelled', label: t('st_cancelled'), count: stats.cancelled, color: '#dc2626' },
  ];

  const periodTotal = chartData.points.reduce((sum, pt) => sum + Number(pt.val || 0), 0);
  const maxPointVal = Math.max(...chartData.points.map((p) => p.val), 0);

  return (
    <div>
      {/* 4 KPI Cards */}
      <Row className="g-4 mb-4">
        <Col lg="3" md="6">
          <div className="admin__kpi-card-lux">
            <div className="admin__kpi-header">
              <div className="admin__kpi-icon-wrap gold">
                <i className="ri-money-dollar-circle-line"></i>
              </div>
              <span className="admin__kpi-trend-pill">
                <i className="ri-funds-line"></i> {t('ov_net_revenue')}
              </span>
            </div>
            <div className="admin__kpi-label-lux">{t('ov_gross_volume')}</div>
            <div className="admin__kpi-value-lux">${stats.revenue.toLocaleString()}</div>
            <div className="admin__kpi-subcaption">
              <span>{t('ov_avg_ticket')}: ${stats.avgOrderValue.toLocaleString()}</span>
              <span style={{ color: 'var(--admin-gold-dark)', fontWeight: 'bold' }}>
                {t('ov_excl_cancelled')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" md="6">
          <div className="admin__kpi-card-lux">
            <div className="admin__kpi-header">
              <div className="admin__kpi-icon-wrap blue">
                <i className="ri-shopping-bag-line"></i>
              </div>
              <span
                className="admin__kpi-trend-pill"
                style={{
                  background: stats.pending > 0 ? 'var(--admin-warning-bg)' : 'var(--admin-info-bg)',
                  color: stats.pending > 0 ? 'var(--admin-warning)' : 'var(--admin-info)',
                  borderColor:
                    stats.pending > 0 ? 'rgba(180, 83, 9, 0.25)' : 'rgba(29, 78, 216, 0.25)',
                }}
              >
                {stats.pending} {t('ov_action_needed')}
              </span>
            </div>
            <div className="admin__kpi-label-lux">{t('ov_commissioned_orders')}</div>
            <div className="admin__kpi-value-lux">{stats.orders}</div>
            <div className="admin__kpi-subcaption">
              <span>
                {stats.delivered} {t('ov_delivered')} ({stats.deliveryRate}%)
              </span>
              <span style={{ color: 'var(--admin-info)', fontWeight: 600 }}>
                {stats.cancelled} {t('ov_cancelled')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" md="6">
          <div className="admin__kpi-card-lux">
            <div className="admin__kpi-header">
              <div className="admin__kpi-icon-wrap green">
                <i className="ri-store-2-line"></i>
              </div>
              <span
                className="admin__kpi-trend-pill"
                style={{
                  color: 'var(--admin-success)',
                  background: 'var(--admin-success-bg)',
                  borderColor: 'rgba(4, 120, 87, 0.2)',
                }}
              >
                <i className="ri-checkbox-circle-line"></i> {t('ov_synchronized')}
              </span>
            </div>
            <div className="admin__kpi-label-lux">{t('ov_pieces_in_catalog')}</div>
            <div className="admin__kpi-value-lux">{stats.products}</div>
            <div className="admin__kpi-subcaption">
              <span>{inStockCount} {t('ov_in_stock')}</span>
              <span style={{ color: 'var(--admin-warning)', fontWeight: 600 }}>
                {lowStockProducts.length} {t('ov_low_out')}
              </span>
            </div>
          </div>
        </Col>

        <Col lg="3" md="6">
          <div className="admin__kpi-card-lux">
            <div className="admin__kpi-header">
              <div className="admin__kpi-icon-wrap purple">
                <i className="ri-vip-crown-line"></i>
              </div>
              <span
                className="admin__kpi-trend-pill"
                style={{
                  color: 'var(--admin-purple)',
                  background: 'var(--admin-purple-bg)',
                  borderColor: 'rgba(109, 40, 217, 0.2)',
                }}
              >
                {t('ov_atelier_club')}
              </span>
            </div>
            <div className="admin__kpi-label-lux">{t('ov_vip_patrons')}</div>
            <div className="admin__kpi-value-lux">{stats.clients}</div>
            <div className="admin__kpi-subcaption">
              <span>{t('ov_registered_accounts')}</span>
              <span style={{ color: 'var(--admin-purple)', fontWeight: 600 }}>
                {t('ov_firestore_synced')}
              </span>
            </div>
          </div>
        </Col>
      </Row>

      {/* Order Fulfillment Pipeline Distribution */}
      <div className="admin__chart-panel mb-4 py-3 px-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <div className="d-flex align-items-center gap-2">
            <i className="ri-flow-chart" style={{ color: 'var(--admin-gold-dark)' }}></i>
            <strong style={{ color: 'var(--admin-navy)', fontSize: '0.92rem' }}>
              {t('ov_pipeline_dist')}
            </strong>
          </div>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            {pipelineSegments.map((seg) => (
              <span key={seg.key} className="d-inline-flex align-items-center gap-1 small">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: seg.color,
                    display: 'inline-block',
                  }}
                ></span>
                <span className="text-muted">{seg.label}:</span>
                <strong style={{ color: 'var(--admin-navy)' }}>{seg.count}</strong>
              </span>
            ))}
          </div>
        </div>
        <div className="admin__stacked-bar">
          {stats.orders === 0 ? (
            <div style={{ width: '100%', background: 'var(--admin-border)' }}></div>
          ) : (
            pipelineSegments.map((seg) => {
              const pct = (seg.count / stats.orders) * 100;
              if (pct <= 0) return null;
              return (
                <div
                  key={seg.key}
                  className="admin__stacked-seg"
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                  title={`${seg.label}: ${seg.count} (${Math.round(pct)}%)`}
                ></div>
              );
            })
          )}
        </div>
      </div>

      {/* Revenue Chart & Category Breakdown */}
      <Row className="g-4 mb-4">
        <Col lg="8">
          <div className="admin__chart-panel h-100">
            <div className="admin__chart-header">
              <div>
                <h3 className="admin__chart-title">
                  <i className="ri-line-chart-line" style={{ color: 'var(--admin-gold)' }}></i>
                  {t('ov_rev_velocity')}
                </h3>
                <div className="admin__chart-subtitle">
                  {t('ov_period_vol')}: <strong style={{ color: 'var(--admin-navy)' }}>${periodTotal.toLocaleString()}</strong>
                  {maxPointVal > 0 && (
                    <span> &bull; {t('ov_peak_bucket')}: ${maxPointVal.toLocaleString()}</span>
                  )}
                </div>
              </div>

              <div className="admin__chart-timeframe-btns">
                {[
                  { id: '7d', label: t('ov_7d') },
                  { id: '30d', label: t('ov_30d') },
                  { id: '1y', label: t('ov_1y') },
                ].map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    className={`admin__timeframe-btn ${chartTimeframe === tf.id ? 'active' : ''}`}
                    onClick={() => setChartTimeframe(tf.id)}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {!chartData.hasData ? (
              <div className="text-center py-5 text-muted">
                <i
                  className="ri-line-chart-line fs-2 d-block mb-2"
                  style={{ color: 'var(--admin-gold)' }}
                ></i>
                {t('ov_no_chart_data')}
              </div>
            ) : (
              <div className="admin__chart-wrapper">
                <svg className="admin__chart-svg" viewBox="0 0 700 200">
                  <defs>
                    <linearGradient id="adminGoldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#c59b27" stopOpacity="0.35" />
                      <stop offset="75%" stopColor="#c59b27" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#c59b27" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Y-axis labels */}
                  <text x="6" y="34" fill="#64748b" fontSize="10" fontWeight="600">
                    ${maxPointVal.toLocaleString()}
                  </text>
                  <text x="6" y="84" fill="#64748b" fontSize="10" fontWeight="600">
                    ${Math.round(maxPointVal / 2).toLocaleString()}
                  </text>
                  <text x="6" y="134" fill="#64748b" fontSize="10" fontWeight="600">
                    $0
                  </text>

                  <line x1="45" y1="30" x2="670" y2="30" className="admin__chart-grid-line" />
                  <line x1="45" y1="80" x2="670" y2="80" className="admin__chart-grid-line" />
                  <line x1="45" y1="130" x2="670" y2="130" className="admin__chart-grid-line" />

                  <path d={chartData.areaPath} fill="url(#adminGoldGrad)" />
                  <path d={chartData.linePath} className="admin__chart-line" />

                  {chartData.points.map((pt, idx) => (
                    <circle key={idx} cx={pt.x} cy={pt.y} className="admin__chart-point">
                      <title>{`${tr('Volume', 'الحجم')}: $${pt.val.toLocaleString()}`}</title>
                    </circle>
                  ))}
                </svg>

                <div className="admin__chart-labels">
                  {chartData.labels.map((lbl, idx) => (
                    <span key={idx}>{lbl}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Col>

        <Col lg="4">
          <div className="admin__chart-panel h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="admin__chart-header mb-3 pb-2">
                <h3 className="admin__chart-title" style={{ fontSize: '1.1rem' }}>
                  <i className="ri-pie-chart-line" style={{ color: 'var(--admin-info)' }}></i>
                  {t('ov_cat_perf')}
                </h3>
              </div>

              {categoryStats.every((c) => c.revenue === 0) ? (
                <div className="text-center py-4 text-muted small">
                  {t('ov_no_cat_data')}
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {categoryStats.map((cat) => (
                    <div key={cat.key}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold" style={{ color: 'var(--admin-navy)' }}>
                          {cat.name}
                        </span>
                        <span style={{ color: 'var(--admin-gold-dark)', fontWeight: '700' }}>
                          {cat.percent}% &bull; ${cat.revenue.toLocaleString()}
                        </span>
                      </div>
                      <div className="admin__category-bar-track">
                        <div
                          className="admin__category-bar-fill"
                          style={{ width: `${cat.percent}%`, background: cat.color }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              className="p-3 rounded mt-3"
              style={{
                background: 'var(--admin-surface-soft)',
                border: '1px solid var(--admin-border)',
              }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <span className="small text-muted">{t('ov_monthly_target')}</span>
                <strong className="small" style={{ color: 'var(--admin-navy)' }}>
                  ${stats.currentMonthRevenue.toLocaleString()} / ${stats.monthlyGoal.toLocaleString()}
                </strong>
              </div>
              <div className="admin__category-bar-track mt-2">
                <div
                  className="admin__category-bar-fill"
                  style={{
                    width: `${stats.monthlyProgress}%`,
                    background: 'linear-gradient(90deg, var(--admin-navy), var(--admin-gold))',
                  }}
                ></div>
              </div>
              <div
                className="text-end small mt-1"
                style={{ color: 'var(--admin-success)', fontSize: '0.75rem', fontWeight: 'bold' }}
              >
                {stats.monthlyProgress}% {t('ov_achieved_month')}
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Bottom Split: Recent Orders Feed + Inventory Restock Watchlist */}
      <Row className="g-4">
        <Col lg="7">
          <div className="admin__chart-panel h-100">
            <div className="admin__chart-header">
              <h3 className="admin__chart-title">
                <i className="ri-history-line" style={{ color: 'var(--admin-gold)' }}></i>
                {t('ov_recent_feed')}
              </h3>
              <button
                type="button"
                className="admin__btn-invoice"
                onClick={() => setActiveTab('orders')}
              >
                {t('ov_all_orders')} ({stats.orders}) {nextArrow}
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-5 text-muted">{t('ov_no_orders')}</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="d-flex align-items-center justify-content-between p-3 rounded flex-wrap gap-2"
                    style={{
                      background: 'var(--admin-surface-soft)',
                      border: '1px solid var(--admin-border)',
                    }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div className="admin__client-avatar">
                        {(ord.customerName || 'P').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--admin-navy)' }} className="d-block">
                          {ord.customerName}
                        </strong>
                        <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.8rem' }}>
                          #{ord.orderNumber} &bull; {getRelativeTime(ord.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <div className="text-end">
                        <span className="fw-bold d-block" style={{ color: 'var(--admin-navy)' }}>
                          ${ord.totalAmount}
                        </span>
                        <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.76rem' }}>
                          {ord.items?.length || 0} {t('ov_pcs')}
                        </span>
                      </div>

                      <span className={`admin__status-badge ${(ord.status || 'pending').toLowerCase()}`}>
                        {t(`st_${(ord.status || 'pending').toLowerCase()}`)}
                      </span>

                      <button
                        type="button"
                        className="admin__btn-invoice"
                        onClick={() => setSelectedInvoiceOrder(ord)}
                        title={t('ord_invoice')}
                        aria-label={t('ord_invoice')}
                      >
                        <i className="ri-file-text-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Col>

        <Col lg="5">
          <div className="admin__chart-panel h-100">
            <div className="admin__chart-header">
              <h3 className="admin__chart-title">
                <i className="ri-alert-line" style={{ color: 'var(--admin-warning)' }}></i>
                {t('ov_inv_watchlist')}
              </h3>
              <button
                type="button"
                className="admin__btn-invoice"
                onClick={() => setActiveTab('products')}
              >
                {t('ov_catalog_link')} {nextArrow}
              </button>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i
                  className="ri-checkbox-circle-line fs-2 d-block mb-2"
                  style={{ color: 'var(--admin-success)' }}
                ></i>
                {t('ov_all_stocked')}
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {lowStockProducts.slice(0, 5).map((piece) => {
                  const qty = piece.stockQuantity ?? piece.stock ?? 0;
                  const isOut = qty === 0 || piece.inStock === false;
                  return (
                    <div
                      key={piece.id}
                      className="d-flex align-items-center justify-content-between p-2 rounded"
                      style={{
                        background: 'var(--admin-surface-soft)',
                        border: '1px solid var(--admin-border)',
                      }}
                    >
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <img
                          src={getProductImg(piece)}
                          onError={(e) => handleImgError(e, piece)}
                          alt={localize(piece, 'productName')}
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 8,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                        <div className="min-w-0">
                          <div
                            className="fw-bold small text-truncate"
                            style={{ color: 'var(--admin-navy)', maxWidth: 180 }}
                          >
                            {localize(piece, 'productName')}
                          </div>
                          <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                            ${piece.price} &bull; {categoryLabel(piece.category)}
                          </span>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <span
                          className={`admin__status-badge ${isOut ? 'cancelled' : 'pending'}`}
                        >
                          {isOut ? t('ov_out_zero') : `${t('ov_low_qty')} (${qty})`}
                        </span>
                        <button
                          type="button"
                          className="admin__btn-details"
                          onClick={() => openEditProductModal(piece)}
                          title={tr('Restock / Edit', 'إعادة التخزين / تعديل')}
                        >
                          <i className="ri-edit-line"></i>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default OverviewTab;
