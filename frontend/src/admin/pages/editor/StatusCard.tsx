import type { Status } from "../../api/types";
import panel from "../../components/panel.module.css";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

const STATUSES: { status: Status; label: string; help: string }[] = [
  { status: "draft", label: "مسودة", help: "مش ظاهر في المتجر، للتجهيز والمراجعة." },
  { status: "published", label: "منشور", help: "ظاهر للعميلات ويقدروا يطلبوه." },
  { status: "archived", label: "مؤرشف", help: "مخفي من المتجر وبياناته محفوظة." },
];

export function StatusCard({ draft, set }: Omit<CardProps, "errors">) {
  return (
    <div className={panel.panel}>
      <h2 id="adm-st-l" className={panel.title}>
        الحالة
      </h2>
      <div role="radiogroup" aria-labelledby="adm-st-l" className={styles.statuses}>
        {STATUSES.map((option) => (
          <button
            key={option.status}
            type="button"
            role="radio"
            aria-checked={draft.status === option.status}
            onClick={() => set({ status: option.status })}
            className={`mry-press ${styles.status}`}
          >
            <span>
              <span className={styles.radio} />
              {option.label}
            </span>
            <span>{option.help}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
