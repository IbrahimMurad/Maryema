import { useRef, useState } from "react";

import type { Image } from "../../../api/types";
import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { pulse } from "../../../lib/useBump";
import type { Badge } from "../../components/badge";
import { useSaved } from "../../state/saved";
import { useSaveToggle } from "../../state/useSaveToggle";
import styles from "./Gallery.module.css";

type Props = { productId: number; photos: Image[]; badge: Badge | null };

/** The photos of the picked colour: arrows, dots and a swipe, with badge and heart.
 * The page keys it by colour, so a new colour starts on its first photo. */
export function Gallery({ productId, photos, badge }: Props) {
  const { t, lang } = useLanguage();
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(0);
  const saved = useSaved().includes(productId);
  const toggle = useSaveToggle();
  const touchX = useRef<number | null>(null);
  const count = photos.length;
  const photo = photos[index];
  const go = (step: number) => setIndex((index + step + count) % count);

  const onTouchEnd = (x: number) => {
    if (touchX.current === null) return;
    const dx = x - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    // The next photo comes from the inline end: the left in Arabic.
    go((dx > 0) === (lang === "ar") ? 1 : -1);
  };

  return (
    <div
      className={styles.gallery}
      onTouchStart={(event) => (touchX.current = event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => onTouchEnd(event.changedTouches[0]?.clientX ?? 0)}
    >
      {photo && <img key={photo.url} src={photo.url} alt={photo.alt} className={styles.photo} />}
      {badge && (
        <span className={styles.badge} data-tone={badge.tone}>
          {badge.text}
        </span>
      )}
      <button
        type="button"
        className={`mry-press ${styles.heart}`}
        onClick={() => {
          toggle(productId);
          setHearts(hearts + 1);
        }}
        aria-label={saved ? t.unsave : t.save}
        aria-pressed={saved}
        data-on={saved || undefined}
      >
        <span style={{ display: "inline-flex", animation: pulse(hearts, "pop") }}>
          <Icon name={saved ? "heartFill" : "heart"} />
        </span>
      </button>
      {count > 1 && (
        <>
          <button type="button" className={`mry-press ${styles.arrow}`} data-side="start" onClick={() => go(-1)} aria-label={t.prevImg}>
            <Icon name="back" size={20} />
          </button>
          <button type="button" className={`mry-press ${styles.arrow}`} data-side="end" onClick={() => go(1)} aria-label={t.nextImg}>
            <Icon name="chevron" size={20} />
          </button>
          <div className={styles.dots}>
            {photos.map((item, i) => (
              <button
                key={item.url}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${t.imgN} ${i + 1}`}
                aria-pressed={i === index}
              >
                <span />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
