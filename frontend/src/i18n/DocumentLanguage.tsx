import { useEffect } from "react";

import { useLanguage } from "./language";

/** Puts the language on screen into <html lang dir>. Each layout renders one
 * inside its own language: the shop's choice, or the admin's fixed Arabic. */
export function DocumentLanguage() {
  const { lang } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return null;
}
