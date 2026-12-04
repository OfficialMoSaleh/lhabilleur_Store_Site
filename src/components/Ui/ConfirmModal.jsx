import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../../styles/confirm-modal.css';
import useLanguage from '../../custom-hooks/useLanguage';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  badge,
  message,
  children,
  confirmText,
  cancelText,
  confirmVariant = 'primary', // 'primary' | 'danger' | 'warning'
  icon = 'ri-question-line',
  isLoading = false,
}) => {
  const { tr } = useLanguage();
  const titleText = title === undefined ? tr('Confirmation Required', 'تأكيد مطلوب') : title;
  const badgeText = badge === undefined ? tr('Atelier Action', 'إجراء الأتيليه') : badge;
  const confirmLabel = confirmText === undefined ? tr('Confirm', 'تأكيد') : confirmText;
  const cancelLabel = cancelText === undefined ? tr('Cancel', 'إلغاء') : cancelText;

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="confirm-modal__backdrop" onClick={!isLoading ? onClose : undefined}>
          <motion.div
            className="confirm-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="confirm-modal__header">
              <div className={`confirm-modal__icon-box ${confirmVariant}`}>
                <i className={icon}></i>
              </div>
              <div className="confirm-modal__title-area">
                {badgeText && <span className="confirm-modal__badge">{badgeText}</span>}
                <h4 className="confirm-modal__title">{titleText}</h4>
              </div>
            </div>

            <div className="confirm-modal__body">
              {message && <p className="m-0">{message}</p>}
              {children}
            </div>

            <div className="confirm-modal__actions">
              <button
                type="button"
                className="confirm-modal__btn-cancel"
                onClick={onClose}
                disabled={isLoading}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`confirm-modal__btn-confirm ${confirmVariant}`}
                onClick={onConfirm}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <i className="ri-loader-4-line ri-spin"></i>
                    <span>{tr('Processing...', 'جارٍ التنفيذ...')}</span>
                  </>
                ) : (
                  confirmLabel
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
