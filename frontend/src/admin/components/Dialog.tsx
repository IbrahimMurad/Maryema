import type { ReactNode } from "react";

import { useModal } from "../../lib/useModal";
import styles from "./Dialog.module.css";

type Props = { labelledBy: string; onClose: () => void; wide?: boolean; children: ReactNode };

/** The admin's centred dialog: a scrim, focus kept inside, Escape closes. */
export function Dialog({ labelledBy, onClose, wide = false, children }: Props) {
  const box = useModal<HTMLDivElement>(onClose);
  return (
    <div className={styles.layer}>
      <div className={styles.scrim} onClick={onClose} />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={styles.box}
        style={{ maxWidth: wide ? 540 : 460 }}
      >
        {children}
      </div>
    </div>
  );
}
