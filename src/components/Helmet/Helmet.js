import React, { useEffect } from 'react';
import useLanguage from '../../custom-hooks/useLanguage';

const Helmet = (props) => {
  const { t } = useLanguage();
  const brand = t('brand_name');

  useEffect(() => {
    const title = String(props.title || '');
    // Pages that already include a "| Brand" suffix keep their own title.
    document.title = title.includes('|') ? title : `${title} | ${brand}`;
  }, [props.title, brand]);

  return <div className="w-100">{props.children}</div>;
};

export default Helmet;
