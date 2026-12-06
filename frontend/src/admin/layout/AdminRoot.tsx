import { useMemo } from "react";
import { Outlet, ScrollRestoration } from "react-router";

import { ToastProvider, ToastView } from "../../components/toast/Toast";
import { DocumentLanguage } from "../../i18n/DocumentLanguage";
import { LanguageContext } from "../../i18n/language";
import { ar } from "../../i18n/shop-strings";

/** Everything under /admin: Arabic and right to left whatever language the
 * shop was last viewed in, with the admin's longer-lived toast. */
export function AdminRoot() {
  const arabic = useMemo(() => ({ lang: "ar" as const, t: ar, setLang: () => {} }), []);
  return (
    <LanguageContext.Provider value={arabic}>
      <ToastProvider duration={3600}>
        <DocumentLanguage />
        <Outlet />
        <ToastView bottom={24} />
        <ScrollRestoration />
      </ToastProvider>
    </LanguageContext.Provider>
  );
}
