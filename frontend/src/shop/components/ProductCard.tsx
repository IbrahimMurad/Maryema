import { useState } from "react";
import { Link } from "react-router";

import type { ProductCard as Card } from "../../api/types";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { money } from "../../i18n/format";
import { pulse } from "../../lib/useBump";
import { useSaved } from "../state/saved";
import { useSaveToggle } from "../state/useSaveToggle";
import { badgeOf } from "./badge";
import styles from "./ProductCard.module.css";

type Props = {
  card: Card;
  /** Photo box width / height: 173 / 196 in the grid, a touch squarer in scrollers. */
  ratio?: string;
};

/** A piece in a grid or scroller: photo, badge, heart, name, price, colours. */
export function ProductCard({ card, ratio = "173 / 196" }: Props) {
  const { t, lang } = useLanguage();
  const saved = useSaved().includes(card.id);
  const toggle = useSaveToggle();
  const [hearts, setHearts] = useState(0);
  const badge = badgeOf(card, t, lang);
  const onSale = card.sale_price !== null;

  return (
    <div className={`mry-card ${styles.card}`}>
      <Link to={`/p/${card.slug}`} className={styles.link}>
        <span className={styles.photo} style={{ aspectRatio: ratio, opacity: card.sold_out ? 0.55 : 1 }}>
          {card.cover && <img src={card.cover.url} alt={card.cover.alt} loading="lazy" />}
        </span>
        <span className={styles.text}>
          <span className={styles.name}>{card.name}</span>
          <span className={styles.prices}>
            <span className={styles.price} data-sale={onSale || undefined}>
              {money(card.sale_price ?? card.price, lang)}
            </span>
            {onSale && <span className={styles.old}>{money(card.price, lang)}</span>}
          </span>
          <span className={styles.dots}>
            {card.colors.slice(0, 4).map((color) => (
              <span key={color.id} className={styles.dot} style={{ background: color.hex }} title={color.name} />
            ))}
            {card.colors.length > 4 && <span className={styles.more}>+{card.colors.length - 4}</span>}
          </span>
        </span>
      </Link>
      {badge && (
        <span className={styles.badge} data-tone={badge.tone}>
          {badge.text}
        </span>
      )}
      <button
        type="button"
        className={`mry-press ${styles.heart}`}
        onClick={() => {
          toggle(card.id);
          setHearts(hearts + 1);
        }}
        aria-label={saved ? t.unsave : t.save}
        aria-pressed={saved}
        data-on={saved || undefined}
      >
        <span style={{ display: "inline-flex", animation: pulse(hearts, "pop") }}>
          <Icon name={saved ? "heartFill" : "heart"} size={20} />
        </span>
      </button>
    </div>
  );
}

/** The grey shimmer a card shows while the list loads. */
export function CardSkeleton({ ratio = "173 / 196" }: { ratio?: string }) {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className="mry-skel" style={{ aspectRatio: ratio }} />
      <div className={styles.skelText}>
        <div className="mry-skel" />
        <div className="mry-skel" style={{ width: "55%" }} />
      </div>
    </div>
  );
}
