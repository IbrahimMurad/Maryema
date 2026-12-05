import { useNavigate } from "react-router";

import { useCategories } from "../../../api/catalog";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { useRecent } from "../../state/recent";
import styles from "./SearchPage.module.css";

/** Before typing: recent searches, popular sections and a word on how search works. */
export function SearchIdle({ onPick }: { onPick: (word: string) => void }) {
  const { t } = useLanguage();
  const recent = useRecent();
  return (
    <>
      {recent.length > 0 && (
        <section className={styles.section}>
          <h2>{t.recent}</h2>
          <div className={styles.chips}>
            {recent.map((word) => (
              <button key={word} type="button" className={`mry-press ${styles.recent}`} onClick={() => onPick(word)}>
                <Icon name="clock" size={16} />
                {word}
              </button>
            ))}
          </div>
        </section>
      )}
      <section className={styles.section}>
        <h2>{t.popular}</h2>
        <PopularChips />
      </section>
      <p className={styles.hint}>
        <Icon name="info" size={18} />
        {t.searchHint}
      </p>
    </>
  );
}

/** Every section as a chip: where to go when a search finds nothing. */
export function PopularChips({ center = false }: { center?: boolean }) {
  const navigate = useNavigate();
  const categories = useCategories().data ?? [];
  return (
    <div className={styles.chips} style={center ? { justifyContent: "center" } : undefined}>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`mry-press ${styles.popular}`}
          onClick={() => navigate(`/c/${category.slug}`)}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
