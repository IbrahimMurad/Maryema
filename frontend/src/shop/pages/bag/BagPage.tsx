import { useEffect } from "react";
import { useNavigate } from "react-router";

import { useBagVariants } from "../../../api/catalog";
import { Button } from "../../../components/Button";
import { ErrorMessage, Message } from "../../../components/Message";
import { useLanguage } from "../../../i18n/language";
import { money } from "../../../i18n/format";
import { Header } from "../../layout/Header";
import { useToast } from "../../../components/toast/context";
import { bag, useBag } from "../../state/bag";
import { BagLineItem, BagLineSkeleton } from "./BagLineItem";
import styles from "./BagPage.module.css";
import { BagSummary } from "./BagSummary";

/** The bag: lines checked against today's stock and prices, then checkout. */
export function BagPage() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const toast = useToast();
  const lines = useBag();
  const variants = useBagVariants(lines.map((line) => line.variantId));
  const fresh = variants.data && !variants.isPlaceholderData ? variants.data : undefined;

  // Pieces sold out or unpublished since they were added: fix the bag and say so.
  useEffect(() => {
    if (fresh && bag.reconcile(fresh)) toast({ text: t.bagChanged });
  }, [fresh, toast, t.bagChanged]);

  const byId = new Map(variants.data?.map((variant) => [variant.id, variant]));
  const rows = lines.flatMap((line) => {
    const variant = byId.get(line.variantId);
    return variant ? [{ line, variant }] : [];
  });
  const subtotal = rows.reduce((sum, { line, variant }) => {
    const unit = variant.product.sale_price ?? variant.product.price;
    return sum + unit * line.qty;
  }, 0);

  const remove = (variantId: number) => {
    const removed = bag.remove(variantId);
    if (removed) toast({ text: t.removed, action: { label: t.undo, run: () => bag.restore(removed) } });
  };

  return (
    <>
      <Header variant="tab" title={t.bag} />
      <main className={styles.page}>
        {lines.length === 0 ? (
          <Message
            icon="bag"
            motion="bob"
            title={t.bagEmptyTitle}
            sub={t.bagEmptySub}
            action={{ label: t.browseNew, onClick: () => navigate("/new") }}
          />
        ) : variants.isError && !variants.data ? (
          <ErrorMessage onRetry={() => variants.refetch()} />
        ) : (
          <div className={styles.layout}>
            <ul className={styles.lines}>
              {variants.data
                ? rows.map(({ line, variant }) => (
                    <BagLineItem
                      key={line.variantId}
                      variant={variant}
                      qty={line.qty}
                      onQty={(qty) => bag.setQty(line.variantId, qty)}
                      onRemove={() => remove(line.variantId)}
                    />
                  ))
                : lines.map((line) => <BagLineSkeleton key={line.variantId} />)}
            </ul>
            <div className={styles.aside}>
              <BagSummary subtotal={subtotal} />
              <Button height={52} className={styles.checkout} disabled={!fresh} onClick={() => navigate("/checkout")}>
                {`${t.checkout} · ${money(subtotal, lang)}`}
              </Button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
