import { Link } from "react-router";

import { useCategories, useProducts } from "../../api/catalog";
import { ErrorMessage } from "../../components/Message";
import { Figure } from "../../components/Figure";
import { useLanguage } from "../../i18n/language";
import { pieces } from "../../i18n/format";
import { Header } from "../layout/Header";
import styles from "./CategoriesPage.module.css";

/** Every section as a tile, and "New in" last. */
export function CategoriesPage() {
  const { t, lang } = useLanguage();
  const categories = useCategories();
  const fresh = useProducts({ new: true, page_size: 4 }); // shares the home page's cache

  return (
    <>
      <Header variant="tab" title={t.cats} />
      <main className={styles.page}>
        {categories.isError ? (
          <ErrorMessage onRetry={() => categories.refetch()} />
        ) : (
          <div className={styles.grid}>
            {categories.data?.map((category) => (
              <Link key={category.id} to={`/c/${category.slug}`} className={`mry-card ${styles.tile}`}>
                <span className={styles.art}>{category.image && <img src={category.image} alt="" />}</span>
                <span className={styles.text}>
                  <span className={styles.name}>{category.name}</span>
                  <span className={styles.count}>{pieces(category.count, lang)}</span>
                </span>
              </Link>
            ))}
            {categories.data && (
              <Link to="/new" className={`mry-card ${styles.tile}`}>
                <span className={styles.art}>
                  <span className={styles.figure}>
                    <Figure kind="dress" hijab="#D08478" outfit="#D9C2A7" skin="#F1D3BC" trim="#453F3D" />
                  </span>
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{t.newIn}</span>
                  <span className={styles.count}>{fresh.data ? pieces(fresh.data.count, lang) : " "}</span>
                </span>
              </Link>
            )}
            {categories.isPending &&
              Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={styles.tile} aria-hidden="true">
                  <span className={`mry-skel ${styles.art}`} />
                  <span className={styles.text}>
                    <span className={`mry-skel ${styles.skelLine}`} />
                  </span>
                </span>
              ))}
          </div>
        )}
      </main>
    </>
  );
}
