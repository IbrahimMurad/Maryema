import { Link } from "react-router";

import { Icon } from "../../../components/Icon";
import type { IconName } from "../../../components/icons";
import type { Dashboard } from "../../api/dashboard";
import styles from "./Dashboard.module.css";

type Card = { n: number; label: string; sub: string; icon: IconName; tone: string; to: string };

export function StatCards({ stats }: { stats: Dashboard["stats"] }) {
  const sub = stats.categories - stats.top_categories;
  const cards: Card[] = [
    { n: stats.published, label: "منتج منشور", sub: "ظاهر للعميلات دلوقتي", icon: "eye", tone: "butter", to: "/admin/products?status=published" },
    { n: stats.drafts, label: "مسودة", sub: "محتاجة تكملة قبل النشر", icon: "edit", tone: "plum", to: "/admin/products?status=draft" },
    { n: stats.pieces_out, label: "لون ومقاس خلصوا", sub: "في المنتجات المنشورة", icon: "alert", tone: "brick", to: "/admin/products?status=published" },
    { n: stats.categories, label: "قسم", sub: `${stats.top_categories} رئيسي و${sub} فرعي`, icon: "layers", tone: "sand", to: "/admin/categories" },
  ];

  return (
    <div className={styles.stats}>
      {cards.map((card, i) => (
        <Link key={card.label} to={card.to} className={`mry-card ${styles.stat}`} style={{ animationDelay: `${i * 70}ms` }}>
          <span className={styles.statIcon} data-tone={card.tone}>
            <Icon name={card.icon} size={22} />
          </span>
          <span className={styles.statN}>{card.n}</span>
          <span className={styles.statText}>
            <span>{card.label}</span>
            <span>{card.sub}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
