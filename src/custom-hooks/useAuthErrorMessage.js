import { useCallback } from 'react';
import useLanguage from './useLanguage';
import { getAuthErrorMessage } from '../services/authErrors';

// Arabic versions of the Firebase auth messages in services/authErrors.js.
const AR_AUTH_ERRORS = {
  'auth/email-already-in-use': 'هذا البريد الإلكتروني مسجّل بالفعل. يرجى تسجيل الدخول أو استخدام بريد آخر.',
  'auth/invalid-email': 'يرجى إدخال بريد إلكتروني صحيح.',
  'auth/missing-email': 'يرجى إدخال بريدك الإلكتروني.',
  'auth/weak-password': 'كلمة المرور ضعيفة. يرجى استخدام 6 أحرف على الأقل.',
  'auth/missing-password': 'يرجى إدخال كلمة المرور.',
  'auth/user-not-found': 'لا يوجد حساب مرتبط بهذا البريد الإلكتروني. يرجى التحقق منه أو إنشاء حساب جديد.',
  'auth/wrong-password': 'كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.',
  'auth/invalid-credential': 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التحقق من بياناتك.',
  'auth/invalid-login-credentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التحقق من بياناتك.',
  'auth/too-many-requests': 'تم إيقاف الوصول إلى هذا الحساب مؤقتاً بسبب محاولات دخول فاشلة متعددة. يرجى المحاولة لاحقاً.',
  'auth/network-request-failed': 'تعذّر الاتصال بالشبكة. يرجى التحقق من اتصالك بالإنترنت.',
  'auth/user-disabled': 'تم تعطيل هذا الحساب. يرجى التواصل مع الدعم.',
  'auth/requires-recent-login': 'يرجى تسجيل الدخول مجدداً قبل إعادة المحاولة.',
  'auth/unauthorized-domain': 'هذا النطاق غير مصرّح به في إعدادات المصادقة. يرجى إضافته إلى النطاقات المعتمدة في Firebase.',
  'auth/popup-blocked': 'منع المتصفح نافذة تسجيل الدخول. يرجى السماح بالنوافذ المنبثقة لهذا الموقع ثم المحاولة مرة أخرى.',
  'auth/operation-not-allowed': 'تسجيل الدخول بهذه الطريقة غير مفعّل حالياً.',
  'auth/cancelled-popup-request': 'تم إلغاء طلب تسجيل الدخول. يرجى المحاولة مرة أخرى.',
  'auth/account-exists-with-different-credential': 'يوجد حساب بهذا البريد الإلكتروني بطريقة تسجيل دخول مختلفة. يرجى تسجيل الدخول بكلمة المرور.',
};

/**
 * Returns a function that turns a Firebase auth error into a friendly message
 * in the active language.
 */
const useAuthErrorMessage = () => {
  const { lang } = useLanguage();
  return useCallback(
    (error) => {
      if (lang !== 'ar') return getAuthErrorMessage(error);
      if (!error) return 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
      return AR_AUTH_ERRORS[error.code] || 'حدث خطأ ما. يرجى المحاولة مرة أخرى.';
    },
    [lang]
  );
};

export default useAuthErrorMessage;
