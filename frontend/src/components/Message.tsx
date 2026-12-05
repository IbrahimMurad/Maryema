import type { ReactNode } from "react";

import { useLanguage } from "../i18n/language";
import { Button } from "./Button";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import styles from "./Message.module.css";

type Props = {
  title: string;
  sub?: string;
  /** The logo by default; an icon draws the swaying round badge instead. */
  icon?: IconName;
  action?: { label: string; onClick: () => void };
  children?: ReactNode;
};

/** Centered art, a title, a line of help and one way forward: empty and error states. */
export function Message({ title, sub, icon, action, children }: Props) {
  return (
    <div className={styles.message}>
      {icon ? (
        <span className={styles.badge}>
          <span className={styles.sway}>
            <Icon name={icon} size={42} />
          </span>
        </span>
      ) : (
        <img src="/logo.svg" width={70} height={100} alt="" />
      )}
      <h2 className={styles.title}>{title}</h2>
      {sub && <p className={styles.sub}>{sub}</p>}
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
      {children}
    </div>
  );
}

/** A request failed: say so and offer to try again. */
export function ErrorMessage({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage();
  return <Message title={t.errorTitle} sub={t.errorSub} action={{ label: t.retry, onClick: onRetry }} />;
}
