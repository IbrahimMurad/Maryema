import type { ProductDetail } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { Sheet } from "../../layout/Sheet";
import styles from "./SizeGuideSheet.module.css";
import { sizeGuide } from "./sizeGuides";

type Props = { product: ProductDetail; sizeId: number | null; onClose: () => void };

/** The size table for this kind of piece; the picked size is highlighted. */
export function SizeGuideSheet({ product, sizeId, onClose }: Props) {
  const { t, lang } = useLanguage();
  const guide = sizeGuide(product.size_guide, t, lang);
  const picked = product.sizes.find((size) => size.id === sizeId);
  const pickedKey = picked?.single ? t.oneSize : picked?.name;
  if (!guide) return null;

  return (
    <Sheet title={t.sizeGuide} onClose={onClose}>
      <p className={styles.note}>{guide.note}</p>
      <div className={styles.table} role="table">
        <div role="row" className={styles.head}>
          <span role="columnheader">{guide.head[0]}</span>
          <span role="columnheader">{guide.head[1]}</span>
        </div>
        {guide.rows.map(([size, fit]) => (
          <div key={size} role="row" className={styles.row} data-on={size === pickedKey || undefined}>
            <span role="cell">{size}</span>
            <span role="cell">{fit}</span>
          </div>
        ))}
      </div>
      <p className={styles.help}>
        <Icon name="ruler" size={18} />
        {t.sizeHelp}
      </p>
    </Sheet>
  );
}
