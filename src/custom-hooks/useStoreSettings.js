import { useEffect, useState } from 'react';
import { getStoreSettings } from '../services/adminService';

/** Loads the storefront settings once (falls back to defaults while loading or on error). */
const useStoreSettings = () => {
  const [settings, setSettings] = useState({});
  useEffect(() => {
    let alive = true;
    getStoreSettings().then((s) => alive && setSettings(s)).catch(() => {});
    return () => { alive = false; };
  }, []);
  return settings;
};

export default useStoreSettings;
