import styles from "./Switch.module.css";

/** A full-width row that switches something on or off. */
export function Switch({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className={styles.row}>
      {label}
      <span className={styles.track} data-on={on || undefined}>
        <span className={styles.knob} />
      </span>
    </button>
  );
}
