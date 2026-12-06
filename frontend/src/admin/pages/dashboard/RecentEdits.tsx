import { Link } from "react-router";

import type { Dashboard } from "../../api/dashboard";
import panel from "../../components/panel.module.css";
import { StatusPill } from "../../components/StatusPill";
import { Thumb } from "../../components/Thumb";
import { ago } from "../../lib/arabic";
import styles from "./Dashboard.module.css";

export function RecentEdits({ products }: { products: Dashboard["recent"] }) {
  if (!products.length) return null;
  return (
    <div className={panel.panel}>
      <h2 className={panel.title}>آخر التعديلات</h2>
      <div className={styles.recent}>
        {products.map((product) => (
          <Link key={product.id} to={`/admin/products/${product.id}`} className={`mry-card ${styles.recentCard}`}>
            <Thumb cover={product.cover} />
            <span className={styles.what}>
              <span className={`${styles.name} ${styles.ellipsis}`}>{product.name || "بدون اسم"}</span>
              <span className={styles.meta}>
                <StatusPill status={product.status} />
                <span>{ago(product.updated_at)}</span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
