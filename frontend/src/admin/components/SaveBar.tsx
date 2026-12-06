import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import type { IconName } from "../../components/icons";
import styles from "./SaveBar.module.css";

type Props = {
  /** Where the form stands: unsaved changes show in brick. */
  state: { icon: IconName; text: string; alert?: boolean };
  cancel: { label: string; onClick: () => void; disabled?: boolean };
  save: { label: string; onClick: () => void; busy: boolean };
};

/** Stays at the bottom of the screen while a long form scrolls. */
export function SaveBar({ state, cancel, save }: Props) {
  return (
    <div className={styles.bar}>
      <span role="status" className={styles.state} data-dirty={state.alert || undefined}>
        <Icon name={state.icon} size={18} />
        {state.text}
      </span>
      <div className={styles.actions}>
        <Button variant="outline" height={44} onClick={cancel.onClick} disabled={cancel.disabled}>
          {cancel.label}
        </Button>
        <Button height={44} className={styles.save} onClick={save.onClick} aria-busy={save.busy}>
          {save.busy && <span aria-hidden="true" className={styles.spinner} />}
          {save.busy ? "بيتحفظ..." : save.label}
        </Button>
      </div>
    </div>
  );
}
