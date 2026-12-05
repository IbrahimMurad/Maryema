import { Link } from "react-router";

import { Icon } from "../../components/Icon";
import type { IconName } from "../../components/icons";
import { useLanguage } from "../../i18n/language";
import { useBump } from "../../lib/useBump";
import { useBagCount } from "../state/bag";
import type { ShopHandle } from "./shell";
import styles from "./TabBar.module.css";

type Tab = NonNullable<ShopHandle["tab"]>;

export function TabBar({ active }: { active?: Tab }) {
  const { t } = useLanguage();
  const count = useBagCount();
  const bump = useBump(count);
  const tabs: [Tab, string, IconName, string][] = [
    ["home", "/", "home", t.home],
    ["cats", "/categories", "grid", t.cats],
    ["saved", "/saved", "heart", t.saved],
    ["bag", "/bag", "bag", t.bag],
  ];

  return (
    <nav aria-label={t.mainNav} className={styles.bar}>
      <div className={styles.inner}>
        {tabs.map(([id, to, icon, label]) => {
          const on = active === id;
          return (
            <Link
              key={id}
              to={to}
              className={`mry-press ${styles.tab}`}
              aria-current={on ? "page" : undefined}
              data-on={on || undefined}
            >
              <span className={styles.mark} />
              <span className={styles.icon}>
                <Icon name={icon} />
                {id === "bag" && count > 0 && (
                  <span className={styles.badge} style={{ animation: bump }}>
                    {count}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
