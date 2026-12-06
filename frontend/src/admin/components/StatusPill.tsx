import type { Status } from "../api/types";
import { STATUS_LABELS } from "../lib/status";
import styles from "./StatusPill.module.css";

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={styles.pill} data-status={status}>
      <span className={styles.dot} />
      {STATUS_LABELS[status]}
    </span>
  );
}
