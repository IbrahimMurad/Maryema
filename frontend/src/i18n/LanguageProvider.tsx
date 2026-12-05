import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { LanguageContext, type Lang } from "./language";
import { ar, en } from "./shop-strings";

const STORAGE_KEY = "mry-lang";

function initialLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "ar";
  } catch {
    return "ar"; // storage blocked (private mode): Arabic, the store's language
  }
}

/** Arabic by default; the choice is remembered and drives <html lang dir>. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* not remembered, still switched */
    }
  }, []);

  const value = useMemo(() => ({ lang, t: lang === "en" ? en : ar, setLang }), [lang, setLang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
