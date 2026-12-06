import type { FormEvent, ReactNode } from "react";

import { Button } from "../../components/Button";
import { Dialog } from "./Dialog";
import styles from "./FormDialog.module.css";
import { IconButton } from "./IconButton";

type Props = {
  title: string;
  saveLabel: string;
  busy?: boolean;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
};

/** Add or edit something small (a category, a colour, an attribute) without leaving the page. */
export function FormDialog({ title, saveLabel, busy = false, onSubmit, onClose, children }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!busy) onSubmit();
  };
  return (
    <Dialog labelledBy="adm-dlg-t" onClose={onClose} wide>
      <form noValidate onSubmit={submit} className={styles.form}>
        <div className={styles.head}>
          <h2 id="adm-dlg-t">{title}</h2>
          <IconButton icon="close" label="إغلاق" onClick={onClose} />
        </div>
        {children}
        <div className={styles.actions}>
          <Button variant="outline" height={44} onClick={onClose}>
            إلغاء
          </Button>
          <Button type="submit" height={44} className={styles.save} aria-busy={busy}>
            {busy ? "بيتحفظ..." : saveLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
