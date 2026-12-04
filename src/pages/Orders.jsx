import React, { useState, useEffect, useMemo } from 'react';
import CommonSection from '../components/Ui/CommonSection';
import Helmet from '../components/Helmet/Helmet';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuth from '../custom-hooks/useAuth';
import { getUserOrders, cancelUserOrder } from '../services/orderService';
import InvoiceModal from '../components/Ui/InvoiceModal';
import OrderTracker from '../components/Ui/OrderTracker';
import { getProductImg, handleImgError } from '../utils/imageHelper';
import '../styles/orders.css';
import useLanguage from '../custom-hooks/useLanguage';
import useOrderLabels from '../custom-hooks/useOrderLabels';

const Orders = () => {
  const { currentUser } = useAuth();
  const { lang, tr, localize } = useLanguage();
  const isAr = lang === 'ar';
  const { statusLabel, paymentLabel } = useOrderLabels();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const data = await getUserOrders(currentUser.uid);
        if (isMounted) {
          setOrders(data);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching user orders:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const handleCancel = async (order) => {
    if (!window.confirm(tr(`Cancel order #${order.orderNumber}? This cannot be undone.`, `هل تريد إلغاء الطلب #${order.orderNumber}؟ لا يمكن التراجع عن هذا الإجراء.`))) return;
    try {
      await cancelUserOrder(order.id);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'Cancelled' } : o)));
      toast.success(tr('Order cancelled', 'تم إلغاء الطلب'));
    } catch {
      toast.error(tr('Could not cancel this order. It may already be processing.', 'تعذّر إلغاء هذا الطلب، فقد يكون قيد التجهيز بالفعل.'));
    }
  };

  // Statistics calculation
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => (o.status || '').toLowerCase() === 'pending').length;
    const delivered = orders.filter((o) => (o.status || '').toLowerCase() === 'delivered').length;
    return { total, pending, delivered };
  }, [orders]);

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => (o.status || '').toLowerCase() === filter.toLowerCase());
  }, [orders, filter]);

  const getStatusClass = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'delivered':
        return 'delivered';
      case 'shipped':
        return 'shipped';
      case 'processing':
        return 'processing';
      case 'pending':
      default:
        return 'pending';
    }
  };

  const getStatusIcon = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'delivered':
        return <i className="ri-checkbox-circle-fill"></i>;
      case 'shipped':
        return <i className="ri-truck-fill"></i>;
      case 'processing':
        return <i className="ri-time-fill"></i>;
      case 'pending':
      default:
        return <i className="ri-hourglass-2-fill"></i>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return tr('Recent', 'حديث');
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Helmet title={tr('My Orders', 'طلباتي')}>
      <CommonSection title={isAr ? "طلباتي" : "My Orders"} />
      <section className="orders__section">
        <Container>
          {/* Stats Overview */}
          <div className="orders__stats-grid">
            <div className="orders__stat-card">
              <div className="orders__stat-icon blue">
                <i className="ri-shopping-bag-3-line"></i>
              </div>
              <div className="orders__stat-info">
                <h3>{stats.total}</h3>
                <span>{isAr ? 'إجمالي الطلبات' : 'Total Orders Placed'}</span>
              </div>
            </div>

            <div className="orders__stat-card">
              <div className="orders__stat-icon amber">
                <i className="ri-time-line"></i>
              </div>
              <div className="orders__stat-info">
                <h3>{stats.pending}</h3>
                <span>{isAr ? 'قيد المراجعة' : 'Pending Approval'}</span>
              </div>
            </div>

            <div className="orders__stat-card">
              <div className="orders__stat-icon green">
                <i className="ri-check-double-line"></i>
              </div>
              <div className="orders__stat-info">
                <h3>{stats.delivered}</h3>
                <span>{isAr ? 'تم تسليمها' : 'Delivered Parcels'}</span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="orders__filter-bar">
            <button
              type="button"
              className={`orders__filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {isAr ? `كل الطلبات (${orders.length})` : `All Orders (${orders.length})`}
            </button>
            <button
              type="button"
              className={`orders__filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              {isAr ? `قيد الانتظار (${stats.pending})` : `Pending (${stats.pending})`}
            </button>
            <button
              type="button"
              className={`orders__filter-btn ${filter === 'processing' ? 'active' : ''}`}
              onClick={() => setFilter('processing')}
            >
              {isAr ? 'قيد التجهيز' : 'Processing'}
            </button>
            <button
              type="button"
              className={`orders__filter-btn ${filter === 'delivered' ? 'active' : ''}`}
              onClick={() => setFilter('delivered')}
            >
              {tr(`Delivered (${stats.delivered})`, `تم التسليم (${stats.delivered})`)}
            </button>
          </div>

          {/* Orders Content */}
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border text-primary mb-3"
                role="status"
                style={{ width: '3rem', height: '3rem', color: 'var(--primary-color)' }}
              >
                <span className="visually-hidden">{tr('Loading orders...', 'جارٍ تحميل الطلبات...')}</span>
              </div>
              <p className="text-muted fw-semibold">{tr('Fetching your order history...', 'جارٍ تحميل سجل طلباتك...')}</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="orders__empty-state">
              <div className="orders__empty-icon">
                <i className="ri-shopping-bag-3-line"></i>
              </div>
              <h3>
                {filter === 'all'
                  ? tr("You haven't placed any orders yet", 'لم تقم بأي طلبات بعد')
                  : tr(`No orders found with status "${filter}"`, `لا توجد طلبات بحالة "${statusLabel(filter)}"`)}
              </h3>
              <p>
                {tr('Browse our atelier collections of handcrafted luxury furniture and timeless designs.', 'تصفّح مجموعات الأتيليه من الأثاث الفاخر المصنوع يدوياً والتصاميم الخالدة.')}
              </p>
              <Link to="/shop" className="orders__browse-btn">
                <i className="ri-store-2-line"></i> {tr('Browse Atelier Catalog', 'تصفّح كتالوج الأتيليه')}
              </Link>
            </div>
          ) : (
            <Row>
              <Col lg="12">
                {filteredOrders.map((order) => (
                  <div key={order.id} className="order__card">
                    {/* Card Header */}
                    <div className="order__card-header">
                      <div className="order__card-meta">
                        <span className="order__number">#{order.orderNumber}</span>
                        <span className="order__date">
                          <i className="ri-calendar-line me-1"></i>
                          {formatDate(order.createdAt)}
                        </span>
                        <span className="text-muted small">
                          ({isAr
                            ? `${order.items?.length || 0} ${(order.items?.length || 0) === 1 ? 'منتج' : 'منتجات'}`
                            : `${order.items?.length || 0} product${(order.items?.length || 0) === 1 ? '' : 's'}`})
                        </span>
                      </div>

                      <div>
                        <span className={`order__status-badge ${getStatusClass(order.status)}`}>
                          {getStatusIcon(order.status)} {statusLabel(order.status)}
                        </span>
                      </div>
                    </div>

                    {/* Multi-Stage Visual Order Tracker */}
                    <OrderTracker
                      status={order.status}
                      trackingInfo={{
                        courierName: order.courier || order.courierName,
                        trackingNumber: order.trackingNumber,
                      }}
                      createdAt={order.createdAt}
                    />

                    {/* Card Body: Items List */}
                    <div className="order__card-body">
                      <div className="order__items-grid">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="order__item-row">
                            <img
                              src={getProductImg(item)}
                              onError={(e) => handleImgError(e, item)}
                              alt={localize(item, 'productName')}
                              className="order__item-thumb"
                            />
                            <div className="order__item-details">
                              <h6 className="order__item-name">{localize(item, 'productName')}</h6>
                              <div className="order__item-pricing">
                                {tr('Qty:', 'الكمية:')} {item.quantity} × ${item.price}
                              </div>
                            </div>
                            <div className="order__item-subtotal">
                              ${item.totalPrice || item.price * item.quantity}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer: Shipping info & total */}
                    <div className="order__card-footer">
                      <div className="order__shipping-snippet">
                        <i className="ri-map-pin-2-line"></i>
                        <strong>{tr('Shipping to: ', 'الشحن إلى: ')}</strong>
                        {order.customerName} ({order.phoneNumber}) — {order.shippingAddress?.address},{' '}
                        {order.shippingAddress?.city}, {order.shippingAddress?.country}
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          className="order__invoice-btn"
                          onClick={() => setSelectedInvoiceOrder(order)}
                          title={tr('Print Official Atelier Invoice', 'طباعة الفاتورة الرسمية للأتيليه')}
                        >
                          <i className="ri-printer-line me-1"></i> {tr('Print Invoice', 'طباعة الفاتورة')}
                        </button>

                        {(order.status || 'Pending') === 'Pending' && (
                          <button
                            type="button"
                            className="order__invoice-btn"
                            onClick={() => handleCancel(order)}
                          >
                            <i className="ri-close-circle-line me-1"></i> {tr('Cancel Order', 'إلغاء الطلب')}
                          </button>
                        )}

                        <span className="badge bg-light text-dark border px-3 py-2 small">
                          <i className="ri-money-dollar-circle-line text-success me-1"></i>
                          {paymentLabel(order.paymentMethod)}
                        </span>
                        <div className="order__total-amount">
                          {tr('Total:', 'الإجمالي:')} ${order.totalAmount}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </Col>
            </Row>
          )}
        </Container>
      </section>

      {/* Official Printable Atelier Invoice Modal */}
      <InvoiceModal
        order={selectedInvoiceOrder}
        isOpen={Boolean(selectedInvoiceOrder)}
        onClose={() => setSelectedInvoiceOrder(null)}
      />
    </Helmet>
  );
};

export default Orders;
