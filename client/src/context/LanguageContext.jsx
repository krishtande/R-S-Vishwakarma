import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { locales, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../locales';

const STORAGE_KEY = 'rs_vishwakarma_lang';

const LanguageContext = createContext({
  language: DEFAULT_LANGUAGE,
  isHindi: false,
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (path) => path,
});

const getNestedValue = (obj, path) => {
  if (!obj || typeof path !== 'string') return undefined;
  return path.split('.').reduce((acc, part) => {
    if (acc && Object.prototype.hasOwnProperty.call(acc, part)) {
      return acc[part];
    }
    return undefined;
  }, obj);
};

const readStoredLanguage = () => {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions (e.g. private browsing)
  }
  return DEFAULT_LANGUAGE;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(readStoredLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLang) => {
    if (SUPPORTED_LANGUAGES.includes(nextLang)) {
      setLanguageState(nextLang);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  const t = useCallback(
    (path, varsOrFallback) => {
      let value = getNestedValue(locales[language], path);
      if (value === undefined) {
        value = getNestedValue(locales.en, path);
      }

      if (value === undefined) {
        if (typeof varsOrFallback === 'string') return varsOrFallback;
        if (varsOrFallback && typeof varsOrFallback.fallback === 'string') {
          value = varsOrFallback.fallback;
        } else {
          return path;
        }
      }

      if (typeof value === 'string' && varsOrFallback && typeof varsOrFallback === 'object') {
        return value.replace(/\{(\w+)\}/g, (match, token) =>
          varsOrFallback[token] !== undefined ? String(varsOrFallback[token]) : match
        );
      }

      return value;
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isHindi: language === 'hi',
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;
