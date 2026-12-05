import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import styles from "./Stepper.module.css";

type Props = {
  value: number;
  onChange: (value: number) => void;
  /** Highest value allowed; the plus button is off at or past it. */
  max: number;
  /** The bag's smaller stepper. */
  compact?: boolean;
};

/** − n + for quantities: never below 1, never past `max`. */
export function Stepper({ value, onChange, max, compact = false }: Props) {
  const { t } = useLanguage();
  const icon = compact ? 16 : 18;
  return (
    <div className={styles.stepper} data-compact={compact || undefined}>
      <button type="button" className="mry-press" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t.less}>
        <Icon name="minus" size={icon} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" className="mry-press" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t.more}>
        <Icon name="plus" size={icon} />
      </button>
    </div>
  );
}
