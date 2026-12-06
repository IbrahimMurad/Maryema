import { useEffect, useState } from "react";

import { Icon } from "../../../components/Icon";
import type { Category } from "../../api/categories";
import panel from "../../components/panel.module.css";
import styles from "./Products.module.css";

type Props = {
  q: string;
  onSearch: (q: string) => void;
  category: number | null;
  categories: Category[];
  onCategory: (id: number | null) => void;
};

/** Search by name, then narrow to one top-level category. */
export function ProductFilters({ q, onSearch, category, categories, onCategory }: Props) {
  const [text, setText] = useState(q);
  const [sent, setSent] = useState(q);
  if (q !== sent) {
    // Changed from outside (cleared, or the back button): show it.
    setSent(q);
    setText(q);
  }

  useEffect(() => {
    if (text === sent) return;
    const timer = setTimeout(() => {
      setSent(text);
      onSearch(text);
    }, 250);
    return () => clearTimeout(timer);
  }, [text, sent, onSearch]);

  const chips = [{ id: null, name_ar: "كل الأقسام" }, ...categories];

  return (
    <div className={`${panel.panel} ${styles.filters}`}>
      <div className={styles.search}>
        <span aria-hidden="true" className={styles.searchIcon}>
          <Icon name="search" size={20} />
        </span>
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="بحث في المنتجات"
          placeholder="بحث باسم المنتج، بالعربي أو الإنجليزي"
        />
        {text && (
          <button
            type="button"
            className={`mry-press ${styles.clear}`}
            onClick={() => {
              setText("");
              setSent("");
              onSearch("");
            }}
            aria-label="مسح البحث"
          >
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <div role="group" aria-label="القسم" className={styles.chips}>
        {chips.map((chip) => (
          <button
            key={chip.id ?? "all"}
            type="button"
            className={`mry-press ${styles.chip}`}
            aria-pressed={category === chip.id}
            onClick={() => onCategory(chip.id)}
          >
            {chip.name_ar}
          </button>
        ))}
      </div>
    </div>
  );
}
