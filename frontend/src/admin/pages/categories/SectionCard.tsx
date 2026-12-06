import { Icon } from "../../../components/Icon";
import type { Category } from "../../api/categories";
import { IconButton } from "../../components/IconButton";
import { products } from "../../lib/arabic";
import styles from "./Categories.module.css";
import type { Section } from "./tree";

type Props = {
  section: Section;
  onAddSub: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

/** A top-level category, with its sub-categories listed under it. */
export function SectionCard({ section, onAddSub, onEdit, onDelete }: Props) {
  const { category, subs, total } = section;
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.thumb}>
          {category.image ? <img src={category.image} alt="" /> : <Icon name="layers" size={22} />}
        </span>
        <div className={styles.names}>
          <span>{category.name_ar}</span>
          <span lang="en">{category.name_en}</span>
        </div>
        <span className={styles.count}>{products(total)}</span>
        <div className={styles.tools}>
          <button type="button" className={`mry-press ${styles.addSub}`} onClick={onAddSub}>
            <Icon name="plus" size={16} />
            قسم فرعي
          </button>
          <IconButton icon="edit" label={`تعديل قسم ${category.name_ar}`} title="تعديل" onClick={() => onEdit(category)} />
          <IconButton icon="trash" label={`حذف قسم ${category.name_ar}`} title="حذف" danger onClick={() => onDelete(category)} />
        </div>
      </div>
      {subs.length > 0 ? (
        <ul role="list" className={styles.subs}>
          {subs.map((sub) => (
            <li key={sub.id}>
              <span className={styles.subName}>
                <span>{sub.name_ar}</span>
                <span lang="en">{sub.name_en}</span>
              </span>
              <span className={styles.subCount}>{products(sub.product_count)}</span>
              <IconButton icon="edit" size={18} label={`تعديل قسم ${sub.name_ar}`} title="تعديل" onClick={() => onEdit(sub)} />
              <IconButton icon="trash" size={18} label={`حذف قسم ${sub.name_ar}`} title="حذف" danger onClick={() => onDelete(sub)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.noSubs}>مفيش أقسام فرعية.</p>
      )}
    </div>
  );
}
