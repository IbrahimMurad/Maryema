import { Icon } from "../../../components/Icon";
import type { Attribute, AttributeValue } from "../../api/options";
import { IconButton } from "../../components/IconButton";
import panel from "../../components/panel.module.css";
import { products } from "../../lib/arabic";
import styles from "./Attributes.module.css";
import { ValueForm } from "./ValueForm";

type Props = {
  attribute: Attribute;
  example: string;
  first: boolean;
  last: boolean;
  onMove: (step: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
  onRemoveValue: (value: AttributeValue) => void;
};

/** One attribute: its names, its place in the specs table, and its values. */
export function AttributeCard({ attribute, example, first, last, onMove, onEdit, onDelete, onRemoveValue }: Props) {
  const name = attribute.name_ar;
  return (
    <div className={`${panel.panel} ${styles.card}`}>
      <div className={styles.cardHead}>
        <div className={styles.names}>
          <h2 className={panel.title}>{name}</h2>
          <span lang={attribute.name_en ? "en" : undefined} data-missing={!attribute.name_en || undefined}>
            {attribute.name_en || "من غير اسم إنجليزي"}
          </span>
          <span>{attribute.product_count ? `على ${products(attribute.product_count)}` : "مش مستخدمة في منتجات لسه"}</span>
        </div>
        <div className={styles.tools}>
          <button type="button" className={`mry-press ${styles.move}`} onClick={() => onMove(-1)} disabled={first} aria-label={`تقديم ${name}`} title="تقديم">
            <span className={styles.up}>
              <Icon name="chevronDown" size={20} />
            </span>
          </button>
          <button type="button" className={`mry-press ${styles.move}`} onClick={() => onMove(1)} disabled={last} aria-label={`تأخير ${name}`} title="تأخير">
            <Icon name="chevronDown" size={20} />
          </button>
          <IconButton icon="edit" label={`تعديل خاصية ${name}`} title="تعديل" onClick={onEdit} />
          <IconButton icon="trash" label={`حذف خاصية ${name}`} title="حذف" danger onClick={onDelete} />
        </div>
      </div>

      <ul role="list" aria-label={`اختيارات ${name}`} className={styles.values}>
        {attribute.values.map((value) => (
          <li key={value.id} className={styles.value}>
            {value.value_ar}
            {value.value_en && <span lang="en">{value.value_en}</span>}
            {value.product_count > 0 && (
              <span className={styles.uses} title={`على ${products(value.product_count)}`}>
                {value.product_count}
              </span>
            )}
            <button type="button" className="mry-press" onClick={() => onRemoveValue(value)} aria-label={`حذف ${value.value_ar} من ${name}`}>
              <Icon name="close" size={16} />
            </button>
          </li>
        ))}
        {attribute.values.length === 0 && <li className={styles.none}>مفيش اختيارات لسه.</li>}
      </ul>

      <ValueForm attribute={attribute} example={example} />
    </div>
  );
}
