import { useState } from "react";

import { Button } from "../../../components/Button";
import button from "../../../components/Button.module.css";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { LangTabs } from "./LangTabs";
import { type CardProps, DEFAULT_GREETING, digits, FIELD_IDS, type Lang } from "./rules";
import styles from "./Settings.module.css";

/** Where orders arrive, a way to try the link, and how each order opens. */
export function WhatsAppCard({ draft, set, errors }: CardProps) {
  const toast = useToast();
  const [lang, setLang] = useState<Lang>("ar");
  const link = `https://wa.me/${draft.whatsapp}`;
  const greeting = lang === "ar" ? draft.greeting_ar : draft.greeting_en;

  const copy = () =>
    navigator.clipboard.writeText(link).then(
      () => toast({ text: "اتنسخ رابط الطلب" }),
      () => toast({ text: "مقدرناش ننسخ الرابط" }),
    );

  return (
    <div className={panel.panel}>
      <h2 className={`${panel.title} ${styles.iconTitle}`}>
        <Icon name="whatsapp" size={22} />
        الطلب على واتساب
      </h2>

      <Field
        id={FIELD_IDS.whatsapp}
        label="رقم واتساب الطلبات"
        required
        error={errors.whatsapp}
        hint="بكود الدولة ومن غير + أو مسافات، مثال: 201012345678"
      >
        {(aria) => (
          <input
            {...aria}
            type="tel"
            inputMode="numeric"
            dir="ltr"
            autoComplete="off"
            className={`${form.input} ${styles.number}`}
            value={draft.whatsapp}
            onChange={(event) => set({ whatsapp: digits(event.target.value) })}
            placeholder="201012345678"
            aria-required="true"
          />
        )}
      </Field>

      <div className={styles.link}>
        <Icon name="send" size={18} />
        <span dir="ltr" className={styles.linkText}>
          wa.me/{draft.whatsapp || "…"}
        </span>
        <div className={styles.linkActions}>
          <Button variant="outline" height={40} className={styles.linkButton} onClick={copy}>
            <Icon name="copy" size={16} />
            نسخ
          </Button>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className={`mry-press ${button.button} ${button.outline} ${styles.linkButton}`}
            data-small
          >
            <Icon name="external" size={16} />
            تجربة
          </a>
        </div>
      </div>

      <div className={form.field}>
        <div className={styles.spread}>
          <label id="adm-s-greet-l" htmlFor="adm-s-greet" className={form.label}>
            أول سطر في رسالة الطلب
          </label>
          <LangTabs labelledBy="adm-s-greet-l" value={lang} onChange={setLang} />
        </div>
        <input
          id="adm-s-greet"
          className={form.input}
          dir={lang === "ar" ? "rtl" : "ltr"}
          lang={lang}
          value={greeting}
          onChange={(event) => set(lang === "ar" ? { greeting_ar: event.target.value } : { greeting_en: event.target.value })}
          placeholder={lang === "ar" ? DEFAULT_GREETING : "Hello, I'd like to order:"}
          maxLength={80}
          aria-describedby="adm-s-greet-h"
        />
        <span id="adm-s-greet-h" className={form.hint}>
          بيتكتب أوتوماتيك قبل القطع اللي العميلة اختارتها.
        </span>
      </div>
    </div>
  );
}
