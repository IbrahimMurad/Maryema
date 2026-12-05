import { useState } from "react";
import { useNavigate } from "react-router";

import { useCategories, useStoreInfo } from "../../api/catalog";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { prettyPhone } from "../../i18n/format";
import { useModal } from "../../lib/useModal";
import styles from "./Drawer.module.css";
import { SocialLinks } from "./SocialLinks";

/** The side menu: language, every section, store info and social links. */
export function Drawer({ onClose }: { onClose: () => void }) {
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const ref = useModal<HTMLElement>(onClose);
  const categories = useCategories().data ?? [];
  const store = useStoreInfo().data;
  const [open, setOpen] = useState<string | null>(null);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };
  const contact = [store?.whatsapp && `${t.whatsappLabel}: ⁦${prettyPhone(store.whatsapp)}⁩`, store?.hours || t.hours]
    .filter(Boolean)
    .join("\n");
  const info: [string, string, string][] = [
    ["about", t.about, t.aboutText],
    ["exchange", t.exchange, store?.exchange || t.exchangeText],
    ["contact", t.contact, contact],
  ];
  const hasSocial = !!(store?.instagram || store?.facebook || store?.tiktok);

  return (
    <div className={styles.layer}>
      <button type="button" className={styles.scrim} onClick={onClose} aria-label={t.close} tabIndex={-1} />
      <aside ref={ref} className={`mry-scroll ${styles.drawer}`} role="dialog" aria-modal="true" aria-label={t.menu}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <img src="/logo.svg" width={34} height={48} alt="" />
            <span>{t.brand}</span>
          </div>
          <button type="button" className={`mry-press ${styles.iconButton}`} onClick={onClose} aria-label={t.close} data-autofocus>
            <Icon name="close" />
          </button>
        </div>

        <div className={styles.group}>
          <span className={styles.label}>{t.language}</span>
          <div role="group" aria-label={t.language} className={styles.switch}>
            <button type="button" lang="ar" onClick={() => setLang("ar")} aria-pressed={lang === "ar"}>
              عربي
            </button>
            <button type="button" lang="en" onClick={() => setLang("en")} aria-pressed={lang === "en"}>
              English
            </button>
          </div>
        </div>

        <nav aria-label={t.cats} className={styles.list}>
          <span className={styles.label} style={{ marginBottom: 4 }}>
            {t.cats}
          </span>
          {categories.map((category) => (
            <button key={category.id} type="button" className={`mry-row ${styles.row}`} onClick={() => go(`/c/${category.slug}`)}>
              {category.name}
              <Icon name="chevron" size={18} />
            </button>
          ))}
          <button type="button" className={`mry-row ${styles.row}`} onClick={() => go("/new")}>
            {t.newIn}
            <Icon name="chevron" size={18} />
          </button>
        </nav>

        <div className={styles.list}>
          {info.map(([id, title, body]) => (
            <div key={id} className={styles.info}>
              <button
                type="button"
                className={styles.row}
                onClick={() => setOpen(open === id ? null : id)}
                aria-expanded={open === id}
              >
                {title}
                <span className="mry-rot" style={{ display: "inline-flex", transform: open === id ? "rotate(180deg)" : "none" }}>
                  <Icon name="chevronDown" size={18} />
                </span>
              </button>
              {open === id && <p className={styles.body}>{body}</p>}
            </div>
          ))}
        </div>

        {hasSocial && (
          <div className={styles.group} style={{ gap: 6 }}>
            <span className={styles.label}>{t.follow}</span>
            <div className={styles.social}>
              <SocialLinks store={store} className={styles.socialLink} />
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
