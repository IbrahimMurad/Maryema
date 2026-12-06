import { useState } from "react";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { pieces } from "../../../i18n/format";
import type { Color, Size } from "../../api/options";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { plural } from "../../lib/arabic";
import { cell, type Draft, inSizeOrder, stockTotal } from "./draft";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

const digits = (text: string) => text.replace(/[^\d]/g, "").slice(0, 4);

/** New colour or size cells start at 0, as in the design. */
function withCells(draft: Draft, colors: number[], sizes: number[]): Draft["stock"] {
  const stock = { ...draft.stock };
  for (const color of colors) for (const size of sizes) stock[cell(color, size)] ??= 0;
  return stock;
}

/** The colours and sizes on offer, and pieces in stock for each pair. */
export function StockCard({ draft, set, errors, colors, sizes }: CardProps & { colors: Color[]; sizes: Size[] }) {
  const [fill, setFill] = useState("");
  const chosenColors = draft.colors.map((id) => colors.find((color) => color.id === id)).filter((c) => c !== undefined);
  const chosenSizes = sizes.filter((size) => draft.sizes.includes(size.id));
  const matrix = chosenColors.length > 0 && chosenSizes.length > 0;
  const total = stockTotal(draft);
  let zeros = 0;
  for (const color of draft.colors)
    for (const size of draft.sizes) {
      const value = draft.stock[cell(color, size)];
      if (value !== "" && Number(value ?? 0) === 0) zeros++;
    }

  const toggleColor = (id: number) => {
    const next = draft.colors.includes(id) ? draft.colors.filter((other) => other !== id) : [...draft.colors, id];
    set({ colors: next, stock: withCells(draft, next, draft.sizes) });
  };
  const toggleSize = (id: number) => {
    const picked = draft.sizes.includes(id) ? draft.sizes.filter((other) => other !== id) : [...draft.sizes, id];
    const next = inSizeOrder(picked, sizes);
    set({ sizes: next, stock: withCells(draft, draft.colors, next) });
  };
  const fillAll = () => {
    const stock = { ...draft.stock };
    for (const color of draft.colors) for (const size of draft.sizes) stock[cell(color, size)] = Number(fill);
    set({ stock });
  };

  const columns = `150px repeat(${Math.max(1, chosenSizes.length)}, minmax(76px, 1fr)) 90px`;
  const summary = `الإجمالي ${total ? pieces(total, "ar") : "صفر"}${
    zeros ? ` · ${plural(zeros, "خانة واحدة خلصت", "خانتين خلصوا", "خانات خلصت", "خانة خلصت")}` : ""
  }`;

  return (
    <div className={panel.panel}>
      <h2 className={panel.title}>الألوان والمقاسات والمخزون</h2>

      <div className={form.field} style={{ gap: 8 }}>
        <span id="adm-colors" tabIndex={-1} className={form.label}>
          الألوان{" "}
          <span aria-hidden="true" className={form.req}>
            *
          </span>
        </span>
        <div role="group" aria-labelledby="adm-colors" aria-describedby={errors.colors ? "adm-colors-e" : undefined} className={form.chips}>
          {colors.map((color) => {
            const on = draft.colors.includes(color.id);
            return (
              <button
                key={color.id}
                type="button"
                className={`mry-press ${form.chip} ${styles.colorChip}`}
                aria-pressed={on}
                onClick={() => toggleColor(color.id)}
              >
                <span className={styles.colorDot} style={{ background: color.hex }} />
                {color.name_ar}
                {on && <Icon name="check" size={16} />}
              </button>
            );
          })}
        </div>
        {errors.colors && (
          <span id="adm-colors-e" className={form.error}>
            {errors.colors}
          </span>
        )}
      </div>

      <div className={form.field} style={{ gap: 8 }}>
        <span id="adm-sizes" tabIndex={-1} className={form.label}>
          المقاسات{" "}
          <span aria-hidden="true" className={form.req}>
            *
          </span>
        </span>
        <div role="group" aria-labelledby="adm-sizes" aria-describedby={errors.sizes ? "adm-sizes-e" : undefined} className={form.chips}>
          {sizes.map((size) => (
            <button
              key={size.id}
              type="button"
              className={`mry-press ${form.chip} ${styles.sizeChip}`}
              aria-pressed={draft.sizes.includes(size.id)}
              onClick={() => toggleSize(size.id)}
            >
              {size.name_ar}
            </button>
          ))}
        </div>
        {errors.sizes && (
          <span id="adm-sizes-e" className={form.error}>
            {errors.sizes}
          </span>
        )}
      </div>

      {matrix ? (
        <div className={styles.matrixBox}>
          <div className={styles.matrixHead}>
            <div>
              <span>المخزون لكل لون ومقاس</span>
              <span className={form.hint}>{summary}</span>
            </div>
            <div className={styles.fill}>
              <label htmlFor="adm-fill">
                تعبئة كل الخانات بـ
                <input
                  id="adm-fill"
                  className={form.input}
                  inputMode="numeric"
                  dir="ltr"
                  value={fill}
                  onChange={(event) => setFill(digits(event.target.value))}
                  placeholder="0"
                />
              </label>
              <Button variant="outline" height={44} onClick={fillAll} disabled={fill === ""}>
                تطبيق
              </Button>
            </div>
          </div>

          <div className={styles.scroll}>
            <div role="table" aria-label="المخزون" style={{ minWidth: 150 + 76 * chosenSizes.length + 90 }}>
              <div role="row" className={styles.matrixRow} data-head style={{ gridTemplateColumns: columns }}>
                <span role="columnheader">اللون</span>
                {chosenSizes.map((size) => (
                  <span key={size.id} role="columnheader">
                    {size.name_ar}
                  </span>
                ))}
                <span role="columnheader">الإجمالي</span>
              </div>
              {chosenColors.map((color) => {
                let rowTotal = 0;
                return (
                  <div key={color.id} role="row" className={styles.matrixRow} style={{ gridTemplateColumns: columns }}>
                    <span role="rowheader">
                      <span className={styles.colorDot} style={{ background: color.hex, width: 18, height: 18 }} />
                      {color.name_ar}
                    </span>
                    {chosenSizes.map((size) => {
                      const key = cell(color.id, size.id);
                      const value = draft.stock[key] ?? 0;
                      rowTotal += Number(value) || 0;
                      return (
                        <span key={size.id} role="cell" className={styles.cell}>
                          <input
                            inputMode="numeric"
                            dir="ltr"
                            value={String(value)}
                            data-zero={(value !== "" && Number(value) === 0) || undefined}
                            onChange={(event) => {
                              const typed = digits(event.target.value);
                              set((latest) => ({ stock: { ...latest.stock, [key]: typed === "" ? "" : Number(typed) } }));
                            }}
                            aria-label={`مخزون ${color.name_ar} مقاس ${size.name_ar}`}
                          />
                        </span>
                      );
                    })}
                    <span role="cell">{rowTotal}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {total === 0 && (
            <p role="status" className={form.warn}>
              <Icon name="alert" size={18} />
              كل الخانات صفر، فالمنتج هيظهر في المتجر «خلص».
            </p>
          )}
          <span className={styles.legend}>الخانة المرجاني يعني المقاس ده خلص في اللون ده.</span>
        </div>
      ) : (
        <p className={form.note}>
          <Icon name="info" size={18} />
          بعد اختيار لون ومقاس، جدول المخزون هيظهر هنا.
        </p>
      )}
    </div>
  );
}
