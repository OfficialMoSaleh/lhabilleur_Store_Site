import React, { useState, useEffect } from 'react';
import useLanguage from '../../custom-hooks/useLanguage';

const LiveClock = () => {
  const { t, lang } = useLanguage();
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  useEffect(() => {
    const update = () =>
      setCurrentTime(
        new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [lang]);

  return (
    <span>
      {t('admin_clock')}: {currentTime}
    </span>
  );
};

export default LiveClock;
