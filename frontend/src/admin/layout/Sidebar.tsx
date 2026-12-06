import { NavLink } from "react-router";

import { Icon } from "../../components/Icon";
import type { IconName } from "../../components/icons";
import { useToast } from "../../components/toast/context";
import { type Owner, useLogout } from "../api/auth";
import { useDashboard } from "../api/dashboard";
import styles from "./Sidebar.module.css";

const SECTIONS: { to: string; label: string; icon: IconName; end?: boolean; counted?: boolean }[] = [
  { to: "/admin", label: "الرئيسية", icon: "dashboard", end: true },
  { to: "/admin/products", label: "المنتجات", icon: "box", counted: true },
  { to: "/admin/categories", label: "الأقسام", icon: "layers" },
  { to: "/admin/options", label: "الألوان والمقاسات", icon: "palette" },
  { to: "/admin/attributes", label: "الخصائص", icon: "tag" },
  { to: "/admin/settings", label: "إعدادات المتجر", icon: "settings" },
];

/** The brand, the admin's sections, the shop, and who is signed in. */
export function Sidebar({ owner }: { owner: Owner }) {
  const logout = useLogout();
  const toast = useToast();
  const active = useDashboard().data?.active_products;

  const signOut = () =>
    logout.mutate(undefined, {
      onSuccess: () => toast({ text: "تم تسجيل الخروج" }),
      onError: () => toast({ text: "مقدرناش نسجل الخروج. جربي تاني." }),
    });

  return (
    <aside className={styles.aside}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <img src="/logo.svg" width={28} height={40} alt="" />
          <div>
            <span className={styles.name}>مريمة</span>
            <span className={styles.sub}>لوحة التحكم</span>
          </div>
        </div>

        <nav aria-label="أقسام لوحة التحكم">
          <ul role="list" className={styles.nav}>
            {SECTIONS.map((section) => (
              <li key={section.to}>
                <NavLink to={section.to} end={section.end} className={`mry-press ${styles.link}`}>
                  <span className={styles.icon}>
                    <Icon name={section.icon} size={20} />
                  </span>
                  <span className={styles.label}>{section.label}</span>
                  {section.counted && active !== undefined && (
                    <span className={styles.count} aria-label={`${active} منتج`}>
                      {active}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.foot}>
          <a href="/" target="_blank" rel="noopener" className={`mry-press ${styles.shop}`}>
            <Icon name="external" size={20} />
            عرض المتجر
          </a>
          <div className={styles.owner}>
            <span className={styles.avatar}>
              <Icon name="user" size={18} />
            </span>
            <span className={styles.who}>
              <span className={styles.role}>حساب الإدارة</span>
              <span dir="ltr" className={styles.email}>
                {owner.email}
              </span>
            </span>
          </div>
          <button type="button" className={`mry-press ${styles.logout}`} onClick={signOut} disabled={logout.isPending}>
            <Icon name="logout" size={20} />
            تسجيل الخروج
          </button>
        </div>
      </div>
    </aside>
  );
}
