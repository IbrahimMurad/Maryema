import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import type { IconName } from "../../components/icons";
import styles from "./ConfirmDialog.module.css";
import { Dialog } from "./Dialog";

type Props = {
  title: string;
  body: string;
  /** Leave out for a notice with only the cancel button. */
  confirm?: { label: string; onClick: () => void; busy?: boolean };
  cancel?: string;
  icon?: IconName;
  /** danger: a brick icon and button, for deleting and discarding. */
  tone?: "danger" | "info";
  onClose: () => void;
};

/** Are you sure? The safe choice is focused first. */
export function ConfirmDialog({ title, body, confirm, cancel = "إلغاء", icon, tone = "danger", onClose }: Props) {
  return (
    <Dialog labelledBy="adm-dlg-t" onClose={onClose}>
      <div className={styles.body}>
        <span className={styles.icon} data-tone={tone}>
          <Icon name={icon ?? (tone === "danger" ? "trash" : "info")} size={26} />
        </span>
        <h2 id="adm-dlg-t">{title}</h2>
        <p>{body}</p>
        <div className={styles.actions}>
          <Button variant="outline" height={44} onClick={onClose} data-autofocus>
            {cancel}
          </Button>
          {confirm && (
            <Button
              height={44}
              className={styles.yes}
              data-tone={tone}
              onClick={confirm.onClick}
              disabled={confirm.busy}
              aria-busy={confirm.busy}
            >
              {confirm.label}
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
