import { Link, useNavigate } from "react-router";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { Attention } from "../../api/dashboard";
import panel from "../../components/panel.module.css";
import { Thumb } from "../../components/Thumb";
import { issueOf } from "./attention";
import styles from "./Dashboard.module.css";

/** Sold-out pieces, low stock and drafts that can't be published yet. */
export function AttentionPanel({ items, count }: { items: Attention[]; count: number }) {
  const navigate = useNavigate();
  return (
    <div className={`${panel.panel} ${styles.main}`}>
      <div className={styles.panelHead}>
        <h2 className={`${panel.title} ${styles.withCount}`}>
          محتاج انتباهك
          <span className={styles.count}>{count}</span>
        </h2>
        <Link to="/admin/products" className={`mry-link ${styles.more}`}>
          كل المنتجات
          <Icon name="chevron" size={16} />
        </Link>
      </div>

      {items.length ? (
        <ul role="list" className={styles.attention}>
          {items.map((item) => (
            <li key={item.product.id}>
              <Thumb cover={item.product.cover} />
              <span className={styles.what}>
                <span className={styles.name}>{item.product.name}</span>
                <span className={styles.issue} data-tone={item.kind === "draft" ? "plum" : "brick"}>
                  <Icon name={item.kind === "draft" ? "edit" : "alert"} size={16} />
                  {issueOf(item)}
                </span>
              </span>
              <Button
                variant="outline"
                height={40}
                onClick={() => navigate(`/admin/products/${item.product.id}`)}
                aria-label={`تعديل ${item.product.name}`}
              >
                تعديل
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.allGood}>
          <span>
            <Icon name="sparkle" size={24} />
          </span>
          <strong>كل حاجة تمام</strong>
          <p>مفيش مقاسات خلصت ولا مسودات ناقصة.</p>
        </div>
      )}
    </div>
  );
}
