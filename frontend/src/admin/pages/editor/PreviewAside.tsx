import { Icon } from "../../../components/Icon";
import { ProductCard } from "../../../shop/components/ProductCard";
import type { Attribute, Color } from "../../api/options";
import panel from "../../components/panel.module.css";
import { checksOf, type Draft, stockTotal } from "./draft";
import styles from "./Editor.module.css";

const VISIBILITY = {
  published: { icon: "eye", text: "ظاهر في المتجر بالشكل ده بعد الحفظ." },
  draft: { icon: "eyeOff", text: "مسودة: العميلات مش هيشوفوه لحد ما يتنشر." },
  archived: { icon: "archive", text: "مؤرشف: مخفي من المتجر." },
} as const;

type Props = { draft: Draft; colors: Color[]; attributes: Attribute[] };

/** The shop's own card, drawn from the form as it is now, and what's left
 * before the product can be published. */
export function PreviewAside({ draft, colors, attributes }: Props) {
  const price = Number(draft.price) || 0;
  const sale = Number(draft.sale) || 0;
  const cover = draft.images[0];
  const offered = draft.colors.map((id) => colors.find((color) => color.id === id)).filter((c) => c !== undefined);
  const specs = attributes
    .map((attribute) => ({
      name: attribute.name_ar,
      values: attribute.values.filter((value) => draft.attrs.includes(value.id)).map((value) => value.value_ar),
    }))
    .filter((spec) => spec.values.length);
  const checks = checksOf(draft);
  const pct = Math.round((checks.filter((check) => check.done).length / checks.length) * 100);
  const visibility = VISIBILITY[draft.status];

  return (
    <aside aria-label="معاينة المنتج" className={styles.aside}>
      <div className={`${panel.panel} ${styles.previewCard}`}>
        <div className={styles.spread}>
          <h2 className={panel.title}>شكله في المتجر</h2>
          <span className={styles.live}>
            <Icon name="eye" size={16} />
            معاينة حية
          </span>
        </div>
        {/* inert: a picture of the card, not a link or a heart to press */}
        <div className={styles.card} inert>
          <ProductCard
            card={{
              id: 0,
              slug: "",
              name: draft.nameAr.trim() || "اسم المنتج",
              price,
              sale_price: price && draft.sale !== "" && sale < price ? sale : null,
              is_new: false,
              sold_out: draft.colors.length > 0 && draft.sizes.length > 0 && stockTotal(draft) === 0,
              cover: cover ? { url: cover.url, alt: cover.alt, color_id: cover.colorId } : null,
              colors: offered.map((color) => ({ id: color.id, name: color.name_ar, hex: color.hex })),
            }}
          />
        </div>
        <div className={styles.specs}>
          <span>في «التفاصيل» بصفحة المنتج</span>
          {specs.length ? (
            <dl>
              {specs.map((spec) => (
                <div key={spec.name}>
                  <dt>{spec.name}</dt>
                  <dd>{spec.values.join("، ")}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <span>مفيش خصائص متختارة.</span>
          )}
        </div>
        <p className={styles.visibility}>
          <Icon name={visibility.icon} size={16} />
          {visibility.text}
        </p>
      </div>

      <div className={`${panel.panel} ${styles.ready}`}>
        <div className={styles.spread}>
          <h2 className={panel.title}>جاهز للنشر؟</h2>
          <span className={styles.pct}>{`${pct}%`}</span>
        </div>
        <div className={styles.bar}>
          <div style={{ width: `${pct}%` }} />
        </div>
        <ul role="list" className={styles.checks}>
          {checks.map((check) => (
            <li key={check.label} data-done={check.done || undefined}>
              <span className={styles.tick}>{check.done && <Icon name="check" size={14} strokeWidth={2.6} />}</span>
              {check.label}
              <span className="sr-only">{check.done ? "(جاهز)" : "(ناقص)"}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
