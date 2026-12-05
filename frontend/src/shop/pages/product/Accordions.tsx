import { useState } from "react";

import { useStoreInfo } from "../../../api/catalog";
import type { ProductDetail } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { list } from "../../../i18n/format";
import styles from "./Accordions.module.css";

type Panel = { id: string; title: string; body: string; specs?: ProductDetail["specs"] };

/** Details (with the specs table), fabric and care, delivery and exchange.
 * One opens at a time; details starts open. Empty ones are left out. */
export function Accordions({ product }: { product: ProductDetail }) {
  const { t, lang } = useLanguage();
  const store = useStoreInfo().data;
  const [open, setOpen] = useState<string | null>("details");
  const delivery = [store?.delivery, store?.exchange].filter(Boolean).join("\n") || t.deliveryText;

  const panels: Panel[] = [
    { id: "details", title: t.details, body: product.description, specs: product.specs },
    { id: "fabric", title: t.fabric, body: product.care },
    { id: "delivery", title: t.delivery, body: delivery },
  ];

  return (
    <div className={styles.list}>
      {panels
        .filter((panel) => panel.body || panel.specs?.length)
        .map((panel) => {
          const expanded = open === panel.id;
          return (
            <div key={panel.id} className={styles.item}>
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setOpen(expanded ? null : panel.id)}
                aria-expanded={expanded}
              >
                {panel.title}
                <span className="mry-rot" style={{ display: "inline-flex", transform: expanded ? "rotate(180deg)" : "none" }}>
                  <Icon name="chevronDown" size={20} />
                </span>
              </button>
              {expanded && (
                <div className={styles.body}>
                  {panel.body && <p>{panel.body}</p>}
                  {!!panel.specs?.length && (
                    <dl className={styles.specs}>
                      {panel.specs.map((spec) => (
                        <div key={spec.name}>
                          <dt>{spec.name}</dt>
                          <dd>{list(spec.values, lang)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
