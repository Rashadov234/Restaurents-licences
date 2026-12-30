import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { translations } from './translations.js';

const LanguageContext = createContext(null);

/** Holds the current language and keeps <html lang dir> in step with it. */
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      isArabic: language === 'ar',
      text: translations[language],
      toggleLanguage: () => setLanguage((current) => (current === 'ar' ? 'en' : 'ar')),
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Gives a component { language, isArabic, text, toggleLanguage }. */
export const useLanguage = () => useContext(LanguageContext);
