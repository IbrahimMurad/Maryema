import type { ReactNode } from "react";

import form from "./form.module.css";

type Props = {
  id: string;
  label: ReactNode;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  className?: string;
  /** The control, given the ids its aria attributes should point at. */
  children: (aria: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
};

/** A label, one control, and its error or hint underneath. */
export function Field({ id, label, required, optional, error, hint, className, children }: Props) {
  const described = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`${form.field} ${className ?? ""}`}>
      <label htmlFor={id} className={form.label}>
        {label}
        {required && (
          <>
            {" "}
            <span aria-hidden="true" className={form.req}>
              *
            </span>
          </>
        )}
        {optional && <span className={form.optional}> (اختياري)</span>}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": described })}
      {error && (
        <span id={`${id}-e`} className={form.error}>
          {error}
        </span>
      )}
      {hint && !error && (
        <span id={`${id}-h`} className={form.hint}>
          {hint}
        </span>
      )}
    </div>
  );
}
