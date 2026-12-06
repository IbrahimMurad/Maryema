import { Icon } from "../../components/Icon";
import type { IconName } from "../../components/icons";
import styles from "./IconButton.module.css";

type Props = { icon: IconName; label: string; title?: string; size?: number; danger?: boolean; onClick: () => void };

/** A 44px square for a row's edit, delete and close: the label is read aloud, the title shows on hover. */
export function IconButton({ icon, label, title, size = 20, danger = false, onClick }: Props) {
  return (
    <button
      type="button"
      className={`mry-press ${styles.button}`}
      data-danger={danger || undefined}
      onClick={onClick}
      aria-label={label}
      title={title}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}
