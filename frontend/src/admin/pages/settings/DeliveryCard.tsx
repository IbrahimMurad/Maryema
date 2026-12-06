import { useState } from "react";

import { Icon } from "../../../components/Icon";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { LangTabs } from "./LangTabs";
import type { CardProps, Draft, Lang } from "./rules";
import styles from "./Settings.module.css";

type Text = "delivery" | "exchange" | "hours";

/** What the shop's product pages and contact page promise. */
export function DeliveryCard({ draft, set }: CardProps) {
  const [lang, setLang] = useState<Lang>("ar");

  // The same three fields, in the chosen language.
  const text = (name: Text) => {
    const key: keyof Draft = `${name}_${lang}`;
    return {
      value: draft[key],
      onChange: (event: { target: { value: string } }) => set({ [key]: event.target.value }),
      dir: lang === "ar" ? "rtl" : "ltr",
      lang,
    };
  };

  return (
    <div className={panel.panel}>
      <div className={styles.spread}>
        <h2 className={`${panel.title} ${styles.iconTitle}`}>
          <Icon name="truck" size={22} />
          التوصيل والاستبدال
        </h2>
        <LangTabs label="لغة النصوص" value={lang} onChange={setLang} />
      </div>
      <Field id="adm-s-del" label="ملاحظة التوصيل">
        {(aria) => <textarea {...aria} className={form.input} rows={2} maxLength={600} {...text("delivery")} />}
      </Field>
      <Field id="adm-s-ex" label="سياسة الاستبدال">
        {(aria) => <textarea {...aria} className={form.input} rows={2} maxLength={600} {...text("exchange")} />}
      </Field>
      <Field id="adm-s-hours" label="مواعيد الرد">
        {(aria) => <input {...aria} className={form.input} maxLength={120} {...text("hours")} />}
      </Field>
    </div>
  );
}
