import { useState } from "react";

import { useFacets } from "../../../api/catalog";
import type { ProductQuery } from "../../../api/types";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { pieces } from "../../../i18n/format";
import { Switch } from "../../components/Switch";
import { Sheet } from "../../layout/Sheet";
import { flip, NO_FILTERS, type Filters } from "./filters";
import styles from "./sheets.module.css";

type Props = {
  /** The list before filters: a category, new in or sale. */
  base: ProductQuery;
  filters: Filters;
  /** Hide "on sale only" where every piece is on sale. */
  saleSwitch: boolean;
  onApply: (filters: Filters) => void;
  onClose: () => void;
};

/** Light swatches (butter, beige, rose…) need a dark tick to show. */
function tickColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const luminance = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return luminance > 0.62 ? "var(--ink)" : "var(--white)";
}

/** Choices apply on "Show N pieces"; the count follows every tap. */
export function FilterSheet({ base, filters, saleSwitch, onApply, onClose }: Props) {
  const { t, lang } = useLanguage();
  const [draft, setDraft] = useState(filters);
  const facets = useFacets({
    ...base,
    colors: draft.colors,
    sizes: draft.sizes,
    sale: base.sale || draft.sale,
    in_stock: draft.stock,
  });
  const count = facets.data?.count;
  const update = (change: Partial<Filters>) => setDraft({ ...draft, ...change });

  return (
    <Sheet
      title={t.filter}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" height={50} onClick={() => setDraft(NO_FILTERS)}>
            {t.clearAll}
          </Button>
          <Button height={50} style={{ flex: 1 }} disabled={count === 0} onClick={() => onApply(draft)}>
            {count === undefined ? t.filter : count === 0 ? pieces(0, lang) : `${lang === "en" ? "Show" : "اعرضي"} ${pieces(count, lang)}`}
          </Button>
        </>
      }
    >
      {facets.data && facets.data.colors.length > 0 && (
        <div className={styles.group}>
          <span className={styles.label}>{t.color}</span>
          <div className={styles.chips}>
            {facets.data.colors.map((color) => {
              const on = draft.colors.includes(color.id);
              return (
                <button
                  key={color.id}
                  type="button"
                  className={`mry-press ${styles.colorChip}`}
                  aria-pressed={on}
                  onClick={() => update({ colors: flip(draft.colors, color.id) })}
                >
                  <span className={styles.swatch} style={{ background: color.hex, color: tickColor(color.hex) }}>
                    {on && <Icon name="check" size={16} strokeWidth={2.6} />}
                  </span>
                  {color.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {facets.data && facets.data.sizes.length > 0 && (
        <div className={styles.group}>
          <span className={styles.label}>{t.size}</span>
          <div className={styles.chips}>
            {facets.data.sizes.map((size) => (
              <button
                key={size.id}
                type="button"
                className={`mry-press ${styles.sizeChip}`}
                aria-pressed={draft.sizes.includes(size.id)}
                onClick={() => update({ sizes: flip(draft.sizes, size.id) })}
              >
                {size.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={styles.switches}>
        {saleSwitch && <Switch label={t.onlySale} on={draft.sale} onToggle={() => update({ sale: !draft.sale })} />}
        <Switch label={t.inStock} on={draft.stock} onToggle={() => update({ stock: !draft.stock })} />
      </div>
    </Sheet>
  );
}
