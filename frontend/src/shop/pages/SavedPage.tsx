import { useNavigate } from "react-router";

import { useSavedProducts } from "../../api/catalog";
import { ErrorMessage, Message } from "../../components/Message";
import { useLanguage } from "../../i18n/language";
import { pieces } from "../../i18n/format";
import { ProductGrid } from "../components/ProductGrid";
import { Header } from "../layout/Header";
import { useSaved } from "../state/saved";
import styles from "./SavedPage.module.css";

/** Pieces the shopper hearted, newest first. */
export function SavedPage() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const saved = useSaved();
  const products = useSavedProducts(saved);
  // In saved order; a piece leaves the grid as soon as its heart is untapped.
  const byId = new Map(products.data?.items.map((card) => [card.id, card]));
  const cards = products.data && saved.flatMap((id) => byId.get(id) ?? []);

  return (
    <>
      <Header variant="tab" title={t.saved} />
      <main className={styles.page}>
        {products.isError && !products.data ? (
          <ErrorMessage onRetry={() => products.refetch()} />
        ) : saved.length === 0 || cards?.length === 0 ? (
          <Message
            icon="heart"
            title={t.savedEmptyTitle}
            sub={t.savedEmptySub}
            action={{ label: t.browseNew, onClick: () => navigate("/new") }}
          />
        ) : (
          <>
            <span role="status" className={styles.count}>
              {cards ? pieces(cards.length, lang) : ""}
            </span>
            <ProductGrid cards={cards} skeletons={Math.min(saved.length, 6)} />
          </>
        )}
      </main>
    </>
  );
}
