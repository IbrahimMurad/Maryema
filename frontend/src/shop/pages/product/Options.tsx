import type { ProductDetail } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { fill, list } from "../../../i18n/format";
import { pulse } from "../../../lib/useBump";
import { Stepper } from "../../components/Stepper";
import styles from "./Options.module.css";
import { stockOf } from "./selection";
import type { Selection } from "./useSelection";

type Props = { product: ProductDetail; selection: Selection; onGuide: () => void };

/** Colour swatches, size chips (sold out ones struck through) and the quantity. */
export function Options({ product, selection: s, onGuide }: Props) {
  const { t, lang } = useLanguage();
  const byLength = product.size_guide === "length";
  const color = product.colors.find((item) => item.id === s.colorId);

  return (
    <>
      {product.colors.length > 0 && (
        <div className={styles.group}>
          <span className={styles.label}>
            {t.color}: <span className={styles.value}>{color?.name}</span>
          </span>
          <div className={styles.swatches}>
            {product.colors.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mry-press ${styles.swatch}`}
                style={{ background: item.hex }}
                onClick={() => s.pickColor(item.id)}
                aria-label={item.name}
                aria-pressed={item.id === s.colorId}
              />
            ))}
          </div>
        </div>
      )}

      <div className={styles.group} style={{ animation: pulse(s.shakes, "shake") }}>
        <div className={styles.sizeHead}>
          <span className={styles.label}>{byLength ? t.length : t.size}</span>
          {product.size_guide && (
            <button type="button" className={`mry-link ${styles.guide}`} onClick={onGuide}>
              <Icon name="ruler" size={18} />
              {t.sizeGuide}
            </button>
          )}
        </div>
        <div className={styles.sizes}>
          {product.sizes.map((size) => {
            const out = stockOf(product, s.colorId, size.id) === 0;
            return (
              <button
                key={size.id}
                type="button"
                className={`mry-press ${styles.size}`}
                onClick={() => s.pickSize(size.id)}
                disabled={out}
                data-out={out || undefined}
                aria-pressed={size.id === s.sizeId}
                aria-label={out ? list([size.name, t.soldOut], lang) : size.name}
              >
                {size.name}
              </button>
            );
          })}
        </div>
        {s.sizeError && (
          <p role="alert" className={styles.alert}>
            <Icon name="alert" size={18} />
            {byLength ? t.chooseLength : t.chooseSize}
          </p>
        )}
        {s.sizeId !== null && s.stock > 0 && s.stock <= 2 && (
          <p className={styles.alert}>{fill(t.onlyLeft, { n: s.stock })}</p>
        )}
      </div>

      <div className={styles.qty}>
        <span className={styles.label}>{t.qty}</span>
        <Stepper value={s.qty} onChange={s.setQty} max={s.sizeId === null ? 1 : s.stock} />
      </div>
    </>
  );
}
