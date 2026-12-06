import { Link, useNavigate } from "react-router";

import { Icon } from "../../../components/Icon";
import { money } from "../../../i18n/format";
import type { ProductRow as Row } from "../../api/products";
import { StatusPill } from "../../components/StatusPill";
import { Thumb } from "../../components/Thumb";
import { categoryLabel, stockText } from "./rows";
import styles from "./Products.module.css";

type Props = { row: Row; selected: boolean; onToggle: () => void; onArchive: () => void };

export function ProductRow({ row, selected, onToggle, onArchive }: Props) {
  const navigate = useNavigate();
  const editor = `/admin/products/${row.id}`;
  const shown = row.sale_price ?? row.price;
  const stock = stockText(row);
  const archived = row.status === "archived";

  return (
    <div role="row" className={styles.row} data-selected={selected || undefined}>
      <span role="cell" className={styles.tick}>
        <label>
          <input type="checkbox" checked={selected} onChange={onToggle} aria-label={`تحديد ${row.name || "منتج"}`} />
        </label>
      </span>
      <span role="cell" className={styles.product}>
        <Link to={editor} className="mry-link">
          <span className={styles.thumb} data-faded={archived || undefined}>
            <Thumb cover={row.cover} />
          </span>
          <span className={styles.names}>
            <span>{row.name || "بدون اسم"}</span>
            <span>{categoryLabel(row)}</span>
          </span>
        </Link>
      </span>
      <span role="cell" className={styles.price}>
        <span data-tone={row.sale_price !== null ? "sale" : shown ? undefined : "none"}>
          {shown ? money(shown, "ar") : "بدون سعر"}
        </span>
        {row.sale_price !== null && <s>{money(row.price, "ar")}</s>}
      </span>
      <span role="cell" className={styles.stock}>
        <span data-alert={stock.alert || undefined}>{stock.main}</span>
        {stock.sub && <span>{stock.sub}</span>}
      </span>
      <span role="cell">
        <StatusPill status={row.status} />
      </span>
      <span role="cell" className={styles.actions}>
        <button type="button" className="mry-press" onClick={() => navigate(editor)} aria-label={`تعديل ${row.name}`} title="تعديل">
          <Icon name="edit" size={20} />
        </button>
        <button
          type="button"
          className="mry-press"
          onClick={onArchive}
          aria-label={`${archived ? "استرجاع" : "أرشفة"} ${row.name}`}
          title={archived ? "استرجاع" : "أرشفة"}
        >
          <Icon name={archived ? "upload" : "archive"} size={20} />
        </button>
      </span>
    </div>
  );
}
