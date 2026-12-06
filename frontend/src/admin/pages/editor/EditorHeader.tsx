import { Link } from "react-router";

import { Icon } from "../../../components/Icon";
import { pulse } from "../../../lib/useBump";
import type { Status } from "../../api/types";
import { StatusPill } from "../../components/StatusPill";
import { plural } from "../../lib/arabic";
import type { Errors, FieldKey } from "./draft";
import styles from "./Editor.module.css";

const FIELD_IDS: Record<FieldKey, string> = {
  ar: "adm-ar",
  en: "adm-en",
  cat: "adm-cat",
  price: "adm-price",
  sale: "adm-sale",
  imgs: "adm-imgs",
  colors: "adm-colors",
  sizes: "adm-sizes",
};

type Props = { title: string; status: Status; dirty: boolean; errors: Errors; tried: boolean; shakes: number };

/** Back to the list, the product's name and state, and what blocks saving. */
export function EditorHeader({ title, status, dirty, errors, tried, shakes }: Props) {
  const problems = tried ? (Object.keys(FIELD_IDS) as FieldKey[]).filter((key) => errors[key]) : [];
  return (
    <>
      <div className={styles.head}>
        <Link to="/admin/products" className={`mry-link ${styles.back}`}>
          <Icon name="back" size={18} />
          المنتجات
        </Link>
        <div className={styles.titleRow}>
          <h1 id="adm-h-ed">{title}</h1>
          <StatusPill status={status} />
          {dirty && <span className={styles.dirty}>تغييرات مش محفوظة</span>}
        </div>
      </div>

      {problems.length > 0 && (
        <div role="alert" className={styles.summary} style={{ animation: pulse(shakes, "shake") }}>
          <span>
            <Icon name="alert" size={20} />
            {`فيه ${plural(problems.length, "حاجة واحدة ناقصة", "حاجتين ناقصين", "حاجات ناقصة", "حاجة ناقصة")} قبل الحفظ`}
          </span>
          <ul>
            {problems.map((key) => (
              <li key={key}>
                <button type="button" onClick={() => document.getElementById(FIELD_IDS[key])?.focus()}>
                  {errors[key]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
