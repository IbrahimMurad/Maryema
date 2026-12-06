import { useNavigate } from "react-router";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { Message } from "../../../components/Message";
import { useDashboard } from "../../api/dashboard";
import panel from "../../components/panel.module.css";
import { AttentionPanel } from "./AttentionPanel";
import styles from "./Dashboard.module.css";
import { RecentEdits } from "./RecentEdits";
import { Shortcuts, WhatsAppCard } from "./SidePanels";
import { StatCards } from "./StatCards";

function today(): string {
  try {
    return new Date().toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
  } catch {
    return "";
  }
}

/** The admin's first page: the shop at a glance and what needs a look. */
export function DashboardPage() {
  const dashboard = useDashboard();
  const navigate = useNavigate();
  const date = today();

  return (
    <section aria-labelledby="adm-h-dash" className={panel.page}>
      <div className={panel.head}>
        <div>
          <h1 id="adm-h-dash">{new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير"}</h1>
          <p>{date ? `${date} · ` : ""}ده ملخص المتجر النهارده</p>
        </div>
        <Button height={44} onClick={() => navigate("/admin/products/new")}>
          <Icon name="plus" size={20} />
          إضافة منتج
        </Button>
      </div>

      {dashboard.isPending ? (
        <div role="status" aria-label="بيتحمل" className={styles.skeleton}>
          <div className={styles.stats}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="mry-skel" style={{ height: 150, borderRadius: 20 }} />
            ))}
          </div>
          <div className={styles.columns}>
            <div className={`mry-skel ${styles.main}`} style={{ height: 320, borderRadius: 20 }} />
            <div className={`mry-skel ${styles.side}`} style={{ height: 320, borderRadius: 20 }} />
          </div>
        </div>
      ) : dashboard.isError ? (
        <Message
          title="مقدرناش نجيب ملخص المتجر"
          sub="اتأكدي من الإنترنت وجربي تاني."
          action={{ label: "جربي تاني", onClick: () => void dashboard.refetch() }}
        />
      ) : (
        <>
          <StatCards stats={dashboard.data.stats} />
          <div className={styles.columns}>
            <AttentionPanel items={dashboard.data.attention} count={dashboard.data.attention_count} />
            <div className={`${styles.side} ${styles.stack}`}>
              <Shortcuts />
              <WhatsAppCard />
            </div>
          </div>
          <RecentEdits products={dashboard.data.recent} />
        </>
      )}
    </section>
  );
}
