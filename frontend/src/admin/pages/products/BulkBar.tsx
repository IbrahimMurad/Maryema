import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { Status } from "../../api/types";
import { products } from "../../lib/arabic";
import styles from "./Products.module.css";

type Props = { count: number; onChange: (status: Status) => void; onClear: () => void };

/** What to do with the ticked products. */
export function BulkBar({ count, onChange, onClear }: Props) {
  return (
    <div role="region" aria-label="إجراءات المحدد" className={styles.bulk}>
      <span className={styles.bulkText}>{`تم تحديد ${products(count)}`}</span>
      <Button height={40} className={styles.bulkMain} onClick={() => onChange("published")}>
        <Icon name="eye" size={16} />
        نشر
      </Button>
      <Button height={40} className={styles.bulkQuiet} onClick={() => onChange("draft")}>
        <Icon name="eyeOff" size={16} />
        تحويل لمسودة
      </Button>
      <Button height={40} className={styles.bulkQuiet} onClick={() => onChange("archived")}>
        <Icon name="archive" size={16} />
        أرشفة
      </Button>
      <button type="button" className={`mry-press ${styles.bulkClose}`} onClick={onClear} aria-label="إلغاء التحديد">
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
