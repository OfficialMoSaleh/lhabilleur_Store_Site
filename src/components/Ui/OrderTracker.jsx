import React from 'react';
import '../../styles/orderTracker.css';
import useLanguage from '../../custom-hooks/useLanguage';

const STEPS = [
  {
    key: 'pending',
    label: 'Order Confirmed',
    labelAr: 'تم تأكيد الطلب',
    desc: 'Commission received & verified by Atelier concierge',
    descAr: 'استلم كونسيرج الأتيليه طلبك وتحقق منه',
    icon: 'ri-file-list-3-line',
  },
  {
    key: 'processing',
    label: 'Atelier Crafting',
    labelAr: 'قيد التجهيز في الأتيليه',
    desc: 'Handcrafted inspection & bespoke packaging',
    descAr: 'فحص يدوي دقيق وتغليف خاص',
    icon: 'ri-t-shirt-air-line',
  },
  {
    key: 'shipped',
    label: 'Dispatched with Courier',
    labelAr: 'تم التسليم لشركة الشحن',
    desc: 'En route via White-Glove dedicated transport',
    descAr: 'في الطريق إليك عبر التوصيل المؤمّن',
    icon: 'ri-truck-line',
  },
  {
    key: 'delivered',
    label: 'Delivered to Sanctuary',
    labelAr: 'تم التسليم إلى منزلك',
    desc: 'Safely presented to your destination',
    descAr: 'وصلت قطعتك بأمان إلى وجهتها',
    icon: 'ri-checkbox-circle-line',
  },
];

const OrderTracker = ({ status, trackingInfo, createdAt }) => {
  const { tr, isAr } = useLanguage();
  const normalizedStatus = (status || 'pending').toLowerCase();

  if (normalizedStatus === 'cancelled') {
    return (
      <div className="order-tracker__cancelled">
        <div className="order-tracker__cancelled-badge">
          <i className="ri-close-circle-line"></i> {tr('Commission Cancelled', 'تم إلغاء الطلب')}
        </div>
        <p className="order-tracker__cancelled-desc">
          {tr(
            'This bespoke order has been archived upon request. No further charges or dispatches will take place.',
            'تمت أرشفة هذا الطلب بناءً على رغبتك، ولن تتم أي عمليات دفع أو شحن إضافية.'
          )}
        </p>
      </div>
    );
  }

  // Determine current step index
  let currentStepIndex = 0;
  if (normalizedStatus === 'processing') currentStepIndex = 1;
  else if (normalizedStatus === 'shipped') currentStepIndex = 2;
  else if (normalizedStatus === 'delivered') currentStepIndex = 3;

  return (
    <div className="order-tracker">
      <div className="order-tracker__header">
        <div className="order-tracker__title-wrap">
          <span className="order-tracker__kicker">{tr('LIVE ARTISAN TIMELINE', 'متابعة مباشرة لمراحل الطلب')}</span>
          <h4 className="order-tracker__title">
            <i className="ri-compass-3-line"></i> {tr('Journey of Your Acquisition', 'رحلة قطعتك إليك')}
          </h4>
        </div>

        {trackingInfo?.trackingNumber && (
          <div className="order-tracker__courier-badge">
            <i className="ri-shield-check-line text-warning"></i>
            <span>
              <strong>{trackingInfo.courierName || tr('Atelier White-Glove', 'التوصيل المؤمّن من الأتيليه')}</strong>: #{trackingInfo.trackingNumber}
            </span>
          </div>
        )}
      </div>

      <div className="order-tracker__stepper">
        <div
          className="order-tracker__line-fill"
          style={{
            width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%`,
            // In RTL the steps run right-to-left, so the progress fill must grow from the right.
            ...(isAr ? { left: 'auto', right: '12.5%', background: 'linear-gradient(270deg, #d4af37 0%, #10b981 100%)' } : {}),
          }}
        />

        {STEPS.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div
              key={step.key}
              className={`order-tracker__step ${
                isCompleted ? 'completed' : isCurrent ? 'current' : 'upcoming'
              }`}
            >
              <div className="order-tracker__node">
                {isCompleted ? (
                  <i className="ri-check-line"></i>
                ) : (
                  <i className={step.icon}></i>
                )}
                {isCurrent && <span className="order-tracker__pulse-ring"></span>}
              </div>

              <div className="order-tracker__label-wrap">
                <span className="order-tracker__step-name">{tr(step.label, step.labelAr)}</span>
                <span className="order-tracker__step-desc">{tr(step.desc, step.descAr)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTracker;
