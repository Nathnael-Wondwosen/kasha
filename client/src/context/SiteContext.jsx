import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';
import { FALLBACK_BOOTSTRAP } from '../data/fallbackData.js';
import { applyTheme } from '../theme/themeEngine.js';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [bootstrap, setBootstrap] = useState(FALLBACK_BOOTSTRAP);
  const [apiConnected, setApiConnected] = useState(false);
  const [rfqOpen, setRfqOpen] = useState(false);
  const [rfqProduct, setRfqProduct] = useState(null);

  const refreshBootstrap = async () => {
    try {
      const data = await apiRequest('/api/public/bootstrap');
      if (data?.settings) {
        setBootstrap(data);
        applyTheme(data.settings.theme, { persist: true });
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    }
  };

  useEffect(() => {
    refreshBootstrap();
  }, []);

  const openRfq = (product = null) => {
    setRfqProduct(product);
    setRfqOpen(true);
  };

  const closeRfq = () => {
    setRfqOpen(false);
    setRfqProduct(null);
  };

  return (
    <SiteContext.Provider
      value={{
        ...bootstrap,
        apiConnected,
        refreshBootstrap,
        rfqOpen,
        rfqProduct,
        openRfq,
        closeRfq,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
