import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { useCategories, useProductPages } from "../../../api/catalog";
import { ApiError } from "../../../api/client";
import type { Category, ProductQuery } from "../../../api/types";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { ErrorMessage, Message } from "../../../components/Message";
import { useLanguage } from "../../../i18n/language";
import { pieces } from "../../../i18n/format";
import { ProductGrid } from "../../components/ProductGrid";
import { Header } from "../../layout/Header";
import { FilterSheet } from "./FilterSheet";
import { activeCount, NO_FILTERS, useListParams } from "./filters";
import styles from "./ListPage.module.css";
import { SortSheet } from "./SortSheet";
import { useSortLabels } from "./sortLabels";

type Mode = "category" | "new" | "sale";

/** The section a slug belongs to: itself when top level, else its parent. */
function sectionOf(categories: Category[] | undefined, slug: string): Category | undefined {
  return categories?.find((c) => c.slug === slug || c.subcategories.some((sub) => sub.slug === slug));
}

/** A category (with its sub-category chips), New in, or On sale. */
export function ListPage({ mode }: { mode: Mode }) {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const { slug = "" } = useParams();
  const categories = useCategories();
  const { filters, sort, setFilters, setSort, search } = useListParams();
  const sortLabels = useSortLabels();
  const [sheet, setSheet] = useState<"sort" | "filter" | null>(null);

  const section = mode === "category" ? sectionOf(categories.data, slug) : undefined;
  const base: ProductQuery = mode === "category" ? { category: slug } : mode === "new" ? { new: true } : { sale: true };
  const pages = useProductPages({
    ...base,
    colors: filters.colors,
    sizes: filters.sizes,
    sale: base.sale || filters.sale,
    in_stock: filters.stock,
    sort,
  });
  const title = mode === "new" ? t.newIn : mode === "sale" ? t.onSale : (section?.name ?? "");
  const items = pages.data?.pages.flatMap((page) => page.items);
  const count = pages.data?.pages[0]?.count;
  const loading = pages.isPending || pages.isPlaceholderData;
  const active = activeCount(filters);
  const missing =
    (pages.error instanceof ApiError && pages.error.status === 404) || (categories.isSuccess && mode === "category" && !section);

  if (missing) {
    return (
      <>
        <Header variant="back" title="" bag />
        <Message title={t.notFoundTitle} sub={t.notFoundSub} action={{ label: t.backHome, onClick: () => navigate("/") }} />
      </>
    );
  }

  const chips = section?.subcategories.length ? [{ slug: section.slug, name: t.all }, ...section.subcategories] : [];

  return (
    <>
      <Header variant="back" title={title} bag />
      <main className={styles.page}>
        {chips.length > 0 && (
          <div className={`mry-scroll ${styles.chips}`}>
            {chips.map((chip) => (
              <button
                key={chip.slug}
                type="button"
                className={`mry-press ${styles.chip}`}
                aria-pressed={chip.slug === slug}
                onClick={() => navigate({ pathname: `/c/${chip.slug}`, search }, { replace: true })}
              >
                {chip.name}
              </button>
            ))}
          </div>
        )}

        <div className={styles.toolbar}>
          <span role="status" className={styles.count}>
            {count === undefined ? "" : pieces(count, lang)}
          </span>
          <div className={styles.tools}>
            <button type="button" className={`mry-press ${styles.tool}`} onClick={() => setSheet("sort")}>
              <Icon name="sort" size={18} />
              {sortLabels[sort]}
            </button>
            <button type="button" className={`mry-press ${styles.tool}`} onClick={() => setSheet("filter")}>
              <Icon name="filter" size={18} />
              {t.filter}
              {active > 0 && <span className={styles.activeCount}>{active}</span>}
            </button>
          </div>
        </div>

        <div className={styles.results}>
          {pages.isError && !pages.data ? (
            <ErrorMessage onRetry={() => pages.refetch()} />
          ) : !loading && items?.length === 0 ? (
            active > 0 ? (
              <Message
                title={t.emptyFilterTitle}
                sub={t.emptyFilterSub}
                action={{ label: t.clearFilters, onClick: () => setFilters(NO_FILTERS) }}
              />
            ) : (
              <Message
                title={t.emptyListTitle}
                sub={t.emptyListSub}
                action={mode === "new" ? undefined : { label: t.browseNew, onClick: () => navigate("/new") }}
              />
            )
          ) : (
            <ProductGrid cards={loading ? undefined : items} />
          )}
          {!loading && pages.hasNextPage && (
            <Button variant="outline" className={styles.more} disabled={pages.isFetchingNextPage} onClick={() => pages.fetchNextPage()}>
              {t.loadMore}
            </Button>
          )}
        </div>
      </main>

      {sheet === "sort" && (
        <SortSheet
          sort={sort}
          onClose={() => setSheet(null)}
          onPick={(next) => {
            setSort(next);
            setSheet(null);
          }}
        />
      )}
      {sheet === "filter" && (
        <FilterSheet
          base={base}
          filters={filters}
          saleSwitch={mode !== "sale"}
          onClose={() => setSheet(null)}
          onApply={(next) => {
            setFilters(next);
            setSheet(null);
          }}
        />
      )}
    </>
  );
}
