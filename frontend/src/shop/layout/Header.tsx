import type { ReactNode } from "react";
import { useNavigate } from "react-router";

import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { pieces } from "../../i18n/format";
import { useBump } from "../../lib/useBump";
import { useBagCount } from "../state/bag";
import styles from "./Header.module.css";
import { useShell } from "./shell";
import { useBack } from "./useBack";

type Props =
  /** Home and the sent screen: menu, logo, search. */
  | { variant: "brand" }
  /** Tab screens: menu, title, search. */
  | { variant: "tab"; title: string }
  /** Pages you came into: back, title, and the bag on browsing pages. */
  | { variant: "back"; title: string; bag?: boolean }
  /** The search page: back and the search field. */
  | { variant: "search"; children: ReactNode };

export function Header(props: Props) {
  const { t } = useLanguage();
  const { openDrawer } = useShell();
  const navigate = useNavigate();
  const back = useBack();
  const withBack = props.variant === "back" || props.variant === "search";

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {withBack ? (
          <IconButton label={t.back} icon="back" onClick={back} />
        ) : (
          <IconButton label={t.menu} icon="menu" onClick={openDrawer} />
        )}

        {props.variant === "brand" && (
          <div className={styles.brand}>
            <img src="/logo.svg" width={25} height={36} alt="" />
            <span>{t.brand}</span>
          </div>
        )}
        {(props.variant === "tab" || props.variant === "back") && <h1 className={styles.title}>{props.title}</h1>}
        {props.variant === "search" && props.children}

        {props.variant === "back" && props.bag && <BagButton />}
        {(props.variant === "brand" || props.variant === "tab") && (
          <IconButton label={t.search} icon="search" onClick={() => navigate("/search")} />
        )}
        {props.variant === "search" && <span className={styles.spacer} />}
      </div>
    </header>
  );
}

function IconButton({ label, icon, onClick }: { label: string; icon: "back" | "menu" | "search"; onClick: () => void }) {
  return (
    <button type="button" className={`mry-press ${styles.iconButton}`} onClick={onClick} aria-label={label}>
      <Icon name={icon} />
    </button>
  );
}

function BagButton() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const count = useBagCount();
  const bump = useBump(count);
  return (
    <button
      type="button"
      className={`mry-press ${styles.iconButton}`}
      onClick={() => navigate("/bag")}
      aria-label={`${t.bag} (${pieces(count, lang)})`}
    >
      <Icon name="bag" />
      {count > 0 && (
        <span className={styles.badge} style={{ animation: bump }}>
          {count}
        </span>
      )}
    </button>
  );
}
