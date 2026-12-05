import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { useProductPages } from "../../../api/catalog";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { ErrorMessage } from "../../../components/Message";
import { useLanguage } from "../../../i18n/language";
import { fill, pieces } from "../../../i18n/format";
import { ProductGrid } from "../../components/ProductGrid";
import { Header } from "../../layout/Header";
import { addRecent } from "../../state/recent";
import { PopularChips, SearchIdle } from "./SearchIdle";
import { SearchField } from "./SearchField";
import styles from "./SearchPage.module.css";

const TYPING_PAUSE = 300; // ms after the last key before searching

/** Search by name, section or colour. The words live in the URL (?q=),
 * so Back from a piece lands on the same results. */
export function SearchPage() {
  const { t, lang } = useLanguage();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [text, setText] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const commit = (value: string) => {
    window.clearTimeout(timer.current);
    const word = value.trim();
    setParams(word ? { q: word } : {}, { replace: true });
  };
  const type = (value: string) => {
    setText(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => commit(value), TYPING_PAUSE);
  };
  const search = (word: string) => {
    setText(word);
    commit(word);
  };

  const pages = useProductPages({ q }, q !== "");
  const items = pages.data?.pages.flatMap((page) => page.items);
  const count = pages.data?.pages[0]?.count ?? 0;

  return (
    <>
      <Header variant="search">
        <SearchField value={text} onChange={type} onClear={() => search("")} onSubmit={() => commit(text)} />
      </Header>
      <main className={styles.page}>
        {!q ? (
          <SearchIdle onPick={search} />
        ) : pages.isError && !pages.data ? (
          <ErrorMessage onRetry={() => pages.refetch()} />
        ) : pages.isSuccess && !pages.isPlaceholderData && count === 0 ? (
          <div className={styles.none}>
            <span className={styles.noneIcon}>
              <Icon name="search" size={38} />
            </span>
            <h2>{fill(t.noResultsTitle, { q })}</h2>
            <p>{t.noResultsSub}</p>
            <PopularChips center />
          </div>
        ) : (
          // Opening a result remembers the search.
          <div
            className={styles.results}
            onClickCapture={(event) => (event.target as Element).closest("a") && addRecent(q)}
          >
            <span role="status" className={styles.count}>
              {pages.isSuccess ? pieces(count, lang) : ""}
            </span>
            <div style={{ opacity: pages.isPlaceholderData ? 0.6 : 1 }}>
              <ProductGrid cards={items} />
            </div>
            {pages.hasNextPage && (
              <Button variant="outline" className={styles.more} disabled={pages.isFetchingNextPage} onClick={() => pages.fetchNextPage()}>
                {t.loadMore}
              </Button>
            )}
          </div>
        )}
      </main>
    </>
  );
}
