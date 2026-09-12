import { useEffect, useState } from 'react';
import { fetchShopSettings, DEFAULT_SHOP_SETTINGS } from '../firebase/settings';

export function useShopSettings() {
  const [settings, setSettings] = useState(DEFAULT_SHOP_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchShopSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {
        if (active) setError('Could not load shop information.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { settings, loading, error };
}