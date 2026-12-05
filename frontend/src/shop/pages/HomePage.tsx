import { Link, useNavigate } from "react-router";

import { useCategories, useProducts, useStoreInfo } from "../../api/catalog";
import { Figure } from "../../components/Figure";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { ProductGrid, ProductScroller } from "../components/ProductGrid";
import { SectionHead } from "../components/SectionHead";
import { Header } from "../layout/Header";
import { SocialLinks } from "../layout/SocialLinks";
import styles from "./HomePage.module.css";

export function HomePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const categories = useCategories();
  const fresh = useProducts({ new: true, page_size: 4 });
  const sale = useProducts({ sale: true, page_size: 12 });
  const store = useStoreInfo().data;

  return (
    <>
      <Header variant="brand" />
      <main className={styles.page}>
        <h1 className="sr-only">{t.brand}</h1>

        <section className={styles.hero}>
          <div className={styles.heroText}>
            <span className={styles.kicker}>{t.heroKicker}</span>
            <h2 className={styles.heroTitle}>{t.heroTitle}</h2>
            <p className={styles.heroSub}>{t.heroSub}</p>
            <button type="button" className={`mry-press ${styles.heroCta}`} onClick={() => navigate("/new")}>
              {t.heroCta}
            </button>
          </div>
          <div className={styles.heroArt}>
            <span className={styles.heroSun} />
            <div className={styles.heroFigure}>
              <Figure kind="khimar" hijab="#D08478" outfit="#F7EBD3" trim="#453F3D" label={t.heroAlt} />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t.shopBy}</h2>
          <div className={`mry-scroll ${styles.tiles}`}>
            {(categories.data ?? []).map((category) => (
              <Link key={category.id} to={`/c/${category.slug}`} className={`mry-press ${styles.tile}`}>
                <span className={styles.tileArt}>{category.image && <img src={category.image} alt="" />}</span>
                <span className={styles.tileName}>{category.name}</span>
              </Link>
            ))}
            {categories.isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={styles.tile} aria-hidden="true">
                  <span className={`mry-skel ${styles.tileArt}`} />
                </span>
              ))}
          </div>
        </section>

        {fresh.data?.count !== 0 && (
          <section className={styles.section}>
            <SectionHead title={t.newIn} to="/new" />
            <ProductGrid cards={fresh.data?.items} />
          </section>
        )}

        <section className={styles.how}>
          <div className={styles.howHead}>
            <span className={styles.howIcon}>
              <Icon name="whatsapp" />
            </span>
            <h2>{t.howTitle}</h2>
          </div>
          <ol className={styles.steps}>
            {[t.step1, t.step2, t.step3].map((step, i) => (
              <li key={step}>
                <span className={styles.stepNo}>{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        {sale.data?.count !== 0 && (
          <section className={styles.section}>
            <SectionHead title={t.onSale} to="/sale" />
            <ProductScroller cards={sale.data?.items} />
          </section>
        )}

        <footer className={styles.footer}>
          <img src="/logo.svg" width={42} height={60} alt="" />
          <span className={styles.footerBrand}>{t.brand}</span>
          <span className={styles.footerNote}>{store?.hours || t.hours}</span>
          <div className={styles.social}>
            <SocialLinks store={store} className={styles.socialLink} />
          </div>
          <span className={styles.rights}>{t.rights}</span>
        </footer>
      </main>
    </>
  );
}
