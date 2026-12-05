import { createContext, useContext, useState } from 'react';
import { DICTIONARY } from '../data/i18n.js';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('kasha_lang') || 'en');

  const switchLang = (nextLang) => {
    setLang(nextLang);
    localStorage.setItem('kasha_lang', nextLang);
  };

  const t = DICTIONARY[lang] || DICTIONARY.en;

  return (
    <I18nContext.Provider value={{ lang, switchLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
