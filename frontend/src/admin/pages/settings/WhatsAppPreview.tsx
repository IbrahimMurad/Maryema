import { prettyPhone } from "../../../i18n/format";
import { type Draft, sampleOrder } from "./rules";
import styles from "./Settings.module.css";

/** The order chat as the owner will see it, changing with each keystroke. */
export function WhatsAppPreview({ draft }: { draft: Draft }) {
  return (
    <aside aria-label="معاينة رسالة واتساب" className={styles.aside}>
      <div className={styles.phone}>
        <div className={styles.chatHead}>
          <span className={styles.avatar}>
            <img src="/logo.svg" width={20} height={28} alt="" />
          </span>
          <span className={styles.who}>
            <b>{draft.name_ar.trim() || "مريمة"}</b>
            <span dir="ltr">{prettyPhone(draft.whatsapp) || "—"}</span>
          </span>
        </div>
        <div className={styles.chat}>
          <span className={styles.sample}>مثال لرسالة طلب من عميلة</span>
          <p className={styles.bubble}>{sampleOrder(draft.greeting_ar)}</p>
        </div>
        <p className={styles.foot}>الرسالة دي بتوصل لما العميلة تضغط «ابعتي الطلب على واتساب» في المتجر.</p>
      </div>
    </aside>
  );
}
