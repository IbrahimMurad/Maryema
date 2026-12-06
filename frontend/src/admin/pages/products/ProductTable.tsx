import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { ProductRow as Row } from "../../api/products";
import { ProductRow } from "./ProductRow";
import styles from "./Products.module.css";

type Props = {
  rows: Row[];
  loading: boolean;
  selected: number[];
  onSelect: (ids: number[]) => void;
  onArchive: (row: Row) => void;
  query: string;
  onClearFilters: () => void;
};

export function ProductTable({ rows, loading, selected, onSelect, onArchive, query, onClearFilters }: Props) {
  const all = rows.length > 0 && rows.every((row) => selected.includes(row.id));
  const toggle = (id: number) =>
    onSelect(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  return (
    <div className={styles.tableBox}>
      <div role="table" aria-label="المنتجات" aria-busy={loading} className={styles.table}>
        <div role="row" className={`${styles.row} ${styles.headRow}`}>
          <span role="columnheader" className={styles.tick}>
            <label>
              <input
                type="checkbox"
                checked={all}
                disabled={!rows.length}
                onChange={() => onSelect(all ? [] : rows.map((row) => row.id))}
                aria-label="تحديد كل المنتجات الظاهرة"
              />
            </label>
          </span>
          <span role="columnheader">المنتج</span>
          <span role="columnheader">السعر</span>
          <span role="columnheader">المخزون</span>
          <span role="columnheader">الحالة</span>
          <span role="columnheader">
            <span className="sr-only">إجراءات</span>
          </span>
        </div>

        {loading
          ? [0, 1, 2, 3].map((i) => (
              <div key={i} role="row" className={styles.row}>
                <span role="cell" />
                <span role="cell" className={styles.skelCell}>
                  <span className="mry-skel" style={{ width: 48, height: 56, borderRadius: 12 }} />
                  <span className="mry-skel" style={{ width: "60%", height: 16, borderRadius: 8 }} />
                </span>
              </div>
            ))
          : rows.map((row) => (
              <ProductRow
                key={row.id}
                row={row}
                selected={selected.includes(row.id)}
                onToggle={() => toggle(row.id)}
                onArchive={() => onArchive(row)}
              />
            ))}

        {!loading && !rows.length && (
          <div className={styles.empty}>
            <span>
              <Icon name="search" size={26} />
            </span>
            <strong>{query ? `مفيش منتجات باسم «${query}»` : "مفيش منتجات هنا"}</strong>
            <p>البحث بيتجاهل الهمزات والتشكيل، فـ«عبايه» زي «عباية».</p>
            <Button variant="outline" height={44} onClick={onClearFilters}>
              مسح البحث والفلاتر
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
