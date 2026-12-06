import { Link } from "react-router";

import { Icon } from "../../../components/Icon";
import type { Attribute } from "../../api/options";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

/** What shows under «التفاصيل» on the product page; several values per attribute. */
export function AttributesCard({ draft, set, attributes }: Omit<CardProps, "errors"> & { attributes: Attribute[] }) {
  const toggle = (id: number) =>
    set({ attrs: draft.attrs.includes(id) ? draft.attrs.filter((other) => other !== id) : [...draft.attrs, id] });

  return (
    <div className={panel.panel}>
      <div className={styles.spread} style={{ gap: 12 }}>
        <h2 className={panel.title}>
          الخصائص <span className={styles.subtle}>(اختياري)</span>
        </h2>
        <Link to="/admin/attributes" className={`mry-link ${styles.manage}`}>
          إدارة الخصائص
          <Icon name="chevron" size={16} />
        </Link>
      </div>
      <p className={styles.lead}>
        بتظهر للعميلة في «التفاصيل» في صفحة المنتج. ينفع أكتر من اختيار في نفس الخاصية، زي «كتان» و«فيسكوز».
      </p>

      {attributes.map((attribute) => (
        <div key={attribute.id} role="group" aria-labelledby={`adm-at-${attribute.id}`} className={styles.attribute}>
          <span id={`adm-at-${attribute.id}`} className={form.label}>
            {attribute.name_ar}
          </span>
          <div className={form.chips}>
            {attribute.values.map((value) => {
              const on = draft.attrs.includes(value.id);
              return (
                <button
                  key={value.id}
                  type="button"
                  className={`mry-press ${form.chip}`}
                  aria-pressed={on}
                  onClick={() => toggle(value.id)}
                >
                  {value.value_ar}
                  {on && <Icon name="check" size={16} />}
                </button>
              );
            })}
            {!attribute.values.length && <span className={form.hint}>مفيش اختيارات للخاصية دي لسه.</span>}
          </div>
        </div>
      ))}

      {!attributes.length && (
        <p className={form.note}>
          <Icon name="info" size={18} />
          مفيش خصائص لسه. بتتضاف من «إدارة الخصائص».
        </p>
      )}
    </div>
  );
}
