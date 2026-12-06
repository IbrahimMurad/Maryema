import { Link, useNavigate } from "react-router";

import { useStoreInfo } from "../../../api/catalog";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { IconName } from "../../../components/icons";
import { useToast } from "../../../components/toast/context";
import { prettyPhone } from "../../../i18n/format";
import panel from "../../components/panel.module.css";
import styles from "./Dashboard.module.css";

const SHORTCUTS: { label: string; icon: IconName; to: string; state?: object }[] = [
  { label: "إضافة منتج جديد", icon: "plus", to: "/admin/products/new" },
  { label: "إضافة قسم", icon: "layers", to: "/admin/categories", state: { add: true } },
  { label: "تعديل رقم واتساب الطلبات", icon: "whatsapp", to: "/admin/settings", state: { focus: "whatsapp" } },
];

export function Shortcuts() {
  return (
    <div className={`${panel.panel} ${styles.shortcuts}`}>
      <h2 className={panel.title}>اختصارات</h2>
      {SHORTCUTS.map((shortcut) => (
        <Link key={shortcut.label} to={shortcut.to} state={shortcut.state} className={`mry-row ${styles.shortcut}`}>
          <span className={styles.shortcutIcon}>
            <Icon name={shortcut.icon} size={20} />
          </span>
          <span className={styles.label}>{shortcut.label}</span>
          <Icon name="chevron" size={18} />
        </Link>
      ))}
    </div>
  );
}

/** Where orders arrive, and that Phase 1 takes cash on delivery. */
export function WhatsAppCard() {
  const store = useStoreInfo();
  const toast = useToast();
  const navigate = useNavigate();

  const copy = () =>
    navigator.clipboard.writeText(`${window.location.origin}/`).then(
      () => toast({ text: "اتنسخ رابط المتجر" }),
      () => toast({ text: "مقدرناش ننسخ الرابط" }),
    );

  return (
    <div className={`${panel.panel} ${styles.wa}`}>
      <span className={styles.waKicker}>
        <Icon name="whatsapp" size={20} />
        الطلبات بتوصل على
      </span>
      <span dir="ltr" className={styles.waNumber}>
        {store.data ? prettyPhone(store.data.whatsapp) || "—" : "…"}
      </span>
      <p>مفيش دفع أونلاين في المرحلة دي: العميلة بتبعت الطلب على واتساب وبتدفع كاش عند الاستلام.</p>
      <div className={styles.waActions}>
        <Button height={40} className={styles.waCopy} onClick={copy}>
          <Icon name="copy" size={16} />
          نسخ رابط المتجر
        </Button>
        <Button
          height={40}
          className={styles.waChange}
          onClick={() => navigate("/admin/settings", { state: { focus: "whatsapp" } })}
        >
          تغيير الرقم
        </Button>
      </div>
    </div>
  );
}
