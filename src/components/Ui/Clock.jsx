import React from "react";
import { useState, useEffect } from "react";
import "../../styles/clock.css";
import useLanguage from "../../custom-hooks/useLanguage";

const Clock = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [days, setDays] = useState();
  const [hours, setHours] = useState();
  const [minutes, setMinutes] = useState();
  const [seconds, setSeconds] = useState();

  useEffect(() => {
    const destination = new Date("Dec 25, 2026").getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const different = destination - now;
      if (different <= 0) {
        setDays(0);
        setHours(0);
        setMinutes(0);
        setSeconds(0);
        return;
      }

      const d = Math.floor(different / (1000 * 60 * 60 * 24));
      const h = Math.floor((different % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((different % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((different % (1000 * 60)) / 1000);

      setDays(d);
      setHours(h);
      setMinutes(m);
      setSeconds(s);
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="clock__wrapper d-flex align-items-center gap-3">
      <div className="clock__data d-flex align-items-center gap-3">
        <div className="text-center">
          <div className="text-white fs-3 mb-2 fw-bold">{days ?? 0}</div>
          <h5 className="text-white fs-6">{isAr ? 'أيام' : 'Days'}</h5>
        </div>
        <span className="text-white fs-3">:</span>
      </div>

      <div className="clock__data d-flex align-items-center gap-3">
        <div className="text-center">
          <div className="text-white fs-3 mb-2 fw-bold">{hours ?? 0}</div>
          <h5 className="text-white fs-6">{isAr ? 'ساعات' : 'Hours'}</h5>
        </div>
        <span className="text-white fs-3">:</span>
      </div>

      <div className="clock__data d-flex align-items-center gap-3">
        <div className="text-center">
          <div className="text-white fs-3 mb-2 fw-bold">{minutes ?? 0}</div>
          <h5 className="text-white fs-6">{isAr ? 'دقائق' : 'Minutes'}</h5>
        </div>
        <span className="text-white fs-3">:</span>
      </div>

      <div className="clock__data d-flex align-items-center gap-3">
        <div className="text-center">
          <div className="text-white fs-3 mb-2 fw-bold">{seconds ?? 0}</div>
          <h5 className="text-white fs-6">{isAr ? 'ثواني' : 'Seconds'}</h5>
        </div>
      </div>
    </div>
  );
};

export default Clock;
