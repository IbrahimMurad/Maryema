import { useState } from "react";

import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

const DESCRIPTION = {
  ar: { label: "عربي", dir: "rtl", placeholder: "الخامة، القصة، الطول، وأي تفاصيل تساعد العميلة تختار." },
  en: { label: "English", dir: "ltr", placeholder: "Fabric, cut, length and anything that helps her choose." },
} as const;

/** The names in both languages, and the description with a tab for each. */
export function BasicsCard({ draft, set, errors }: CardProps) {
  const [tab, setTab] = useState<"ar" | "en">("ar");
  const description = tab === "ar" ? draft.descAr : draft.descEn;

  return (
    <div className={panel.panel}>
      <h2 className={panel.title}>البيانات الأساسية</h2>
      <div className={form.row}>
        <Field id="adm-ar" label="الاسم بالعربي" required error={errors.ar}>
          {(aria) => (
            <input
              {...aria}
              className={form.input}
              value={draft.nameAr}
              onChange={(event) => set({ nameAr: event.target.value })}
              placeholder="مثال: عباية كريب بأكمام واسعة"
              aria-required="true"
              maxLength={120}
            />
          )}
        </Field>
        <Field id="adm-en" label="الاسم بالإنجليزي" required error={errors.en}>
          {(aria) => (
            <input
              {...aria}
              className={form.input}
              dir="ltr"
              lang="en"
              value={draft.nameEn}
              onChange={(event) => set({ nameEn: event.target.value })}
              placeholder="e.g. Wide-sleeve crepe abaya"
              aria-required="true"
              maxLength={120}
            />
          )}
        </Field>
      </div>

      <div className={form.field} style={{ gap: 8 }}>
        <div className={styles.spread}>
          <span id="adm-desc-l" className={form.label}>
            الوصف
          </span>
          <div role="tablist" aria-labelledby="adm-desc-l" className={form.segments}>
            {(["ar", "en"] as const).map((key) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
                {DESCRIPTION[key].label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          className={form.input}
          rows={4}
          maxLength={600}
          dir={DESCRIPTION[tab].dir}
          lang={tab}
          value={description}
          onChange={(event) => set(tab === "ar" ? { descAr: event.target.value } : { descEn: event.target.value })}
          aria-labelledby="adm-desc-l"
          placeholder={DESCRIPTION[tab].placeholder}
        />
        <span className={form.hint}>{`${description.length} / 600 حرف`}</span>
      </div>
    </div>
  );
}
