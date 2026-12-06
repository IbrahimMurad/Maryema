import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { type CardProps, FIELD_IDS } from "./rules";
import styles from "./Settings.module.css";

/** The store's name, as the shop's header and the order chat show it. */
export function StoreCard({ draft, set, errors }: CardProps) {
  return (
    <div className={panel.panel}>
      <h2 className={panel.title}>بيانات المتجر</h2>
      <div className={styles.names}>
        <Field id={FIELD_IDS.name_ar} label="اسم المتجر بالعربي" required error={errors.name_ar}>
          {(aria) => (
            <input
              {...aria}
              className={form.input}
              value={draft.name_ar}
              onChange={(event) => set({ name_ar: event.target.value })}
              aria-required="true"
              maxLength={80}
            />
          )}
        </Field>
        <Field id={FIELD_IDS.name_en} label="اسم المتجر بالإنجليزي" required error={errors.name_en}>
          {(aria) => (
            <input
              {...aria}
              className={form.input}
              dir="ltr"
              lang="en"
              value={draft.name_en}
              onChange={(event) => set({ name_en: event.target.value })}
              aria-required="true"
              maxLength={80}
            />
          )}
        </Field>
      </div>
    </div>
  );
}
