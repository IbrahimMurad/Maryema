import type { ButtonHTMLAttributes } from "react";

import styles from "./Button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary: dark and filled; outline: the quieter choice beside it. */
  variant?: "primary" | "outline";
  /** The design uses 44, 48, 50 and 52 px tall buttons. */
  height?: 44 | 48 | 50 | 52;
};

export function Button({ variant = "primary", height = 48, className, style, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={`mry-press ${styles.button} ${styles[variant]} ${className ?? ""}`}
      style={{ height, ...style }}
      {...rest}
    />
  );
}
