import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OrderTracker from '../Ui/OrderTracker';
import { getProductImg, handleImgError } from '../../utils/imageHelper';
import useLanguage from '../../custom-hooks/useLanguage';

const OrdersTab = ({
  stats,
  loading,
  refreshing,
  filteredOrders,
  orderStatusFilter,
  setOrderStatusFilter,
  orderSearch,
  setOrderSearch,
  orderDateRange,
  setOrderDateRange,
  orderSortBy,
  setOrderSortBy,
  selectedOrderIds,
  setSelectedOrderIds,
  expandedOrderId,
  setExpandedOrderId,
  handleExportCSV,
  loadDashboardData,
  handleBulkStatusChange,
  handleSelectAllOrders,
  toggleSelectOrder,
  handleStatusSelectChange,
  handleDeleteOrder,
  setSelectedInvoiceOrder,
  setCourierDispatchOrder,
  setCourierName,
  setTrackingNumber,
  formatDate,
  getRelativeTime,
}) => {
  const { t, tr, localize } = useLanguage();
  const paymentLabel = (method) => {
    if (!method || method === 'Cash on Delivery' || method === 'COD') return t('pay_cod');
    if (method === 'InstaPay / Mobile Wallet') return t('pay_instapay');
    if (method === 'PayPal / Online Card') return t('pay_paypal');
    return method;
  };
  const courierLabel = (name) =>
    !name || name === 'Atelier White-Glove' || name === 'Atelier White-Glove Fleet'
      ? tr(name || 'Atelier White-Glove Fleet', 'أسطول الأتيليه للتوصيل الفاخر')
      : name;
  const allSelected =
    filteredOrders.length > 0 && selectedOrderIds.length === filteredOrders.length;

  return (
    <div>
      {/* Order Status Pipeline Filter Ribbon */}
      <div className="admin__pipeline-ribbon">
        <div
          className={`admin__pipeline-chip ${orderStatusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setOrderStatusFilter('all')}
        >
          <div>
            <div className="admin__pipeline-chip-title">{t('ord_all_orders')}</div>
            <div className="admin__pipeline-chip-count">{stats.orders}</div>
          </div>
          <i className="ri-stack-line fs-4 text-muted"></i>
        </div>

        <div
          className={`admin__pipeline-chip ${orderStatusFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setOrderStatusFilter('pending')}
          style={{ borderColor: stats.pending > 0 ? 'rgba(180, 83, 9, 0.35)' : undefined }}
        >
          <div>
            <div className="admin__pipeline-chip-title" style={{ color: 'var(--admin-warning)' }}>
              {t('st_pending')}
            </div>
            <div className="admin__pipeline-chip-count" style={{ color: 'var(--admin-warning)' }}>
              {stats.pending}
            </div>
          </div>
          <i className="ri-hourglass-2-line fs-4" style={{ color: 'var(--admin-warning)' }}></i>
        </div>

        <div
          className={`admin__pipeline-chip ${orderStatusFilter === 'processing' ? 'active' : ''}`}
          onClick={() => setOrderStatusFilter('processing')}
        >
          <div>
            <div className="admin__pipeline-chip-title" style={{ color: 'var(--admin-info)' }}>
              {t('st_processing')}
            </div>
            <div className="admin__pipeline-chip-count" style={{ color: 'var(--admin-info)' }}>
              {stats.processing}
            </div>
          </div>
          <i className="ri-tools-line fs-4" style={{ color: 'var(--admin-info)' }}></i>
        </div>

        <div
          className={`admin__pipeline-chip ${orderStatusFilter === 'shipped' ? 'active' : ''}`}
          onClick={() => setOrderStatusFilter('shipped')}
        >
          <div>
            <div className="admin__pipeline-chip-title" style={{ color: 'var(--admin-purple)' }}>
              {t('st_shipped')}
            </div>
            <div className="admin__pipeline-chip-count" style={{ color: 'var(--admin-purple)' }}>
              {stats.shipped}
            </div>
          </div>
          <i className="ri-truck-line fs-4" style={{ color: 'var(--admin-purple)' }}></i>
        </div>

        <div
          className={`admin__pipeline-chip ${orderStatusFilter === 'delivered' ? 'active' : ''}`}
          onClick={() => setOrderStatusFilter('delivered')}
        >
          <div>
            <div className="admin__pipeline-chip-title" style={{ color: 'var(--admin-success)' }}>
              {t('st_delivered')}
            </div>
            <div className="admin__pipeline-chip-count" style={{ color: 'var(--admin-success)' }}>
              {stats.delivered}
            </div>
          </div>
          <i className="ri-checkbox-circle-line fs-4" style={{ color: 'var(--admin-success)' }}></i>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="admin__chart-panel p-3 mb-4">
        <div className="admin__orders-toolbar">
          <div className="admin__search-box admin__orders-search">
            <i className="ri-search-line"></i>
            <input
              type="text"
              className="admin__search-input"
              placeholder={t('ord_search_ph')}
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
            {orderSearch && (
              <button
                type="button"
                className="btn btn-link text-muted p-0"
                onClick={() => setOrderSearch('')}
                aria-label={tr('Clear search', 'مسح البحث')}
              >
                <i className="ri-close-circle-line"></i>
              </button>
            )}
          </div>

          <div className="admin__filter-group">
            {[
              { id: 'all', label: t('ord_all_dates') },
              { id: 'today', label: t('ord_today') },
              { id: '7d', label: t('ord_last_7d') },
              { id: 'month', label: t('ord_this_month') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin__filter-pill ${orderDateRange === item.id ? 'active' : ''}`}
                onClick={() => setOrderDateRange(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <select
              className="admin__sort-select"
              value={orderSortBy}
              onChange={(e) => setOrderSortBy(e.target.value)}
              aria-label={tr('Sort orders', 'ترتيب الطلبات')}
            >
              <option value="newest">{t('ord_newest')}</option>
              <option value="oldest">{t('ord_oldest')}</option>
              <option value="amount-high">{t('ord_highest')}</option>
              <option value="amount-low">{t('ord_lowest')}</option>
            </select>

            <button
              type="button"
              className="admin__btn-invoice"
              onClick={() => handleExportCSV(false)}
              title={tr('Download Orders as CSV', 'تنزيل الطلبات كملف CSV')}
            >
              <i className="ri-download-2-line"></i> {t('ord_export_csv')}
            </button>

            <button
              type="button"
              className="admin__refresh-btn"
              onClick={loadDashboardData}
              title={tr('Refresh Orders', 'تحديث الطلبات')}
            >
              <i className={`ri-refresh-line ${refreshing ? 'ri-spin' : ''}`}></i>
            </button>
          </div>
        </div>

        {/* Select All + Count Bar */}
        {filteredOrders.length > 0 && (
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3 pt-2 border-top border-secondary">
            <label className="d-inline-flex align-items-center gap-2 small mb-0" style={{ cursor: 'pointer', color: 'var(--admin-ink-secondary)', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={handleSelectAllOrders}
                style={{ cursor: 'pointer', accentColor: 'var(--admin-gold)' }}
              />
              <span>
                {t('ord_select_all')} ({filteredOrders.length}{' '}
                {filteredOrders.length === 1 ? t('ord_order_word') : t('ord_orders_word')})
              </span>
            </label>

            {selectedOrderIds.length > 0 && (
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="badge bg-warning text-dark fw-bold">
                  {selectedOrderIds.length} {t('ord_selected')}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary py-1 px-2"
                  onClick={() => handleBulkStatusChange('Processing')}
                >
                  {t('st_processing')}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary py-1 px-2"
                  onClick={() => handleBulkStatusChange('Shipped')}
                >
                  {t('st_shipped')}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success py-1 px-2"
                  onClick={() => handleBulkStatusChange('Delivered')}
                >
                  {t('st_delivered')}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark py-1 px-2"
                  onClick={() => handleExportCSV(true)}
                >
                  {t('ord_export_selected')}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-muted py-1 px-1"
                  onClick={() => setSelectedOrderIds([])}
                >
                  {t('ord_clear')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status"></div>
          <p className="mt-3 text-muted">{t('ord_syncing')}</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="admin__chart-panel text-center py-5">
          <i className="ri-inbox-line fs-1 text-muted mb-2 d-block"></i>
          <h4 style={{ color: 'var(--admin-navy)' }}>{t('ord_none_found')}</h4>
          <p className="text-muted">{t('ord_none_desc')}</p>
          <button
            type="button"
            className="admin__btn-invoice mt-2"
            onClick={() => {
              setOrderStatusFilter('all');
              setOrderDateRange('all');
              setOrderSearch('');
            }}
          >
            {t('ord_reset_filter')}
          </button>
        </div>
      ) : (
        <div className="admin__orders-stream-wrapper">
          {filteredOrders.map((ord) => {
            const isExpanded = expandedOrderId === ord.id;
            const isSelected = selectedOrderIds.includes(ord.id);
            const statusKey = (ord.status || 'pending').toLowerCase();

            return (
              <div
                key={ord.id}
                className="admin__order-card-lux"
                style={{
                  borderColor: isSelected ? 'var(--admin-gold)' : undefined,
                  background: isSelected ? 'rgba(197, 155, 39, 0.04)' : undefined,
                }}
              >
                {/* Card Header Row: Order #, Date, Total, Status, Actions */}
                <div className="admin__order-card-top">
                  <div className="d-flex align-items-center gap-3 flex-wrap">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOrder(ord.id)}
                      style={{ cursor: 'pointer', accentColor: 'var(--admin-gold)', width: 16, height: 16 }}
                      aria-label={tr(`Select order ${ord.orderNumber}`, `تحديد الطلب ${ord.orderNumber}`)}
                    />
                    <span className="admin__order-num-pill mb-0">#{ord.orderNumber || ord.id.slice(0, 8)}</span>
                    <span className="small fw-semibold" style={{ color: 'var(--admin-navy)' }}>
                      {formatDate(ord.createdAt)}
                    </span>
                    <span className="small text-muted">&bull; {getRelativeTime(ord.createdAt)}</span>
                  </div>

                  <div className="admin__order-top-actions">
                    <span className="admin__price-bold">${Number(ord.totalAmount || 0).toLocaleString()}</span>

                    <select
                      className={`admin__status-dropdown-lux ${statusKey}`}
                      value={statusKey}
                      onChange={(e) => {
                        const val = e.target.value;
                        const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                        handleStatusSelectChange(ord.id, capitalized);
                      }}
                      aria-label={tr('Change order status', 'تغيير حالة الطلب')}
                    >
                      <option value="pending">🟡 {t('st_pending')}</option>
                      <option value="processing">🔵 {t('st_processing')}</option>
                      <option value="shipped">🟣 {t('st_shipped')}</option>
                      <option value="delivered">🟢 {t('st_delivered')}</option>
                      <option value="cancelled">🔴 {t('st_cancelled')}</option>
                    </select>

                    <button
                      type="button"
                      className="admin__btn-invoice"
                      onClick={() => setSelectedInvoiceOrder(ord)}
                      title={tr('Print / Save Official Invoice', 'طباعة / حفظ الفاتورة الرسمية')}
                    >
                      <i className="ri-printer-line"></i>
                      <span className="d-none d-sm-inline">{t('ord_invoice')}</span>
                    </button>

                    <button
                      type="button"
                      className="admin__btn-details"
                      onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                      title={tr('Toggle Itemized Breakdown', 'عرض / إخفاء تفاصيل القطع')}
                    >
                      <i className={`ri-arrow-${isExpanded ? 'up' : 'down'}-s-line`}></i>
                    </button>

                    <button
                      type="button"
                      className="admin__btn-delete-order"
                      onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)}
                      title={tr('Archive Record', 'حذف السجل')}
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  </div>
                </div>

                {/* Card Body Grid: 3 Responsive Columns (Client | Destination & Logistics | Pieces) */}
                <div className="admin__order-card-grid">
                  {/* 1. Customer */}
                  <div className="admin__order-cell">
                    <span className="admin__order-cell-label">{t('ord_client')}</span>
                    <div className="admin__client-flex">
                      <div className="admin__client-avatar">
                        {(ord.customerName || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="admin__client-name text-truncate">{ord.customerName || tr('Patron', 'عميل')}</div>
                        <div className="admin__client-contact text-truncate">
                          <i className="ri-mail-line"></i>
                          <span className="text-truncate">{ord.userEmail || '—'}</span>
                        </div>
                        {ord.phoneNumber && (
                          <div className="admin__client-contact">
                            <i className="ri-phone-line"></i>
                            <a href={`tel:${ord.phoneNumber}`} className="admin__client-phone">
                              {ord.phoneNumber}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 2. Delivery & Payment */}
                  <div className="admin__order-cell">
                    <span className="admin__order-cell-label">{t('ord_dest_logistics')}</span>
                    <div className="d-flex align-items-center gap-1 small fw-bold" style={{ color: 'var(--admin-navy)' }}>
                      <i className="ri-map-pin-line" style={{ color: 'var(--admin-gold-dark)' }}></i>
                      <span>
                        {ord.shippingAddress?.city || '—'}{tr(', ', '، ')}{ord.shippingAddress?.country || tr('Egypt', 'مصر')}
                      </span>
                    </div>
                    <div className="small text-muted text-truncate">
                      {ord.shippingAddress?.address || tr('No street address', 'لا يوجد عنوان تفصيلي')}
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-wrap mt-1">
                      <span className="admin__payment-badge">
                        {paymentLabel(ord.paymentMethod)}
                      </span>
                      {ord.courier && (
                        <span
                          className="badge"
                          style={{
                            background: 'var(--admin-purple-bg)',
                            color: 'var(--admin-purple)',
                            border: '1px solid rgba(109, 40, 217, 0.25)',
                            fontSize: '0.7rem',
                          }}
                        >
                          <i className="ri-truck-line me-1"></i>
                          {courierLabel(ord.courier)} {ord.trackingNumber ? `#${ord.trackingNumber}` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3. Items Summary */}
                  <div className="admin__order-cell">
                    <span className="admin__order-cell-label">
                      {t('ord_pieces')} ({ord.items?.length || 0})
                    </span>
                    <div className="d-flex align-items-center gap-3">
                      <div className="admin__thumbs-overlap">
                        {ord.items?.slice(0, 3).map((it, idx) => (
                          <img
                            key={idx}
                            src={getProductImg(it)}
                            onError={(e) => handleImgError(e, it)}
                            alt={localize(it, 'productName')}
                            className="admin__thumb-stack-item"
                            title={`${localize(it, 'productName')} (${it.quantity}x)`}
                          />
                        ))}
                        {ord.items?.length > 3 && (
                          <div className="admin__thumb-more-badge">+{ord.items.length - 3}</div>
                        )}
                      </div>
                      <div className="min-w-0 small">
                        <div className="fw-semibold text-truncate" style={{ color: 'var(--admin-navy)' }}>
                          {localize(ord.items?.[0], 'productName') || tr('Atelier Piece', 'قطعة من الأتيليه')}
                        </div>
                        {ord.items?.length > 1 && (
                          <span className="text-muted">+{ord.items.length - 1} {t('ord_more_items')}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      className="admin__order-expanded-box"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div style={{ gridColumn: '1 / -1', width: '100%' }}>
                        <OrderTracker
                          status={ord.status}
                          trackingInfo={{
                            courierName: ord.courier,
                            trackingNumber: ord.trackingNumber,
                          }}
                          createdAt={ord.createdAt}
                        />
                      </div>

                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                          <h6 className="small text-uppercase fw-bold mb-0" style={{ color: 'var(--admin-gold-dark)' }}>
                            <i className="ri-box-3-line me-1"></i> {t('ord_commissioned_pieces')} ({ord.items?.length || 0})
                          </h6>
                          {ord.couponCode && (
                            <span
                              className="badge"
                              style={{
                                background: 'var(--admin-gold-soft)',
                                color: 'var(--admin-gold-dark)',
                                border: '1px solid rgba(197, 155, 39, 0.4)',
                              }}
                            >
                              <i className="ri-coupon-3-line me-1"></i> {tr('Voucher', 'كوبون')}: {ord.couponCode} (-${ord.discountAmount || 0})
                            </span>
                          )}
                        </div>
                        {ord.items?.map((it, idx) => (
                          <div key={idx} className="admin__expanded-item-row">
                            <img
                              src={getProductImg(it)}
                              onError={(e) => handleImgError(e, it)}
                              alt={localize(it, 'productName')}
                              className="admin__expanded-item-thumb"
                            />
                            <div className="flex-grow-1 min-w-0">
                              <strong className="d-block text-truncate" style={{ color: 'var(--admin-navy)' }}>
                                {localize(it, 'productName')}
                              </strong>
                              <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.82rem' }}>
                                {t('ord_unit_price')}: ${it.price} &bull; {t('ord_qty')}: {it.quantity}
                              </span>
                            </div>
                            <strong style={{ color: 'var(--admin-gold-dark)' }}>
                              ${it.totalPrice || it.price * it.quantity}
                            </strong>
                          </div>
                        ))}
                      </div>

                      <div>
                        <h6 className="small text-uppercase fw-bold mb-3" style={{ color: 'var(--admin-gold-dark)' }}>
                          <i className="ri-map-pin-user-line me-1"></i> {t('ord_logistics_title')}
                        </h6>
                        <div
                          className="p-3 rounded"
                          style={{
                            background: 'var(--admin-surface-soft)',
                            border: '1px solid var(--admin-border)',
                          }}
                        >
                          <div className="mb-2">
                            <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }} className="d-block">
                              {t('ord_recipient')}:
                            </span>
                            <strong style={{ color: 'var(--admin-navy)' }}>{ord.customerName}</strong>
                          </div>
                          <div className="mb-2">
                            <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }} className="d-block">
                              {t('ord_delivery_addr')}:
                            </span>
                            <span style={{ color: 'var(--admin-ink-secondary)' }}>
                              {ord.shippingAddress?.address}, {ord.shippingAddress?.city},{' '}
                              {ord.shippingAddress?.postalCode}
                            </span>
                          </div>
                          <div className="mb-2">
                            <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }} className="d-block">
                              {t('ord_courier_partner')}:
                            </span>
                            <span style={{ color: 'var(--admin-ink-secondary)' }}>
                              {courierLabel(ord.courier)}
                            </span>
                          </div>
                          {ord.trackingNumber && (
                            <div className="mb-2">
                              <span style={{ color: 'var(--admin-ink-muted)', fontSize: '0.78rem' }} className="d-block">
                                {t('ord_tracking_ref')}:
                              </span>
                              <span className="fw-bold font-monospace" style={{ color: 'var(--admin-gold-dark)' }}>
                                {ord.trackingNumber}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning mt-2 w-100"
                            onClick={() => {
                              setCourierDispatchOrder(ord);
                              setCourierName(ord.courier || 'Atelier White-Glove');
                              setTrackingNumber(ord.trackingNumber || '');
                            }}
                          >
                            <i className="ri-truck-line me-1"></i> {t('ord_edit_courier')}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersTab;
