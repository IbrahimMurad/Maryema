import { useState } from "react";

import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { money, pieces } from "../../../i18n/format";
import styles from "./CheckoutPage.module.css";

export type SummaryRow = { id: number; label: string; total: number };

type Props = { rows: SummaryRow[]; count: number; subtotal: number | null };

/** "Order summary · 3 pieces" and the subtotal; opens to list the pieces. */
export function OrderSummary({ rows, count, subtotal }: Props) {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <section className={styles.summary}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{`${t.summary} · ${pieces(count, lang)}`}</span>
        <span className={styles.summaryEnd}>
          {subtotal === null ? "…" : money(subtotal, lang)}
          <span className="mry-rot" style={{ display: "inline-flex", transform: open ? "rotate(180deg)" : "none" }}>
            <Icon name="chevronDown" size={18} />
          </span>
        </span>
      </button>
      {open && (
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <span>{row.label}</span>
              <strong>{money(row.total, lang)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
