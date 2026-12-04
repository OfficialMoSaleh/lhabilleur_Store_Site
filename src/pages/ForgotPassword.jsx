import React, { useState } from 'react';
import Helmet from '../components/Helmet/Helmet';
import { Link, useLocation } from 'react-router-dom';
import '../styles/login.css';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase.config';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import useAuthErrorMessage from '../custom-hooks/useAuthErrorMessage';
import bannerImg from '../assets/images/banner-1.jpg';
import useLanguage from '../custom-hooks/useLanguage';

const ForgotPassword = () => {
  const { lang, tr } = useLanguage();
  const isAr = lang === 'ar';
  const getAuthErrorMessage = useAuthErrorMessage();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      const msg = tr('Please enter a valid email address.', 'يرجى إدخال بريد إلكتروني صحيح.');
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setLoading(false);
      setIsSubmitted(true);
      toast.success(tr('Password reset link sent! Check your inbox.', 'تم إرسال رابط إعادة تعيين كلمة المرور! تفقّد بريدك الوارد.'));
    } catch (error) {
      setLoading(false);
      const friendlyError = getAuthErrorMessage(error);
      setErrorMessage(friendlyError);
      toast.error(friendlyError);
    }
  };

  return (
    <Helmet title={tr('Forgot Password', 'استعادة كلمة المرور')}>
      <section className="auth__section">
        <div className="auth__container-wide">
          <motion.div 
            className="auth__card-split"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Side Showcase Banner */}
            <div 
              className="auth__banner-side"
              style={{ backgroundImage: `url(${bannerImg})` }}
            >
              <div className="auth__banner-overlay"></div>
              <div className="auth__banner-content">
                <div className="auth__banner-brand">
                  <h2>L'HABILLEUR</h2>
                  <p>{isAr ? 'أمان الحساب واستعادة كلمة المرور' : 'Account Security & Password Recovery'}</p>
                </div>

                <div className="auth__banner-features">
                  <div className="auth__feature-item">
                    <i className="ri-shield-keyhole-line"></i>
                    <span>{isAr ? 'تشفير آمن من الطرف للطرف' : 'Secure End-to-End Encryption'}</span>
                  </div>
                  <div className="auth__feature-item">
                    <i className="ri-mail-send-line"></i>
                    <span>{isAr ? 'إرسال فوري لرابط الاستعادة' : 'Instant Recovery Link Delivery'}</span>
                  </div>
                  <div className="auth__feature-item">
                    <i className="ri-lock-password-line"></i>
                    <span>{isAr ? 'حماية متقدمة لحسابك' : 'Safe Account Protection'}</span>
                  </div>
                </div>

                <div className="auth__banner-footer">
                  <i className="ri-shield-check-fill"></i>
                  <span>{isAr ? 'تحقّق آمن بتشفير SSL بقوة 256 بت' : '256-bit SSL encrypted verification'}</span>
                </div>
              </div>
            </div>

            {/* Form Side */}
            <div className="auth__form-side">
              {!isSubmitted ? (
                <>
                  <div className="auth__header-compact">
                    <h2>{isAr ? 'إعادة تعيين كلمة المرور' : 'Reset Password'}</h2>
                    <p>{isAr ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور' : "Enter your email and we'll send you a link to reset your password"}</p>
                  </div>

                  {errorMessage && (
                    <div className="auth__alert">
                      <i className="ri-error-warning-fill"></i>
                      <div>{errorMessage}</div>
                    </div>
                  )}

                  <form onSubmit={handleResetPassword} noValidate>
                    <div className="auth__form-group">
                      <label htmlFor="reset-email">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</label>
                      <div className="auth__input-wrapper">
                        <i className="ri-mail-line auth__input-icon"></i>
                        <input
                          id="reset-email"
                          type="email"
                          className="auth__input"
                          placeholder="name@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          autoFocus
                        />
                      </div>
                    </div>

                    <button type="submit" className="auth__submit-btn" disabled={loading}>
                      {loading ? (
                        <>
                          <i className="ri-loader-4-line ri-spin"></i> {isAr ? 'جاري الإرسال...' : 'Sending Link...'}
                        </>
                      ) : (
                        <>
                          {isAr ? 'إرسال رابط الاستعادة' : 'Send Reset Link'} <i className="ri-send-plane-fill"></i>
                        </>
                      )}
                    </button>

                    <div className="auth__footer-text">
                      {isAr ? 'تذكرت كلمة المرور؟' : 'Remember your password?'} <Link to="/login">{isAr ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}</Link>
                    </div>
                  </form>
                </>
              ) : (
                /* Success View */
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div 
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '50%',
                      background: '#ecfdf5',
                      color: '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 18px',
                      fontSize: '2rem'
                    }}
                  >
                    <i className="ri-mail-check-line"></i>
                  </div>

                  <h3 style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '8px' }}>
                    {isAr ? 'تفقد بريدك الإلكتروني' : 'Check Your Inbox'}
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '22px', lineHeight: 1.5 }}>
                    {isAr ? 'لقد أرسلنا رابط إعادة تعيين كلمة المرور إلى:' : 'We have sent a secure password reset link to:'} <br />
                    <strong style={{ color: '#1e293b' }}>{email}</strong>
                  </p>

                  <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '22px' }}>
                    {isAr ? 'لم يصلك البريد؟ تفقد مجلد الرسائل غير المرغوب فيها أو أعد الإرسال.' : "Didn't receive the email? Check your spam folder or click below to try again."}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button 
                      type="button" 
                      onClick={() => setIsSubmitted(false)}
                      className="auth__submit-btn"
                      style={{ background: '#f1f5f9', color: '#1e293b', boxShadow: 'none' }}
                    >
                      <i className="ri-refresh-line"></i> {isAr ? 'إعادة إرسال البريد' : 'Resend Email'}
                    </button>

                    <Link to="/login" style={{ textDecoration: 'none' }}>
                      <button type="button" className="auth__submit-btn">
                        {isAr ? 'العودة لتسجيل الدخول' : 'Back to Sign In'} <i className={`ri-arrow-${isAr ? 'left' : 'right'}-line`}></i>
                      </button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </Helmet>
  );
};

export default ForgotPassword;
