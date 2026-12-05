import { Link } from "react-router";

import type { BagVariant } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { money } from "../../../i18n/format";
import { Stepper } from "../../components/Stepper";
import styles from "./BagPage.module.css";

type Props = { variant: BagVariant; qty: number; onQty: (qty: number) => void; onRemove: () => void };

/** One piece in the bag: photo, name, colour · size, line total, stepper and bin. */
export function BagLineItem({ variant, qty, onQty, onRemove }: Props) {
  const { t, lang } = useLanguage();
  const { product } = variant;
  const unit = product.sale_price ?? product.price;
  return (
    <li className={styles.line}>
      <Link to={`/p/${product.slug}`} className={styles.photo} aria-label={product.name}>
        {variant.image && <img src={variant.image.url} alt="" />}
      </Link>
      <div className={styles.lineText}>
        <span className={styles.name}>{product.name}</span>
        <span className={styles.meta}>
          {variant.color.name} · {variant.size.name}
        </span>
        <span className={styles.lineTotal}>{money(unit * qty, lang)}</span>
        <div className={styles.lineActions}>
          <Stepper value={qty} onChange={onQty} max={variant.stock} compact />
          <button
            type="button"
            className={`mry-press ${styles.remove}`}
            onClick={onRemove}
            aria-label={`${t.remove} ${product.name}`}
          >
            <Icon name="trash" size={20} />
          </button>
        </div>
      </div>
    </li>
  );
}

export function BagLineSkeleton() {
  return (
    <li className={styles.line} aria-hidden="true">
      <div className={`mry-skel ${styles.photo}`} />
      <div className={styles.lineText}>
        <div className="mry-skel" style={{ width: "70%", height: 16 }} />
        <div className="mry-skel" style={{ width: "40%", height: 12 }} />
        <div className="mry-skel" style={{ width: "30%", height: 16 }} />
      </div>
    </li>
  );
}
