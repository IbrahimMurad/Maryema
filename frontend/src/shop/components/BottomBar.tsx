import type { ReactNode } from "react";

import styles from "./BottomBar.module.css";

/** The action bar of the product and checkout pages: pinned to the bottom on
 * phones, a sticky card under the content on wide screens. */
export function BottomBar({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}
