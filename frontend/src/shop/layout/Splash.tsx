import { useEffect, useState } from "react";

import { useCategories } from "../../api/catalog";
import { useLanguage } from "../../i18n/language";
import styles from "./Splash.module.css";

const SEEN_KEY = "mry-splash";
const MIN_MS = 1200;

function seen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

/** The bobbing logo, once per visit, while the catalog loads (at least 1.2 s). */
export function Splash() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(() => !seen());
  const [waited, setWaited] = useState(false);
  const categories = useCategories();
  const ready = waited && !categories.isPending;

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setWaited(true), MIN_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!ready || !visible) return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* shown again next time: harmless */
    }
    const timer = window.setTimeout(() => setVisible(false), 0);
    return () => window.clearTimeout(timer);
  }, [ready, visible]);

  if (!visible) return null;
  return (
    <div role="status" className={styles.splash}>
      <img src="/logo.svg" width={112} height={160} alt="" className={styles.logo} />
      <div className={styles.names}>
        <span lang="ar" className={styles.ar}>
          مريمة
        </span>
        <span lang="en" className={styles.en}>
          Maryema
        </span>
      </div>
      <div className={styles.loader}>
        {t.loader}
        <span className={styles.dots}>
          <span />
          <span />
          <span />
        </span>
      </div>
      <p className={styles.tagline}>{t.tagline}</p>
    </div>
  );
}
