import { Icon } from "../../../components/Icon";
import type { IconName } from "../../../components/icons";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { type CardProps, FIELD_IDS } from "./rules";
import styles from "./Settings.module.css";

const LINKS: { key: "instagram" | "facebook" | "tiktok"; label: string; icon: IconName; placeholder: string }[] = [
  { key: "instagram", label: "إنستجرام", icon: "instagram", placeholder: "https://instagram.com/..." },
  { key: "facebook", label: "فيسبوك", icon: "facebook", placeholder: "https://facebook.com/..." },
  { key: "tiktok", label: "تيك توك", icon: "tiktok", placeholder: "https://tiktok.com/@..." },
];

/** The links in the shop's footer; an empty one isn't shown. */
export function SocialCard({ draft, set, errors }: CardProps) {
  return (
    <div className={`${panel.panel} ${styles.social}`}>
      <h2 className={panel.title}>
        السوشيال ميديا <span className={styles.titleNote}>(اختياري)</span>
      </h2>
      {LINKS.map((link) => (
        <Field
          key={link.key}
          id={FIELD_IDS[link.key]}
          label={
            <>
              <Icon name={link.icon} size={18} />
              {link.label}
            </>
          }
          error={errors[link.key]}
        >
          {(aria) => (
            <input
              {...aria}
              type="url"
              dir="ltr"
              className={`${form.input} ${styles.url}`}
              value={draft[link.key]}
              onChange={(event) => set({ [link.key]: event.target.value })}
              placeholder={link.placeholder}
              maxLength={200}
            />
          )}
        </Field>
      ))}
    </div>
  );
}
