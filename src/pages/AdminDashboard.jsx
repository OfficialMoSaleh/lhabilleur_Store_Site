import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Helmet from '../components/Helmet/Helmet';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.config';
import useAuth from '../custom-hooks/useAuth';
import {
  getAllOrders,
  updateOrderStatus,
  bulkUpdateOrderStatus,
  deleteOrder,
  getUsersList,
  updateUserRole,
  getAllProducts,
  saveProduct,
  deleteProduct,
  getStoreSettings,
  updateStoreSettings,
  isBaseCatalogProduct,
} from '../services/adminService';
import { uploadProductImage, uploadDataUrl, deleteStorageImage, compressImageToDataUrl } from '../services/imageService';
import { getMessages, updateMessageStatus, deleteMessage } from '../services/messageService';
import { getAllReviews, deleteReview } from '../services/reviewService';
import useLanguage from '../custom-hooks/useLanguage';
import {
  getCoupons,
  createCoupon,
  toggleCouponStatus,
  deleteCoupon,
  seedStarterCoupons,
} from '../services/couponService';
import InvoiceModal from '../components/Ui/InvoiceModal';
import ConfirmModal from '../components/Ui/ConfirmModal';
import LiveClock from '../components/Admin/LiveClock';
import OverviewTab from '../components/Admin/OverviewTab';
import OrdersTab from '../components/Admin/OrdersTab';
import ProductsTab from '../components/Admin/ProductsTab';
import ClientsTab from '../components/Admin/ClientsTab';
import MessagesTab from '../components/Admin/MessagesTab';
import SettingsTab from '../components/Admin/SettingsTab';
import CouponsTab from '../components/Admin/CouponsTab';
import ReviewsTab from '../components/Admin/ReviewsTab';
import ProductFormModal from '../components/Admin/ProductFormModal';
import CourierDispatchModal from '../components/Admin/CourierDispatchModal';
import '../styles/admin.css';

const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const { lang, isAr, toggleLanguage, t, tr, categoryLabel } = useLanguage();
  const statusLabel = (s) => t(`st_${String(s || 'pending').toLowerCase()}`);
  const errCode = (err) => (err?.code ? ` (${err.code})` : '');
  const navigate = useNavigate();

  // Active Tab: 'overview' | 'orders' | 'products' | 'clients' | 'coupons' | 'messages' | 'settings'
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('lhabilleur_admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('lhabilleur_admin_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  // Master Data States
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    storeStatus: 'online',
    whiteGloveDelivery: 'active',
    freeShippingThreshold: 500,
    shippingFee: 0,
    announcementText: 'Complimentary White-Glove Delivery Across Egypt & Overseas Commissions',
    announcementTextAr: '',
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Orders Filter, Date Range & Sorting
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderDateRange, setOrderDateRange] = useState('all');
  const [orderSortBy, setOrderSortBy] = useState('newest');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);

  // Products Filter & Search
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Chart Timeframe
  const [chartTimeframe, setChartTimeframe] = useState('30d');

  // Modals & Drawers
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [courierDispatchOrder, setCourierDispatchOrder] = useState(null);
  const [courierName, setCourierName] = useState('Atelier White-Glove');
  const [trackingNumber, setTrackingNumber] = useState('');

  // Confirm Modal State
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    badge: 'Atelier Action',
    message: '',
    confirmText: 'Confirm',
    confirmVariant: 'primary',
    icon: 'ri-question-line',
    isLoading: false,
    onConfirm: null,
  });

  const openConfirm = (config) => {
    setConfirmState({
      isOpen: true,
      badge: tr('Atelier Action', 'إجراء الأتيليه'),
      confirmText: tr('Confirm', 'تأكيد'),
      confirmVariant: 'primary',
      icon: 'ri-question-line',
      isLoading: false,
      ...config,
    });
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false, isLoading: false, onConfirm: null }));
  };

  const runConfirmedAction = async () => {
    if (!confirmState.onConfirm) return;
    setConfirmState((prev) => ({ ...prev, isLoading: true }));
    try {
      await confirmState.onConfirm();
      closeConfirm();
    } catch {
      setConfirmState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // Product Form State
  const [productFormData, setProductFormData] = useState({
    productName: '',
    productNameAr: '',
    category: 'sofa',
    price: '',
    material: '',
    materialAr: '',
    shortDesc: '',
    shortDescAr: '',
    description: '',
    descriptionAr: '',
    imgUrl: '',
    stockQuantity: 15,
    inStock: true,
  });
  const [imageUploading, setImageUploading] = useState(false);
  const [pendingUploadUrl, setPendingUploadUrl] = useState('');
  const [migrating, setMigrating] = useState(false);

  // VIP Promo Vouchers, Reviews & Messages State
  const [coupons, setCoupons] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messageFilter, setMessageFilter] = useState('all');
  const [expandedMessageId, setExpandedMessageId] = useState(null);
  const [couponFormData, setCouponFormData] = useState({
    code: '',
    type: 'percentage',
    value: 15,
    minOrderAmount: 0,
    maxDiscount: 250,
    description: '',
  });

  // Real-time Sound Alert & Radar Chime
  const [soundEnabled, setSoundEnabled] = useState(true);
  const ordersRef = useRef(orders);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const playLuxuryChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch {
      // Audio autoplay policy
    }
  }, [soundEnabled]);

  // Fetch all Admin Data
  const loadDashboardData = useCallback(async () => {
    try {
      setRefreshing(true);
      const failed = [];
      const safe = (name, fallback) => (err) => {
        console.error(`Admin load failed: ${name}`, err);
        failed.push(name);
        return fallback;
      };
      const [ordersData, usersData, productsData, settingsData, couponsData, messagesData, reviewsData] =
        await Promise.all([
          getAllOrders().catch(safe('orders', [])),
          getUsersList().catch(safe('clients', [])),
          getAllProducts().catch(safe('products', [])),
          getStoreSettings().catch(safe('settings', null)),
          getCoupons().catch(safe('vouchers', [])),
          getMessages().catch(safe('messages', [])),
          getAllReviews().catch(safe('reviews', [])),
        ]);
      setOrders(ordersData);
      setUsers(usersData);
      setProducts(productsData);
      setCoupons(couponsData);
      setMessages(messagesData);
      setReviews(reviewsData);
      if (settingsData) setStoreSettings(settingsData);
      if (failed.length) {
        const failedLabels = failed.map((n) =>
          tr(n, { orders: 'الطلبات', clients: 'العملاء', products: 'المنتجات', settings: 'الإعدادات', vouchers: 'الكوبونات', messages: 'الرسائل', reviews: 'التقييمات' }[n])
        );
        toast.error(
          tr(
            `Could not load: ${failedLabels.join(', ')}. Check you are signed in as admin and the Firestore rules are deployed.`,
            `تعذّر تحميل: ${failedLabels.join('، ')}. تأكد من تسجيل الدخول كمدير ومن نشر قواعد Firestore.`
          ),
          { autoClose: 9000 }
        );
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error(tr('Could not refresh store data', 'تعذّر تحديث بيانات المتجر'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tr]);

  // Live Order Radar (12s polling without resetting interval on every state update)
  useEffect(() => {
    const radar = setInterval(async () => {
      try {
        const freshOrders = await getAllOrders();
        const prevOrders = ordersRef.current;
        if (freshOrders && freshOrders.length > prevOrders.length && prevOrders.length > 0) {
          playLuxuryChime();
          const newest = freshOrders[0];
          toast.success(
            tr(
              `✨ New Haute-Couture Commission Placed: #${newest.orderNumber || 'ORD'} ($${newest.totalAmount})`,
              `✨ طلب جديد وصل للتو: #${newest.orderNumber || 'ORD'} ($${newest.totalAmount})`
            ),
            { autoClose: 7000 }
          );
        }
        const sig = (list) => list.map((o) => `${o.id}:${o.status}:${o.trackingNumber || ''}`).join('|');
        if (freshOrders && sig(freshOrders) !== sig(prevOrders)) {
          setOrders(freshOrders);
        }
      } catch {
        // silent fallback
      }
    }, 12000);
    return () => clearInterval(radar);
  }, [playLuxuryChime, tr]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Master KPI Calculations (excluding cancelled orders from revenue)
  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => (o.status || '').toLowerCase() !== 'cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalOrdersCount = orders.length;
    const pendingOrdersCount = orders.filter((o) => (o.status || '').toLowerCase() === 'pending').length;
    const processingCount = orders.filter((o) => (o.status || '').toLowerCase() === 'processing').length;
    const shippedCount = orders.filter((o) => (o.status || '').toLowerCase() === 'shipped').length;
    const deliveredCount = orders.filter((o) => (o.status || '').toLowerCase() === 'delivered').length;
    const cancelledCount = orders.filter((o) => (o.status || '').toLowerCase() === 'cancelled').length;
    const avgOrderValue = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;
    const deliveryRate = totalOrdersCount > 0 ? Math.round((deliveredCount / totalOrdersCount) * 100) : 0;

    const now = new Date();
    const currentMonthOrders = activeOrders.filter((o) => {
      if (!o.createdAt) return false;
      const d = new Date(o.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const currentMonthRevenue = currentMonthOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const monthlyGoal = 35000;
    const monthlyProgress = Math.min(Math.round((currentMonthRevenue / monthlyGoal) * 100), 100);

    return {
      revenue: totalRevenue,
      orders: totalOrdersCount,
      pending: pendingOrdersCount,
      processing: processingCount,
      shipped: shippedCount,
      delivered: deliveredCount,
      cancelled: cancelledCount,
      avgOrderValue,
      deliveryRate,
      clients: users.length,
      products: products.length,
      currentMonthRevenue,
      monthlyGoal,
      monthlyProgress,
    };
  }, [orders, users, products]);

  // Dynamic Category Sales Breakdown from Real Non-Cancelled Orders
  const categoryStats = useMemo(() => {
    const categories = {
      sofa: { name: categoryLabel('sofa'), revenue: 0, itemsCount: 0, color: 'linear-gradient(90deg, #d4af37, #f59e0b)' },
      table: { name: categoryLabel('table'), revenue: 0, itemsCount: 0, color: 'linear-gradient(90deg, #0284c7, #38bdf8)' },
      chair: { name: categoryLabel('chair'), revenue: 0, itemsCount: 0, color: 'linear-gradient(90deg, #059669, #34d399)' },
      lighting: { name: categoryLabel('lighting'), revenue: 0, itemsCount: 0, color: 'linear-gradient(90deg, #9333ea, #c084fc)' },
      decor: { name: categoryLabel('decor'), revenue: 0, itemsCount: 0, color: 'linear-gradient(90deg, #ec4899, #f43f5e)' },
    };

    let totalCategorizedRevenue = 0;

    orders
      .filter((o) => (o.status || '').toLowerCase() !== 'cancelled')
      .forEach((ord) => {
        (ord.items || []).forEach((item) => {
          const cat = (item.category || 'sofa').toLowerCase();
          const itemTotal = Number(item.totalPrice || item.price * (item.quantity || 1) || 0);
          if (categories[cat]) {
            categories[cat].revenue += itemTotal;
            categories[cat].itemsCount += item.quantity || 1;
          } else {
            categories.sofa.revenue += itemTotal;
            categories.sofa.itemsCount += item.quantity || 1;
          }
          totalCategorizedRevenue += itemTotal;
        });
      });

    return Object.entries(categories).map(([key, c]) => ({
      key,
      name: c.name,
      revenue: c.revenue,
      percent: totalCategorizedRevenue > 0 ? Math.round((c.revenue / totalCategorizedRevenue) * 100) : 0,
      color: c.color,
    }));
  }, [orders, categoryLabel]);

  // Dynamic Revenue Velocity Chart Calculation based on Real Non-Cancelled Orders
  const chartData = useMemo(() => {
    const pointsCount = 6;
    const now = Date.now();
    const spanMs =
      chartTimeframe === '7d'
        ? 7 * 24 * 60 * 60 * 1000
        : chartTimeframe === '30d'
        ? 30 * 24 * 60 * 60 * 1000
        : 365 * 24 * 60 * 60 * 1000;

    const bucketSize = spanMs / pointsCount;
    const buckets = Array(pointsCount).fill(0);

    orders
      .filter((o) => (o.status || '').toLowerCase() !== 'cancelled')
      .forEach((o) => {
        if (!o.createdAt) return;
        const orderTime = new Date(o.createdAt).getTime();
        const diff = now - orderTime;
        if (diff >= 0 && diff < spanMs) {
          const bucketIndex = Math.min(
            pointsCount - 1 - Math.floor(diff / bucketSize),
            pointsCount - 1
          );
          if (bucketIndex >= 0) {
            buckets[bucketIndex] += Number(o.totalAmount || 0);
          }
        }
      });

    const hasData = buckets.some((v) => v > 0);
    const maxVal = Math.max(...buckets, 1);
    const minVal = Math.min(...buckets, 0);
    const height = 140;
    const baseY = 160;

    const points = buckets.map((val, idx) => {
      const x = 40 + idx * (620 / (pointsCount - 1));
      const normalizedRatio = maxVal > minVal ? (val - minVal) / (maxVal - minVal) : 0;
      const y = Math.round(baseY - normalizedRatio * height + 10);
      return { x, y, val };
    });

    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      const cpX = (current.x + next.x) / 2;
      linePath += ` Q ${cpX} ${current.y}, ${next.x} ${next.y}`;
    }

    const areaPath = `${linePath} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

    const labels =
      chartTimeframe === '7d'
        ? isAr
          ? ['ي-6', 'ي-5', 'ي-4', 'ي-3', 'ي-2', 'اليوم']
          : ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Today']
        : chartTimeframe === '30d'
        ? isAr
          ? ['أسبوع 1', 'أسبوع 2', 'أسبوع 3', 'أسبوع 4', 'أسبوع 5', 'الوتيرة الحالية']
          : ['WK 01', 'WK 02', 'WK 03', 'WK 04', 'WK 05', 'Live Pace']
        : isAr
        ? ['ر1', 'ر2', 'ر3', 'ر4', 'ر5', 'ذروة العام']
        : ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Peak Year'];

    return { hasData, points, linePath, areaPath, labels };
  }, [orders, chartTimeframe, isAr]);

  // Order Handlers
  const handleStatusSelectChange = async (orderId, newStatus) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (newStatus === 'Shipped') {
      setCourierDispatchOrder(targetOrder);
      setCourierName(targetOrder?.courier || 'Atelier White-Glove');
      setTrackingNumber(targetOrder?.trackingNumber || '');
      return;
    }

    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );
      toast.success(
        tr(
          `Order #${orderId.slice(0, 6)} updated to ${statusLabel(newStatus)}`,
          `تم تحديث الطلب #${orderId.slice(0, 6)} إلى ${statusLabel(newStatus)}`
        )
      );
    } catch (err) {
      toast.error(tr(`Failed to update order status${errCode(err)}`, `تعذّر تحديث حالة الطلب${errCode(err)}`));
    }
  };

  const handleCourierSubmit = async (e) => {
    e.preventDefault();
    if (!courierDispatchOrder) return;

    try {
      await updateOrderStatus(courierDispatchOrder.id, 'Shipped', {
        courier: courierName,
        trackingNumber: trackingNumber.trim(),
      });

      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === courierDispatchOrder.id
            ? { ...ord, status: 'Shipped', courier: courierName, trackingNumber: trackingNumber.trim() }
            : ord
        )
      );

      const ref = courierDispatchOrder.orderNumber || courierDispatchOrder.id.slice(0, 6);
      toast.success(
        tr(
          `Order #${ref} dispatched via ${courierName}!`,
          `تم شحن الطلب #${ref} عبر ${courierName === 'Atelier White-Glove' ? 'أسطول الأتيليه للتوصيل الفاخر' : courierName}!`
        )
      );
      setCourierDispatchOrder(null);
    } catch (err) {
      toast.error(tr(`Failed to save courier dispatch info${errCode(err)}`, `تعذّر حفظ بيانات الشحن${errCode(err)}`));
    }
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedOrderIds.length === 0) return;

    try {
      await bulkUpdateOrderStatus(selectedOrderIds, newStatus);
      setOrders((prev) =>
        prev.map((ord) =>
          selectedOrderIds.includes(ord.id) ? { ...ord, status: newStatus } : ord
        )
      );
      toast.success(
        tr(
          `Updated ${selectedOrderIds.length} orders to ${statusLabel(newStatus)}`,
          `تم تحديث ${selectedOrderIds.length} طلبات إلى ${statusLabel(newStatus)}`
        )
      );
      setSelectedOrderIds([]);
    } catch (err) {
      toast.error(tr(`Bulk update failed${errCode(err)}`, `فشل التحديث الجماعي${errCode(err)}`));
    }
  };

  const filteredOrders = useMemo(() => {
    const now = Date.now();

    return orders
      .filter((order) => {
        const matchesStatus =
          orderStatusFilter === 'all' ||
          (order.status || '').toLowerCase() === orderStatusFilter.toLowerCase();

        let matchesDate = true;
        if (orderDateRange !== 'all' && order.createdAt) {
          const orderTime = new Date(order.createdAt).getTime();
          const diffMs = now - orderTime;
          if (orderDateRange === 'today') matchesDate = diffMs <= 24 * 60 * 60 * 1000;
          else if (orderDateRange === '7d') matchesDate = diffMs <= 7 * 24 * 60 * 60 * 1000;
          else if (orderDateRange === 'month') matchesDate = diffMs <= 30 * 24 * 60 * 60 * 1000;
        }

        const q = orderSearch.trim().toLowerCase();
        const matchesSearch =
          !q ||
          (order.orderNumber || '').toLowerCase().includes(q) ||
          (order.customerName || '').toLowerCase().includes(q) ||
          (order.userEmail || '').toLowerCase().includes(q) ||
          (order.phoneNumber || '').includes(q) ||
          (order.shippingAddress?.city || '').toLowerCase().includes(q) ||
          (order.courier || '').toLowerCase().includes(q) ||
          (order.trackingNumber || '').toLowerCase().includes(q);

        return matchesStatus && matchesDate && matchesSearch;
      })
      .sort((a, b) => {
        if (orderSortBy === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        if (orderSortBy === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        if (orderSortBy === 'amount-high') return Number(b.totalAmount || 0) - Number(a.totalAmount || 0);
        if (orderSortBy === 'amount-low') return Number(a.totalAmount || 0) - Number(b.totalAmount || 0);
        return 0;
      });
  }, [orders, orderStatusFilter, orderDateRange, orderSearch, orderSortBy]);

  const toggleSelectOrder = (orderId) => {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const handleSelectAllOrders = () => {
    if (selectedOrderIds.length === filteredOrders.length) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(filteredOrders.map((o) => o.id));
    }
  };

  const handleDeleteOrder = (orderId, orderNumber) => {
    openConfirm({
      title: tr('Archive Commission Record', 'حذف سجل الطلب'),
      badge: tr('Order Deletion', 'حذف طلب'),
      message: tr(
        `Are you sure you want to permanently remove commission record #${orderNumber}?`,
        `هل أنت متأكد من حذف سجل الطلب #${orderNumber} نهائياً؟`
      ),
      confirmText: tr('Remove Order', 'حذف الطلب'),
      confirmVariant: 'danger',
      icon: 'ri-delete-bin-line',
      onConfirm: async () => {
        try {
          await deleteOrder(orderId);
          setOrders((prev) => prev.filter((ord) => ord.id !== orderId));
          setSelectedOrderIds((prev) => prev.filter((id) => id !== orderId));
          toast.info(tr(`Order #${orderNumber} removed from database`, `تم حذف الطلب #${orderNumber} من قاعدة البيانات`));
        } catch (err) {
          toast.error(tr(`Failed to delete order${errCode(err)}`, `تعذّر حذف الطلب${errCode(err)}`));
          throw err;
        }
      },
    });
  };

  const handleExportCSV = (exportSelected = false) => {
    const listToExport = exportSelected
      ? orders.filter((o) => selectedOrderIds.includes(o.id))
      : filteredOrders;

    if (listToExport.length === 0) {
      toast.info(tr('No orders available to export.', 'لا توجد طلبات للتصدير.'));
      return;
    }

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const headers = [
      tr('Order Number', 'رقم الطلب'),
      tr('Date', 'التاريخ'),
      tr('Customer Name', 'اسم العميل'),
      tr('Email', 'البريد الإلكتروني'),
      tr('Phone', 'الهاتف'),
      tr('City', 'المدينة'),
      tr('Address', 'العنوان'),
      tr('Total Amount (USD)', 'الإجمالي (دولار)'),
      tr('Status', 'الحالة'),
      tr('Courier', 'شركة الشحن'),
      tr('Tracking Number', 'رقم التتبع'),
      tr('Payment Method', 'طريقة الدفع'),
    ];

    const rows = listToExport.map((o) => [
      escapeCsv(o.orderNumber || o.id),
      escapeCsv(o.createdAt ? new Date(o.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US') : tr('N/A', 'غير متاح')),
      escapeCsv(o.customerName || ''),
      escapeCsv(o.userEmail || o.email || ''),
      escapeCsv(o.phoneNumber || ''),
      escapeCsv(o.shippingAddress?.city || ''),
      escapeCsv(o.shippingAddress?.address || ''),
      Number(o.totalAmount || 0),
      escapeCsv(statusLabel(o.status)),
      escapeCsv(o.courier || ''),
      escapeCsv(o.trackingNumber || ''),
      escapeCsv(o.paymentMethod || 'COD'),
    ]);

    const csvText = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LHABILLEUR_Commissions_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(tr(`Exported ${listToExport.length} orders to CSV!`, `تم تصدير ${listToExport.length} طلبات إلى ملف CSV!`));
  };

  // Catalog Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory =
        productCategoryFilter === 'all' || prod.category === productCategoryFilter;
      const q = productSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (prod.productName || '').toLowerCase().includes(q) ||
        (prod.productNameAr || '').toLowerCase().includes(q) ||
        (prod.material || '').toLowerCase().includes(q) ||
        (prod.materialAr || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, productCategoryFilter, productSearch]);

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductFormData({
      productName: '',
      productNameAr: '',
      category: 'sofa',
      price: '',
      material: '',
      materialAr: '',
      shortDesc: '',
      shortDescAr: '',
      description: '',
      descriptionAr: '',
      imgUrl: '',
      stockQuantity: 15,
      inStock: true,
    });
    setIsAddProductOpen(true);
  };

  const openEditProductModal = (piece) => {
    setEditingProduct(piece);
    const stockQty =
      piece.stockQuantity !== undefined
        ? piece.stockQuantity
        : piece.stock !== undefined
        ? piece.stock
        : 15;

    setProductFormData({
      productName: piece.productName || '',
      productNameAr: piece.productNameAr || '',
      category: piece.category || 'sofa',
      price: piece.price || '',
      material: piece.material || '',
      materialAr: piece.materialAr || '',
      shortDesc: piece.shortDesc || '',
      shortDescAr: piece.shortDescAr || '',
      description: piece.description || '',
      descriptionAr: piece.descriptionAr || '',
      imgUrl: piece.imgUrl || '',
      stockQuantity: stockQty,
      inStock: piece.inStock !== false && stockQty > 0,
    });
    setIsAddProductOpen(true);
  };

  const closeProductForm = () => {
    if (pendingUploadUrl) deleteStorageImage(pendingUploadUrl);
    setPendingUploadUrl('');
    setIsAddProductOpen(false);
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(tr('Please choose an image file', 'يرجى اختيار ملف صورة'));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error(tr('Image file must be under 15MB', 'يجب أن يكون حجم الصورة أقل من 15 ميجابايت'));
      return;
    }

    setImageUploading(true);
    try {
      const url = await uploadProductImage(file);
      await deleteStorageImage(pendingUploadUrl);
      setPendingUploadUrl(url);
      setProductFormData((prev) => ({ ...prev, imgUrl: url }));
      toast.success(
        tr('Photo uploaded. Click "Save to Catalog" to commit.', 'تم رفع الصورة. اضغط "إضافة للكتالوج" للحفظ.')
      );
    } catch (err) {
      console.warn('Image host upload failed, falling back to compressed inline image:', err);
      try {
        const dataUrl = await compressImageToDataUrl(file);
        setProductFormData((prev) => ({ ...prev, imgUrl: dataUrl }));
        toast.warning(
          tr(
            `Image host unavailable${errCode(err)}; saved compressed preview instead. Click "Save to Catalog" to commit.`,
            `خدمة رفع الصور غير متاحة${errCode(err)}؛ تم حفظ نسخة مضغوطة بدلاً منه. اضغط "إضافة للكتالوج" للحفظ.`
          )
        );
      } catch (fallbackErr) {
        console.error('Image compression failed:', fallbackErr);
        toast.error(tr(`Photo upload failed${errCode(err)}.`, `فشل رفع الصورة${errCode(err)}.`));
      }
    } finally {
      setImageUploading(false);
    }
  };

  const legacyImageProducts = products.filter(
    (p) => typeof p.imgUrl === 'string' && p.imgUrl.startsWith('data:')
  );

  const handleMigrateImages = async () => {
    setMigrating(true);
    let done = 0;
    try {
      for (const piece of legacyImageProducts) {
        const url = await uploadDataUrl(piece.imgUrl);
        const saved = await saveProduct({ ...piece, imgUrl: url });
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        done += 1;
      }
      toast.success(
        tr(`Moved ${done} photo${done === 1 ? '' : 's'} to the image host`, `تم نقل ${done} صورة إلى خدمة الصور`)
      );
    } catch (err) {
      console.error('Image migration failed:', err);
      toast.error(
        tr(
          `Migration stopped after ${done} of ${legacyImageProducts.length}${errCode(err)}`,
          `توقف النقل بعد ${done} من ${legacyImageProducts.length}${errCode(err)}`
        )
      );
    } finally {
      setMigrating(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!productFormData.productName.trim() || !productFormData.price) {
      toast.error(tr('Please enter piece title and price', 'يرجى إدخال اسم القطعة والسعر'));
      return;
    }

    const stockQty = Math.max(0, parseInt(productFormData.stockQuantity, 10) || 0);

    try {
      const payload = {
        ...productFormData,
        stockQuantity: stockQty,
        stock: stockQty,
        inStock: productFormData.inStock !== false && stockQty > 0,
        id: editingProduct?.id,
        createdAt: editingProduct?.createdAt,
      };

      const saved = await saveProduct(payload);

      setProducts((prev) => {
        const filtered = prev.filter((p) => p.id !== saved.id);
        return [saved, ...filtered];
      });

      const savedName = (isAr && saved.productNameAr) || saved.productName;
      toast.success(
        editingProduct
          ? tr(`"${savedName}" updated in Atelier Catalog!`, `تم تحديث "${savedName}" في كتالوج الأتيليه!`)
          : tr(`"${savedName}" added to Cloud Catalog!`, `تمت إضافة "${savedName}" إلى الكتالوج!`)
      );

      if (editingProduct?.imgUrl && editingProduct.imgUrl !== saved.imgUrl) {
        deleteStorageImage(editingProduct.imgUrl);
      }
      setPendingUploadUrl('');
      setIsAddProductOpen(false);
      setEditingProduct(null);
    } catch (err) {
      toast.error(tr(`Failed to save product piece${errCode(err)}`, `تعذّر حفظ القطعة${errCode(err)}`));
    }
  };

  const handleToggleStock = async (piece) => {
    const currentQty =
      piece.stockQuantity !== undefined ? piece.stockQuantity : piece.stock !== undefined ? piece.stock : 10;
    const isCurrentlyInStock = piece.inStock !== false && currentQty > 0;
    const updatedStatus = !isCurrentlyInStock;
    const newStockQty = updatedStatus ? (currentQty > 0 ? currentQty : 10) : 0;

    try {
      const updatedPiece = {
        ...piece,
        inStock: updatedStatus,
        stockQuantity: newStockQty,
        stock: newStockQty,
      };
      await saveProduct(updatedPiece);
      setProducts((prev) => prev.map((p) => (p.id === piece.id ? updatedPiece : p)));
      const pieceName = (isAr && piece.productNameAr) || piece.productName;
      toast.info(
        tr(
          `"${pieceName}" is now ${updatedStatus ? `In Stock (${newStockQty} units)` : 'Out of Stock'}`,
          `"${pieceName}" الآن ${updatedStatus ? `متوفر (${newStockQty} وحدة)` : 'نفذت الكمية'}`
        )
      );
    } catch (err) {
      toast.error(tr(`Failed to update stock status${errCode(err)}`, `تعذّر تحديث حالة المخزون${errCode(err)}`));
    }
  };

  const handleQuickUpdateProduct = async (piece, updates) => {
    try {
      const nextStock =
        updates.stockQuantity !== undefined
          ? Math.max(0, Number(updates.stockQuantity))
          : piece.stockQuantity ?? piece.stock ?? 0;
      const updatedPiece = {
        ...piece,
        ...updates,
        stockQuantity: nextStock,
        stock: nextStock,
        inStock: nextStock > 0,
      };
      const saved = await saveProduct(updatedPiece);
      setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      const savedName = (isAr && saved.productNameAr) || saved.productName;
      toast.success(tr(`Updated "${savedName}"`, `تم تحديث "${savedName}"`));
    } catch (err) {
      toast.error(tr(`Quick update failed${errCode(err)}`, `فشل التحديث السريع${errCode(err)}`));
    }
  };

  const handleDeleteReview = (rev) => {
    openConfirm({
      title: tr('Delete Customer Review', 'حذف تقييم العميل'),
      badge: tr('Review Moderation', 'إدارة التقييمات'),
      message: tr(
        `Remove review by ${rev.userName || 'Verified Member'}?`,
        `حذف تقييم ${rev.userName || 'عضو موثق'}؟`
      ),
      confirmText: tr('Delete Review', 'حذف التقييم'),
      confirmVariant: 'danger',
      icon: 'ri-delete-bin-line',
      onConfirm: async () => {
        try {
          await deleteReview(rev.id);
          setReviews((prev) => prev.filter((r) => r.id !== rev.id));
          toast.info(tr('Review deleted', 'تم حذف التقييم'));
        } catch (err) {
          toast.error(tr(`Failed to delete review${errCode(err)}`, `تعذّر حذف التقييم${errCode(err)}`));
          throw err;
        }
      },
    });
  };

  const handleDeletePiece = (id, name) => {
    if (isBaseCatalogProduct(id)) {
      toast.warning(
        tr(
          `"${name}" ships with the app and would reappear. Mark it Out of Stock instead.`,
          `"${name}" قطعة أساسية في التطبيق وستظهر مجدداً. حدّدها كنافذة من المخزون بدلاً من حذفها.`
        )
      );
      return;
    }
    openConfirm({
      title: tr('Delete Atelier Piece', 'حذف قطعة من الأتيليه'),
      badge: tr('Catalog Removal', 'إزالة من الكتالوج'),
      message: tr(
        `Are you sure you want to delete "${name}" from the atelier catalog?`,
        `هل أنت متأكد من حذف "${name}" من كتالوج الأتيليه؟`
      ),
      confirmText: tr('Delete Piece', 'حذف القطعة'),
      confirmVariant: 'danger',
      icon: 'ri-delete-bin-line',
      onConfirm: async () => {
        try {
          await deleteProduct(id);
          setProducts((prev) => prev.filter((p) => p.id !== id));
          toast.info(tr(`"${name}" removed from catalog`, `تمت إزالة "${name}" من الكتالوج`));
        } catch (err) {
          toast.error(tr(`Failed to delete piece${errCode(err)}`, `تعذّر حذف القطعة${errCode(err)}`));
          throw err;
        }
      },
    });
  };

  // Settings
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateStoreSettings(storeSettings);
      setStoreSettings(updated);
      toast.success(tr('Atelier Storefront settings saved and synchronized!', 'تم حفظ إعدادات المتجر ومزامنتها!'));
    } catch (err) {
      toast.error(tr(`Failed to save store settings${errCode(err)}`, `تعذّر حفظ إعدادات المتجر${errCode(err)}`));
    }
  };

  // Concierge Inbox
  const handleMessageStatus = async (msg, status) => {
    try {
      await updateMessageStatus(msg.id, status);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status } : m)));
    } catch (err) {
      toast.error(tr(`Failed to update message${errCode(err)}`, `تعذّر تحديث الرسالة${errCode(err)}`));
    }
  };

  const handleOpenMessage = (msg) => {
    const opening = expandedMessageId !== msg.id;
    setExpandedMessageId(opening ? msg.id : null);
    if (opening && msg.status === 'new') handleMessageStatus(msg, 'read');
  };

  const handleDeleteMessage = (msg) => {
    openConfirm({
      title: tr('Delete Concierge Message', 'حذف رسالة الكونسيرج'),
      badge: tr('Inbox Cleanup', 'تنظيف الصندوق'),
      message: tr(
        `Delete the message from ${msg.name || msg.email}? This cannot be undone.`,
        `حذف الرسالة المرسلة من ${msg.name || msg.email}؟ لا يمكن التراجع عن هذا الإجراء.`
      ),
      confirmText: tr('Delete Message', 'حذف الرسالة'),
      confirmVariant: 'danger',
      icon: 'ri-mail-close-line',
      onConfirm: async () => {
        try {
          await deleteMessage(msg.id);
          setMessages((prev) => prev.filter((m) => m.id !== msg.id));
          toast.info(tr('Message deleted', 'تم حذف الرسالة'));
        } catch (err) {
          toast.error(tr(`Failed to delete message${errCode(err)}`, `تعذّر حذف الرسالة${errCode(err)}`));
          throw err;
        }
      },
    });
  };

  const visibleMessages = messages.filter((m) => messageFilter === 'all' || m.status === messageFilter);

  // Admin Logout
  const handleAdminLogout = () => {
    openConfirm({
      title: tr('Sign Out', 'تسجيل الخروج'),
      badge: tr('Command Center', 'مركز التحكم'),
      message: tr('Sign out from Atelier Command Center?', 'هل تريد تسجيل الخروج من مركز تحكم الأتيليه؟'),
      confirmText: tr('Sign Out', 'تسجيل الخروج'),
      confirmVariant: 'warning',
      icon: 'ri-logout-box-r-line',
      onConfirm: async () => {
        try {
          await signOut(auth);
          toast.info(tr('Signed out of Command Center', 'تم تسجيل الخروج من مركز التحكم'));
          navigate('/login');
        } catch (err) {
          toast.error(tr('Sign out error', 'حدث خطأ أثناء تسجيل الخروج'));
          throw err;
        }
      },
    });
  };

  // Client Profiles
  const clientProfiles = useMemo(() => {
    return users.map((usr) => {
      const clientOrders = orders.filter((o) => o.userId === usr.id);
      const totalSpent = clientOrders
        .filter((o) => (o.status || '').toLowerCase() !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      const ordersCount = clientOrders.length;
      const latestOrder = clientOrders[0]?.createdAt;

      let tier = 'Patron';
      if (totalSpent >= 2000 || usr.role === 'admin') tier = 'Royal Patron';
      else if (totalSpent >= 500) tier = 'Esteemed Patron';

      return { ...usr, totalSpent, ordersCount, latestOrder, tier };
    });
  }, [users, orders]);

  const handleToggleUserRole = (usr) => {
    const isCurrentlyAdmin = usr.role === 'admin';
    const newRole = isCurrentlyAdmin ? 'customer' : 'admin';
    openConfirm({
      title: isCurrentlyAdmin
        ? tr('Revoke Admin Access', 'إلغاء صلاحية المدير')
        : tr('Promote to Administrator', 'ترقية إلى مدير'),
      badge: tr('Role Management', 'إدارة الصلاحيات'),
      message: isCurrentlyAdmin
        ? tr(
            `Revoke Admin access for ${usr.displayName || usr.email}?`,
            `إلغاء صلاحية المدير عن ${usr.displayName || usr.email}؟`
          )
        : tr(
            `Promote ${usr.displayName || usr.email} to Atelier Administrator?`,
            `ترقية ${usr.displayName || usr.email} إلى مدير للأتيليه؟`
          ),
      confirmText: isCurrentlyAdmin
        ? tr('Revoke Access', 'إلغاء الصلاحية')
        : tr('Grant Admin Role', 'منح صلاحية المدير'),
      confirmVariant: isCurrentlyAdmin ? 'danger' : 'warning',
      icon: 'ri-shield-user-line',
      onConfirm: async () => {
        try {
          await updateUserRole(usr.id, newRole);
          setUsers((prev) =>
            prev.map((u) => (u.id === usr.id ? { ...u, role: newRole } : u))
          );
          const roleName = newRole === 'admin' ? t('cli_admin') : t('cli_customer');
          toast.success(tr(`Role updated successfully to ${roleName}!`, `تم تحديث الصلاحية إلى ${roleName} بنجاح!`));
        } catch (err) {
          toast.error(tr('Failed to update user role.', 'تعذّر تحديث صلاحية المستخدم.'));
          throw err;
        }
      },
    });
  };

  // Coupons
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!couponFormData.code.trim()) {
      toast.error(tr('Please enter a voucher code', 'يرجى إدخال كود الكوبون'));
      return;
    }
    try {
      const created = await createCoupon(couponFormData);
      setCoupons((prev) => [created, ...prev.filter((c) => c.code !== created.code)]);
      setCouponFormData({
        code: '',
        type: 'percentage',
        value: 15,
        minOrderAmount: 0,
        maxDiscount: 250,
        description: '',
      });
      toast.success(tr(`VIP Voucher "${created.code}" created successfully!`, `تم إنشاء الكوبون "${created.code}" بنجاح!`));
    } catch (err) {
      toast.error(err.message || tr('Failed to create voucher', 'تعذّر إنشاء الكوبون'));
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      const updatedStatus = await toggleCouponStatus(coupon.id, coupon.active);
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, active: updatedStatus } : c))
      );
      toast.info(
        tr(
          `Voucher "${coupon.code}" is now ${updatedStatus ? 'ACTIVE' : 'PAUSED'}.`,
          `الكوبون "${coupon.code}" الآن ${updatedStatus ? 'نشط' : 'متوقف'}.`
        )
      );
    } catch (err) {
      toast.error(tr(`Failed to toggle voucher status${errCode(err)}`, `تعذّر تغيير حالة الكوبون${errCode(err)}`));
    }
  };

  const handleDeleteCoupon = (coupon) => {
    openConfirm({
      title: tr('Delete VIP Voucher', 'حذف الكوبون'),
      badge: tr('Voucher Removal', 'إزالة كوبون'),
      message: tr(`Permanently remove VIP Voucher "${coupon.code}"?`, `حذف الكوبون "${coupon.code}" نهائياً؟`),
      confirmText: tr('Remove Voucher', 'حذف الكوبون'),
      confirmVariant: 'danger',
      icon: 'ri-coupon-3-line',
      onConfirm: async () => {
        try {
          await deleteCoupon(coupon.id);
          setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
          toast.success(tr(`Voucher "${coupon.code}" removed.`, `تم حذف الكوبون "${coupon.code}".`));
        } catch (err) {
          toast.error(tr(`Failed to remove voucher${errCode(err)}`, `تعذّر حذف الكوبون${errCode(err)}`));
          throw err;
        }
      },
    });
  };

  const handleSeedCoupons = async () => {
    try {
      setCoupons(await seedStarterCoupons());
      toast.success(tr('Starter vouchers imported', 'تم استيراد الكوبونات الافتراضية'));
    } catch (err) {
      toast.error(tr(`Import failed${errCode(err)}`, `فشل الاستيراد${errCode(err)}`));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return tr('Recent', 'حديثاً');
    try {
      return new Date(dateString).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const getRelativeTime = (dateString) => {
    if (!dateString) return tr('Just now', 'الآن');
    try {
      const diffMs = Date.now() - new Date(dateString).getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours < 1) return tr('Just now', 'الآن');
      if (diffHours < 24) return tr(`${diffHours}h ago`, `منذ ${diffHours} ساعة`);
      const diffDays = Math.floor(diffHours / 24);
      return tr(`${diffDays}d ago`, `منذ ${diffDays} يوم`);
    } catch {
      return tr('Recently', 'مؤخراً');
    }
  };

  const unreadMessagesCount = messages.filter((m) => m.status === 'new').length;
  const activeCouponsCount = coupons.filter((c) => c.active).length;

  const navSections = [
    {
      label: t('admin_group_analytics'),
      items: [
        { id: 'overview', title: t('admin_tab_overview'), icon: 'ri-dashboard-3-line' },
      ],
    },
    {
      label: t('admin_group_operations'),
      items: [
        { id: 'orders', title: t('admin_tab_orders'), icon: 'ri-shopping-cart-2-line', badge: stats.pending > 0 ? stats.pending : stats.orders },
        { id: 'products', title: t('admin_tab_products'), icon: 'ri-archive-line', badge: stats.products },
        { id: 'clients', title: t('admin_tab_clients'), icon: 'ri-user-star-line', badge: stats.clients },
      ],
    },
    {
      label: t('admin_group_growth'),
      items: [
        { id: 'reviews', title: t('admin_tab_reviews'), icon: 'ri-star-smile-line', badge: reviews.length },
        { id: 'coupons', title: t('admin_tab_coupons'), icon: 'ri-coupon-3-line', badge: activeCouponsCount },
        { id: 'messages', title: t('admin_tab_messages'), icon: 'ri-mail-line', badge: unreadMessagesCount || null },
      ],
    },
    {
      label: t('admin_group_system'),
      items: [
        { id: 'settings', title: t('admin_tab_settings'), icon: 'ri-settings-4-line' },
      ],
    },
  ];

  const activeSectionMeta = {
    overview: { title: t('admin_title_overview'), subtitle: t('admin_sub_overview') },
    orders: { title: t('admin_title_orders'), subtitle: t('admin_sub_orders') },
    products: { title: t('admin_title_products'), subtitle: t('admin_sub_products') },
    clients: { title: t('admin_title_clients'), subtitle: t('admin_sub_clients') },
    reviews: { title: t('admin_title_reviews'), subtitle: t('admin_sub_reviews') },
    coupons: { title: t('admin_title_coupons'), subtitle: t('admin_sub_coupons') },
    messages: { title: t('admin_title_messages'), subtitle: t('admin_sub_messages') },
    settings: { title: t('admin_title_settings'), subtitle: t('admin_sub_settings') },
  }[activeTab];

  return (
    <Helmet title={tr('Atelier Command Center', 'مركز تحكم الأتيليه')}>
      <div className="admin__dashboard p-0">
        <div className="admin__shell">
          {/* Mobile Drawer Backdrop */}
          <div
            className={`admin__sidebar-backdrop ${mobileMenuOpen ? 'open' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Left Navigation Sidebar (Collapsible on Desktop, Slide-Over Drawer on Mobile) */}
          <aside
            className={`admin__sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${
              mobileMenuOpen ? 'mobile-open' : ''
            }`}
            aria-label={tr('Admin Navigation', 'قائمة الإدارة')}
          >
            <div className="admin__brand-block">
              <div className="d-flex align-items-center gap-2 min-w-0">
                <div className="admin__brand-logo-mark" title={tr("L'HABILLEUR Atelier", 'أتيليه لابييه')}>
                  L&apos;
                </div>
                {!sidebarCollapsed && (
                  <div className="min-w-0">
                    <div className="admin__brand-kicker">{t('admin_kicker')}</div>
                    <h2 className="admin__brand-name">{t('admin_brand')}</h2>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="admin__sidebar-toggle desktop-only"
                onClick={toggleSidebarCollapsed}
                title={sidebarCollapsed ? tr('Expand sidebar', 'توسيع القائمة') : tr('Collapse sidebar', 'طي القائمة')}
                aria-label={sidebarCollapsed ? tr('Expand sidebar', 'توسيع القائمة') : tr('Collapse sidebar', 'طي القائمة')}
              >
                <i className={sidebarCollapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'}></i>
              </button>

              <button
                type="button"
                className="admin__sidebar-toggle d-lg-none"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={tr('Close navigation menu', 'إغلاق القائمة')}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>

            <nav className="admin__sidebar-nav">
              {navSections.map((group) => (
                <div key={group.label}>
                  <div className="admin__nav-group-label">{group.label}</div>
                  {group.items.map((item) => {
                    const hasBadge = item.badge !== undefined && item.badge !== null;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`admin__nav-item ${activeTab === item.id ? 'active' : ''}`}
                        onClick={() => handleSelectTab(item.id)}
                        title={sidebarCollapsed ? item.title : undefined}
                      >
                        <span className="admin__nav-item-left">
                          <i className={item.icon}></i>
                          {!sidebarCollapsed && <span>{item.title}</span>}
                        </span>
                        {!sidebarCollapsed && hasBadge && (
                          <span className="admin__nav-badge">{item.badge}</span>
                        )}
                        {sidebarCollapsed && hasBadge && Number(item.badge) > 0 && (
                          <span className="admin__nav-dot-collapsed" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="admin__sidebar-footer">
              <Link
                to="/"
                className="admin__nav-item text-decoration-none"
                style={{ color: '#f3d678', background: 'rgba(197, 155, 39, 0.08)' }}
                title={sidebarCollapsed ? t('admin_view_store') : undefined}
              >
                <span className="admin__nav-item-left">
                  <i className="ri-store-2-line"></i>
                  {!sidebarCollapsed && <span>{t('admin_view_store')}</span>}
                </span>
                {!sidebarCollapsed && <i className="ri-external-link-line small"></i>}
              </Link>

              <div className="admin__sidebar-user" title={currentUser?.email || ''}>
                <div className="admin__sidebar-avatar">
                  {(currentUser?.displayName || currentUser?.email || 'A').charAt(0).toUpperCase()}
                </div>
                {!sidebarCollapsed && (
                  <div className="min-w-0">
                    <div className="fw-bold small text-truncate" style={{ color: '#ffffff' }}>
                      {currentUser?.displayName || t('cli_admin')}
                    </div>
                    <div
                      className="small text-truncate"
                      style={{ color: '#94a3b8', fontSize: '0.72rem' }}
                    >
                      {currentUser?.email}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="admin__nav-item"
                onClick={handleAdminLogout}
                style={{ color: '#fca5a5' }}
                title={sidebarCollapsed ? t('admin_sign_out') : undefined}
              >
                <span className="admin__nav-item-left">
                  <i className="ri-logout-box-r-line"></i>
                  {!sidebarCollapsed && <span>{t('admin_sign_out')}</span>}
                </span>
              </button>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <div className="admin__main-area">
            {/* Compact Sticky Topbar */}
            <header className="admin__topbar">
              <div className="d-flex align-items-center gap-3 min-w-0">
                <button
                  type="button"
                  className="admin__mobile-menu-btn"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label={tr('Open navigation menu', 'فتح القائمة')}
                >
                  <i className="ri-menu-2-line"></i>
                </button>
                <div className="min-w-0">
                  <h1 className="admin__topbar-title">{activeSectionMeta.title}</h1>
                  <div className="admin__topbar-meta">
                    <span className="admin__status-online" style={{ color: 'var(--admin-success)' }}>
                      <span className="admin__live-dot"></span> {t('admin_live')}
                    </span>
                    <span>&bull;</span>
                    <LiveClock />
                    <span>&bull;</span>
                    <span>
                      {t('admin_store')}:{' '}
                      <strong
                        style={{
                          color:
                            storeSettings.storeStatus === 'online'
                              ? 'var(--admin-success)'
                              : 'var(--admin-warning)',
                        }}
                      >
                        {storeSettings.storeStatus === 'online'
                          ? t('admin_status_online')
                          : t('admin_status_maintenance')}
                      </strong>
                    </span>
                    <span className="d-none d-xl-inline">&bull; {activeSectionMeta.subtitle}</span>
                  </div>
                </div>
              </div>

              <div className="admin__topbar-actions">
                <Link
                  to="/"
                  className="admin__btn-invoice d-lg-none text-decoration-none"
                  title={tr('Back to Storefront', 'العودة إلى المتجر')}
                >
                  <i className="ri-store-2-line"></i> {t('admin_store')}
                </Link>

                <button
                  type="button"
                  className="admin__btn-invoice"
                  onClick={toggleLanguage}
                  title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
                >
                  <i className="ri-global-line"></i>
                  <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
                </button>

                <button
                  type="button"
                  className="admin__btn-invoice"
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    if (next) playLuxuryChime();
                    toast.info(
                      tr(
                        `Order Radar Chime is now ${next ? 'ENABLED' : 'MUTED'}`,
                        `تنبيه الطلبات الجديدة الآن ${next ? 'مُفعّل' : 'صامت'}`
                      )
                    );
                  }}
                  title={tr('Toggle audio chime alert on new incoming orders', 'تشغيل/إيقاف التنبيه الصوتي عند وصول طلبات جديدة')}
                >
                  <i className={soundEnabled ? 'ri-volume-up-line' : 'ri-volume-mute-line'}></i>
                  <span className="d-none d-sm-inline">
                    {soundEnabled ? t('admin_chime_on') : t('admin_chime_off')}
                  </span>
                </button>

                <button
                  type="button"
                  className="admin__refresh-btn"
                  onClick={loadDashboardData}
                  title={tr('Refresh All Data', 'تحديث كل البيانات')}
                >
                  <i className={`ri-refresh-line ${refreshing ? 'ri-spin' : ''}`}></i>
                </button>

                <button
                  type="button"
                  className="admin__action-btn py-2 px-3"
                  onClick={openAddProductModal}
                >
                  <i className="ri-add-line"></i> {t('admin_add_piece')}
                </button>
              </div>
            </header>

            {/* Tab Content Body */}
            <main className="admin__content-body">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                {activeTab === 'overview' && (
                  <OverviewTab
                    stats={stats}
                    products={products}
                    orders={orders}
                    chartTimeframe={chartTimeframe}
                    setChartTimeframe={setChartTimeframe}
                    chartData={chartData}
                    categoryStats={categoryStats}
                    setActiveTab={setActiveTab}
                    setSelectedInvoiceOrder={setSelectedInvoiceOrder}
                    openEditProductModal={openEditProductModal}
                    getRelativeTime={getRelativeTime}
                  />
                )}

                {activeTab === 'orders' && (
                  <OrdersTab
                    stats={stats}
                    loading={loading}
                    refreshing={refreshing}
                    filteredOrders={filteredOrders}
                    orderStatusFilter={orderStatusFilter}
                    setOrderStatusFilter={setOrderStatusFilter}
                    orderSearch={orderSearch}
                    setOrderSearch={setOrderSearch}
                    orderDateRange={orderDateRange}
                    setOrderDateRange={setOrderDateRange}
                    orderSortBy={orderSortBy}
                    setOrderSortBy={setOrderSortBy}
                    selectedOrderIds={selectedOrderIds}
                    setSelectedOrderIds={setSelectedOrderIds}
                    expandedOrderId={expandedOrderId}
                    setExpandedOrderId={setExpandedOrderId}
                    handleExportCSV={handleExportCSV}
                    loadDashboardData={loadDashboardData}
                    handleBulkStatusChange={handleBulkStatusChange}
                    handleSelectAllOrders={handleSelectAllOrders}
                    toggleSelectOrder={toggleSelectOrder}
                    handleStatusSelectChange={handleStatusSelectChange}
                    handleDeleteOrder={handleDeleteOrder}
                    setSelectedInvoiceOrder={setSelectedInvoiceOrder}
                    setCourierDispatchOrder={setCourierDispatchOrder}
                    setCourierName={setCourierName}
                    setTrackingNumber={setTrackingNumber}
                    formatDate={formatDate}
                    getRelativeTime={getRelativeTime}
                  />
                )}

                {activeTab === 'products' && (
                  <ProductsTab
                    legacyImageProducts={legacyImageProducts}
                    migrating={migrating}
                    handleMigrateImages={handleMigrateImages}
                    productSearch={productSearch}
                    setProductSearch={setProductSearch}
                    productCategoryFilter={productCategoryFilter}
                    setProductCategoryFilter={setProductCategoryFilter}
                    openAddProductModal={openAddProductModal}
                    filteredProducts={filteredProducts}
                    handleToggleStock={handleToggleStock}
                    openEditProductModal={openEditProductModal}
                    handleDeletePiece={handleDeletePiece}
                    handleQuickUpdateProduct={handleQuickUpdateProduct}
                  />
                )}

                {activeTab === 'reviews' && (
                  <ReviewsTab
                    reviews={reviews}
                    products={products}
                    handleDeleteReview={handleDeleteReview}
                    formatDate={formatDate}
                  />
                )}

                {activeTab === 'clients' && (
                  <ClientsTab
                    clientProfiles={clientProfiles}
                    currentUser={currentUser}
                    handleToggleUserRole={handleToggleUserRole}
                    formatDate={formatDate}
                  />
                )}

                {activeTab === 'messages' && (
                  <MessagesTab
                    messages={messages}
                    visibleMessages={visibleMessages}
                    messageFilter={messageFilter}
                    setMessageFilter={setMessageFilter}
                    expandedMessageId={expandedMessageId}
                    handleOpenMessage={handleOpenMessage}
                    handleMessageStatus={handleMessageStatus}
                    handleDeleteMessage={handleDeleteMessage}
                    formatDate={formatDate}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsTab
                    currentUser={currentUser}
                    storeSettings={storeSettings}
                    setStoreSettings={setStoreSettings}
                    handleSettingsSubmit={handleSettingsSubmit}
                  />
                )}

                {activeTab === 'coupons' && (
                  <CouponsTab
                    coupons={coupons}
                    couponFormData={couponFormData}
                    setCouponFormData={setCouponFormData}
                    handleCreateCoupon={handleCreateCoupon}
                    handleToggleCoupon={handleToggleCoupon}
                    handleDeleteCoupon={handleDeleteCoupon}
                    handleSeedCoupons={handleSeedCoupons}
                    loadDashboardData={loadDashboardData}
                  />
                )}
              </motion.div>
            </main>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ProductFormModal
        isOpen={isAddProductOpen}
        editingProduct={editingProduct}
        productFormData={productFormData}
        setProductFormData={setProductFormData}
        imageUploading={imageUploading}
        pendingUploadUrl={pendingUploadUrl}
        handleProductImageUpload={handleProductImageUpload}
        handleProductSubmit={handleProductSubmit}
        closeProductForm={closeProductForm}
      />

      <CourierDispatchModal
        courierDispatchOrder={courierDispatchOrder}
        setCourierDispatchOrder={setCourierDispatchOrder}
        courierName={courierName}
        setCourierName={setCourierName}
        trackingNumber={trackingNumber}
        setTrackingNumber={setTrackingNumber}
        handleCourierSubmit={handleCourierSubmit}
      />

      <InvoiceModal
        order={selectedInvoiceOrder}
        isOpen={Boolean(selectedInvoiceOrder)}
        onClose={() => setSelectedInvoiceOrder(null)}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={runConfirmedAction}
        title={confirmState.title}
        badge={confirmState.badge}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={tr('Cancel', 'إلغاء')}
        confirmVariant={confirmState.confirmVariant}
        icon={confirmState.icon}
        isLoading={confirmState.isLoading}
      />
    </Helmet>
  );
};

export default AdminDashboard;
