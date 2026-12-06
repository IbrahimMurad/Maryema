import { useCallback, useMemo, useState } from "react";
import { Outlet, ScrollRestoration, useMatches } from "react-router";

import { Drawer } from "./Drawer";
import { ShellContext, type ShopHandle } from "./shell";
import styles from "./ShopLayout.module.css";
import { Splash } from "./Splash";
import { TabBar } from "./TabBar";
import { ToastProvider, ToastView } from "../../components/toast/Toast";
import { DocumentLanguage } from "../../i18n/DocumentLanguage";

/** Every shop page: the page itself, the tab bar, the drawer and the toast. */
export function ShopLayout() {
  const matches = useMatches();
  const handle = (matches[matches.length - 1]?.handle ?? {}) as ShopHandle;
  const [drawer, setDrawer] = useState(false);
  const openDrawer = useCallback(() => setDrawer(true), []);
  const shell = useMemo(() => ({ openDrawer }), [openDrawer]);
  const toastBottom = handle.bottom === "nav" ? 76 : handle.bottom === "cta" ? 92 : 24;

  return (
    <ShellContext.Provider value={shell}>
      <ToastProvider>
        <DocumentLanguage />
        <div className={styles.app} data-bottom={handle.bottom}>
          <Outlet />
        </div>
        {handle.bottom === "nav" && <TabBar active={handle.tab} />}
        {drawer && <Drawer onClose={() => setDrawer(false)} />}
        <ToastView bottom={toastBottom} />
        <Splash />
        <ScrollRestoration />
      </ToastProvider>
    </ShellContext.Provider>
  );
}
