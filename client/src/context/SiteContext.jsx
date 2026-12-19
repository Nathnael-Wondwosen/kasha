import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';
import { FALLBACK_BOOTSTRAP } from '../data/fallbackData.js';
import { applyTheme } from '../theme/themeEngine.js';
import { DEFAULT_LOGO } from '../components/BrandLogo.jsx';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [bootstrap, setBootstrap] = useState(FALLBACK_BOOTSTRAP);
  const [apiConnected, setApiConnected] = useState(false);

  const refreshBootstrap = async () => {
    try {
      const data = await apiRequest('/api/public/bootstrap');
      if (data?.settings) {
        setBootstrap(data);
        applyTheme(data.settings.theme, { persist: true });
        const icon = document.querySelector('link[rel="icon"]');
        if (icon) icon.href = data.settings.logoUrl || DEFAULT_LOGO;
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    }
  };

  useEffect(() => {
    refreshBootstrap();
  }, []);

  return (
    <SiteContext.Provider
      value={{
        ...bootstrap,
        apiConnected,
        refreshBootstrap,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
