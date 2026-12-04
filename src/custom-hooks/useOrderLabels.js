import { useCallback } from 'react';
import useLanguage from './useLanguage';

// Customer-facing labels for order statuses and payment methods (stored values are English keys).
const STATUS_LABELS = {
  pending: ['Pending', 'قيد الانتظار'],
  processing: ['Processing', 'قيد التجهيز'],
  shipped: ['Shipped', 'تم الشحن'],
  delivered: ['Delivered', 'تم التسليم'],
  cancelled: ['Cancelled', 'ملغي'],
};

const PAYMENT_LABELS = {
  'cash on delivery': ['Cash on Delivery', 'الدفع عند الاستلام'],
  'instapay / mobile wallet': ['InstaPay / Mobile Wallet', 'إنستاباي / محفظة إلكترونية'],
  'paypal / online card': ['PayPal / Online Card', 'PayPal / بطاقة إلكترونية'],
};

const useOrderLabels = () => {
  const { lang } = useLanguage();
  const pick = useCallback((pair, raw) => (pair ? pair[lang === 'ar' ? 1 : 0] : raw), [lang]);

  /** statusLabel('Pending') -> 'Pending' / 'قيد الانتظار' (unknown values are shown as-is). */
  const statusLabel = useCallback(
    (status) => {
      const raw = status || 'Pending';
      return pick(STATUS_LABELS[String(raw).toLowerCase()], raw);
    },
    [pick]
  );

  /** paymentLabel('Cash on Delivery') -> localized payment method name. */
  const paymentLabel = useCallback(
    (method) => {
      const raw = method || 'Cash on Delivery';
      return pick(PAYMENT_LABELS[String(raw).toLowerCase()], raw);
    },
    [pick]
  );

  return { statusLabel, paymentLabel };
};

export default useOrderLabels;
