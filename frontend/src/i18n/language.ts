import { createContext, useContext } from "react";

import type { Strings } from "./shop-strings";

export type Lang = "ar" | "en";

export type LanguageContextValue = {
  lang: Lang;
  t: Strings;
  setLang: (lang: Lang) => void;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage needs a <LanguageProvider> above it");
  return value;
}
