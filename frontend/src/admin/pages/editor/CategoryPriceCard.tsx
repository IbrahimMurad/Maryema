import type { Category } from "../../api/categories";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { money, percentOff } from "../../../i18n/format";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

const digits = (text: string) => text.replace(/[^\d]/g, "").slice(0, 7);

/** A top-level category (required to publish), a sub-category if it has
 * any, the price and an optional sale price. */
export function CategoryPriceCard({ draft, set, errors, categories }: CardProps & { categories: Category[] }) {
  const tops = categories.filter((category) => category.parent_id === null);
  const subs = categories.filter((category) => draft.top !== null && category.parent_id === draft.top);
  const price = Number(draft.price) || 0;
  const sale = Number(draft.sale) || 0;
  const saleOk = price > 0 && draft.sale !== "" && sale < price;

  return (
    <div className={panel.panel}>
      <h2 className={panel.title}>القسم والسعر</h2>

      <div className={form.field} style={{ gap: 8 }}>
        <span id="adm-cat-l" className={form.label}>
          القسم{" "}
          <span aria-hidden="true" className={form.req}>
            *
          </span>
        </span>
        <div
          id="adm-cat"
          tabIndex={-1}
          role="radiogroup"
          aria-labelledby="adm-cat-l"
          aria-describedby={errors.cat ? "adm-cat-e" : undefined}
          className={form.chips}
        >
          {tops.map((category) => (
            <button
              key={category.id}
              type="button"
              role="radio"
              aria-checked={draft.top === category.id}
              className={`mry-press ${form.chip}`}
              onClick={() => set({ top: category.id, sub: draft.top === category.id ? draft.sub : null })}
            >
              {category.name_ar}
            </button>
          ))}
        </div>
        {errors.cat && (
          <span id="adm-cat-e" className={form.error}>
            {errors.cat}
          </span>
        )}
      </div>

      {subs.length > 0 && (
        <div className={styles.reveal}>
          <span id="adm-sub-l" className={form.label}>
            القسم الفرعي <span className={form.optional}>(اختياري)</span>
          </span>
          <div role="radiogroup" aria-labelledby="adm-sub-l" className={form.chips}>
            {[{ id: null, name_ar: "بدون" }, ...subs].map((category) => (
              <button
                key={category.id ?? "none"}
                type="button"
                role="radio"
                aria-checked={draft.sub === category.id}
                className={`mry-press ${form.chip}`}
                onClick={() => set({ sub: category.id })}
              >
                {category.name_ar}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={form.row}>
        <Field id="adm-price" label="السعر" required error={errors.price} className={styles.price}>
          {(aria) => (
            <div className={styles.money}>
              <input
                {...aria}
                className={form.input}
                inputMode="numeric"
                dir="ltr"
                value={draft.price}
                onChange={(event) => set({ price: digits(event.target.value) })}
                placeholder="0"
                aria-required="true"
              />
              <span aria-hidden="true">ج.م</span>
            </div>
          )}
        </Field>
        <Field
          id="adm-sale"
          label="سعر الخصم"
          optional
          error={errors.sale}
          className={styles.price}
          hint={
            saleOk ? (
              <span className={styles.saleHint}>
                {`خصم ${percentOff(price, sale)}% · العميلة هتشوف ${money(sale, "ar")} بدل ${money(price, "ar")}`}
              </span>
            ) : undefined
          }
        >
          {(aria) => (
            <div className={styles.money}>
              <input
                {...aria}
                className={form.input}
                inputMode="numeric"
                dir="ltr"
                value={draft.sale}
                onChange={(event) => set({ sale: digits(event.target.value) })}
                placeholder="—"
              />
              <span aria-hidden="true">ج.م</span>
            </div>
          )}
        </Field>
      </div>
    </div>
  );
}
