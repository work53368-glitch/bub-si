import React, { createContext, useContext, useEffect, useState } from "react";
import arLocale from "../locales/ar.json";
import enLocale from "../locales/en.json";

const STORAGE_KEY = "site_language";
const LOCALES = {
  ar: arLocale,
  en: enLocale,
};

function getNested(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

const LanguageContext = createContext({
  language: "ar",
  dir: "rtl",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key) => getNested(arLocale, key) ?? key,
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const dir = language === "en" ? "ltr" : "rtl";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  const setLanguage = (lang) => {
    setLanguageState(lang === "en" ? "en" : "ar");
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "ar" ? "en" : "ar"));
  };

  const t = (key) => {
    const activeLocale = LOCALES[language] || arLocale;
    return getNested(activeLocale, key) ?? getNested(arLocale, key) ?? key;
  };

  return (
    <LanguageContext.Provider
      value={{ language, dir, setLanguage, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
