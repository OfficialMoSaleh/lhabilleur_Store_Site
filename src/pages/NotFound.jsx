import React from 'react';
import { Link } from 'react-router-dom';
import useLanguage from '../custom-hooks/useLanguage';

const NotFound = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  return (
    <div className="d-flex flex-column justify-content-center align-items-center vh-100 text-center">
      <h1 className="display-1">404</h1>
      <h2 className="mb-4">{isAr ? 'الصفحة غير موجودة' : 'Page Not Found'}</h2>
      <p className="lead">
        {isAr ? 'عذراً، الصفحة التي تبحث عنها غير موجودة.' : 'Sorry, the page you are looking for does not exist.'}
      </p>
      <Link to="/" className="btn btn-primary">
        {isAr ? 'العودة للرئيسية' : 'Go to Home'}
      </Link>
    </div>
  );
};

export default NotFound;
