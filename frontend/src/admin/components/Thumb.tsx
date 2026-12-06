import { Icon } from "../../components/Icon";
import type { Image } from "../api/types";
import styles from "./Thumb.module.css";

/** A product's cover in a list row; a quiet placeholder until it has photos. */
export function Thumb({ cover }: { cover: Image | null }) {
  return (
    <span className={styles.thumb}>
      {cover ? <img src={cover.url} alt="" loading="lazy" /> : <Icon name="image" size={20} />}
    </span>
  );
}
