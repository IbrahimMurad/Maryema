import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { useProduct, useRelated } from "../../../api/catalog";
import { ApiError } from "../../../api/client";
import type { OrderLine, ProductDetail } from "../../../api/types";
import { ErrorMessage, Message } from "../../../components/Message";
import { useLanguage } from "../../../i18n/language";
import { fill, money } from "../../../i18n/format";
import { badgeOf } from "../../components/badge";
import { ProductScroller } from "../../components/ProductGrid";
import { WhatsAppSheet } from "../../components/WhatsAppSheet";
import { Header } from "../../layout/Header";
import { useToast } from "../../../components/toast/context";
import { bag } from "../../state/bag";
import { Accordions } from "./Accordions";
import { CtaBar } from "./CtaBar";
import { Gallery } from "./Gallery";
import { Options } from "./Options";
import styles from "./ProductPage.module.css";
import { photosOf } from "./selection";
import { SizeGuideSheet } from "./SizeGuideSheet";
import { useSelection } from "./useSelection";

export function ProductPage() {
  const { slug = "" } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const product = useProduct(slug);
  const notFound = product.error instanceof ApiError && product.error.status === 404;

  return (
    <>
      <Header variant="back" title={product.data?.section.name ?? ""} bag />
      {notFound ? (
        <Message title={t.notFoundTitle} sub={t.notFoundSub} action={{ label: t.backHome, onClick: () => navigate("/") }} />
      ) : product.isError ? (
        <ErrorMessage onRetry={() => product.refetch()} />
      ) : product.data ? (
        // A new piece (a related card) starts with fresh pickers.
        <ProductView key={product.data.slug} product={product.data} onStale={() => product.refetch()} />
      ) : (
        <ProductSkeleton />
      )}
    </>
  );
}

function ProductView({ product, onStale }: { product: ProductDetail; onStale: () => void }) {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const toast = useToast();
  const selection = useSelection(product);
  const related = useRelated(product.slug).data;
  const [guide, setGuide] = useState(false);
  const [quick, setQuick] = useState<OrderLine[] | null>(null);

  const unit = product.sale_price ?? product.price;
  const crumb = product.category.id === product.section.id ? product.section.name : `${product.section.name} · ${product.category.name}`;

  const addToBag = () => {
    const variant = selection.require();
    if (!variant) return;
    bag.add(variant.id, selection.qty, variant.stock);
    toast({ text: t.added, action: { label: t.viewBag, run: () => navigate("/bag") } });
  };

  const quickOrder = () => {
    const variant = selection.require();
    if (variant) setQuick([{ variant_id: variant.id, qty: selection.qty }]);
  };

  const onUnavailable = useCallback(() => {
    setQuick(null);
    toast({ text: t.unavailable });
    onStale();
  }, [toast, t.unavailable, onStale]);

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <div className={styles.media}>
          <Gallery
            key={selection.colorId ?? 0}
            productId={product.id}
            photos={photosOf(product, selection.colorId)}
            badge={badgeOf(product, t, lang)}
          />
        </div>

        <div className={styles.info}>
          <div className={styles.heading}>
            <Link to={`/c/${product.category.slug}`} className={`mry-link ${styles.crumb}`}>
              {crumb}
            </Link>
            <h2 className={styles.name}>{product.name}</h2>
            <div className={styles.prices}>
              <span className={styles.price} data-sale={product.sale_price !== null || undefined}>
                {money(unit, lang)}
              </span>
              {product.sale_price !== null && (
                <>
                  <span className={styles.old}>{money(product.price, lang)}</span>
                  <span className={styles.save}>{fill(t.saveAmount, { amount: money(product.price - unit, lang) })}</span>
                </>
              )}
            </div>
          </div>

          <Options product={product} selection={selection} onGuide={() => setGuide(true)} />
          <Accordions product={product} />
          <CtaBar total={unit * selection.qty} soldOut={selection.soldOut} onQuickOrder={quickOrder} onAdd={addToBag} />
        </div>
      </div>

      {!!related?.length && (
        <section className={styles.related}>
          <h2>{t.related}</h2>
          <ProductScroller cards={related} width={150} />
        </section>
      )}

      {guide && <SizeGuideSheet product={product} sizeId={selection.sizeId} onClose={() => setGuide(false)} />}
      {quick && (
        <WhatsAppSheet
          lines={quick}
          onClose={() => setQuick(null)}
          onSent={(reference) => navigate("/sent", { state: { reference } })}
          onUnavailable={onUnavailable}
        />
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className={styles.page} aria-hidden="true">
      <div className={styles.top}>
        <div className={styles.media}>
          <div className={`mry-skel ${styles.skelPhoto}`} />
        </div>
        <div className={styles.info}>
          <div className={styles.heading}>
            <div className="mry-skel" style={{ width: "30%", height: 14 }} />
            <div className="mry-skel" style={{ width: "75%", height: 26 }} />
            <div className="mry-skel" style={{ width: "35%", height: 22 }} />
          </div>
          <div className="mry-skel" style={{ height: 44, width: "60%" }} />
          <div className="mry-skel" style={{ height: 44, width: "80%" }} />
        </div>
      </div>
    </div>
  );
}
