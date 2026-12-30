import { createContext, useContext, useEffect, useMemo } from 'react';

import { LANGUAGES, findById } from '../content/index.js';
import { navigate, pathFor, useRoute } from '../lib/route.js';
import { translations } from './translations.js';

const LanguageContext = createContext(null);

/**
 * Holds the current language, which comes from the address (/en/ or /ar/), and keeps
 * <html lang dir> and the tab title in step with it.
 */
export function LanguageProvider({ children }) {
  const { language, page } = useRoute();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = findById(LANGUAGES, language).direction;
    document.title = translations[language].documentTitle;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      isArabic: language === 'ar',
      text: translations[language],
      // The same page in the other language.
      toggleLanguage: () => navigate(pathFor({ language: language === 'ar' ? 'en' : 'ar', page })),
    }),
    [language, page],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Gives a component { language, isArabic, text, toggleLanguage }. */
export const useLanguage = () => useContext(LanguageContext);
