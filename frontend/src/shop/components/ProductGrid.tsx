import type { ProductCard as Card } from "../../api/types";
import { CardSkeleton, ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";

type Props = {
  cards: Card[] | undefined;
  /** How many shimmering cards to show while `cards` is undefined. */
  skeletons?: number;
};

/** Two cards a row on a phone, more as the screen widens. */
export function ProductGrid({ cards, skeletons = 4 }: Props) {
  return (
    <div className={styles.grid}>
      {cards
        ? cards.map((card) => <ProductCard key={card.id} card={card} />)
        : Array.from({ length: skeletons }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

/** A row that scrolls sideways: sale pieces, "you may also like". */
export function ProductScroller({ cards, width = 160 }: { cards: Card[] | undefined; width?: 150 | 160 }) {
  const ratio = width === 160 ? "160 / 176" : "150 / 168";
  return (
    <div className={`mry-scroll ${styles.scroller}`}>
      {cards
        ? cards.map((card) => (
            <div key={card.id} style={{ width }} className={styles.item}>
              <ProductCard card={card} ratio={ratio} />
            </div>
          ))
        : Array.from({ length: 3 }, (_, i) => (
            <div key={i} style={{ width }} className={styles.item}>
              <CardSkeleton ratio={ratio} />
            </div>
          ))}
    </div>
  );
}
