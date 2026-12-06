import type { ProductList } from "../../api/products";
import type { Status } from "../../api/types";
import { STATUS_LABELS } from "../../lib/status";
import styles from "./Products.module.css";

const TABS: { status: Status | null; label: string }[] = [
  { status: null, label: "الكل" },
  ...(["published", "draft", "archived"] as const).map((status) => ({ status, label: STATUS_LABELS[status] })),
];

type Props = { status: Status | null; counts?: ProductList["counts"]; onChange: (status: Status | null) => void };

export function StatusTabs({ status, counts, onChange }: Props) {
  return (
    <div role="tablist" aria-label="حالة المنتج" className={`mry-scroll ${styles.tabs}`}>
      {TABS.map((tab) => (
        <button
          key={tab.label}
          type="button"
          role="tab"
          aria-selected={status === tab.status}
          className={`mry-press ${styles.tab}`}
          onClick={() => onChange(tab.status)}
        >
          {tab.label}
          <span className={styles.tabCount}>{counts ? counts[tab.status ?? "all"] : "…"}</span>
        </button>
      ))}
    </div>
  );
}
