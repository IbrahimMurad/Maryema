import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { Status } from "../../api/types";
import styles from "./Editor.module.css";

const SAVE_LABELS: Record<Status, string> = { published: "حفظ ونشر", draft: "حفظ المسودة", archived: "حفظ" };

type Props = { dirty: boolean; saved: boolean; status: Status; busy: boolean; onCancel: () => void; onSave: () => void };

/** Stays at the bottom of the screen while the form scrolls. */
export function SaveBar({ dirty, saved, status, busy, onCancel, onSave }: Props) {
  const state = dirty
    ? { icon: "alert" as const, text: "فيه تغييرات مش محفوظة" }
    : saved
      ? { icon: "check" as const, text: "كل التغييرات محفوظة" }
      : { icon: "info" as const, text: "منتج جديد، لسه متحفظش" };
  return (
    <div className={styles.saveBar}>
      <span role="status" className={styles.saveState} data-dirty={dirty || undefined}>
        <Icon name={state.icon} size={18} />
        {state.text}
      </span>
      <div className={styles.saveActions}>
        <Button variant="outline" height={44} onClick={onCancel}>
          إلغاء
        </Button>
        <Button height={44} className={styles.save} onClick={onSave} aria-busy={busy}>
          {busy && <span aria-hidden="true" className={styles.spinner} />}
          {busy ? "بيتحفظ..." : SAVE_LABELS[status]}
        </Button>
      </div>
    </div>
  );
}
