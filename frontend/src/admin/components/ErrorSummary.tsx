import { Icon } from "../../components/Icon";
import { pulse } from "../../lib/useBump";
import styles from "./ErrorSummary.module.css";

type Props = {
  title: string;
  /** Each problem, and the id of the field it is about. */
  items: { key: string; text: string; target: string }[];
  /** Bumped on each refused save: the box shakes again. */
  shakes: number;
};

/** What stops a form from saving, at the top; each line takes focus to its field. */
export function ErrorSummary({ title, items, shakes }: Props) {
  if (items.length === 0) return null;
  return (
    <div role="alert" className={styles.summary} style={{ animation: pulse(shakes, "shake") }}>
      <span>
        <Icon name="alert" size={20} />
        {title}
      </span>
      <ul>
        {items.map((item) => (
          <li key={item.key}>
            <button type="button" onClick={() => document.getElementById(item.target)?.focus()}>
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
