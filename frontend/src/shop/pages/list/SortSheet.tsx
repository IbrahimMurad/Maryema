import type { Sort } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { Sheet } from "../../layout/Sheet";
import styles from "./sheets.module.css";
import { useSortLabels } from "./sortLabels";

export function SortSheet({ sort, onPick, onClose }: { sort: Sort; onPick: (sort: Sort) => void; onClose: () => void }) {
  const { t } = useLanguage();
  const labels = useSortLabels();
  return (
    <Sheet title={t.sort} onClose={onClose}>
      <div role="radiogroup" aria-label={t.sort} className={styles.options}>
        {(Object.keys(labels) as Sort[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={sort === key}
            className={`mry-row ${styles.option}`}
            onClick={() => onPick(key)}
          >
            {labels[key]}
            {sort === key && <Icon name="check" />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
