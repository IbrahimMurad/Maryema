import { type ReactNode, useId } from "react";

import styles from "./CheckoutPage.module.css";

/** What a field hands its input: wiring for the label and the error. */
export type Control = { id: string; "aria-invalid": boolean; "aria-describedby"?: string; className: string };

type Props = { label: string; error?: string; children: (control: Control) => ReactNode };

/** A labelled form control with its error underneath. */
export function Field({ label, error, children }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby": error ? errorId : undefined,
        className: styles.control ?? "",
      })}
      {error && (
        <span id={errorId} className={styles.fieldError}>
          {error}
        </span>
      )}
    </div>
  );
}
