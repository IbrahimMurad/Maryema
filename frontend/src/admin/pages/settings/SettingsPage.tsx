import { Message } from "../../../components/Message";
import { useSettings } from "../../api/settings";
import panel from "../../components/panel.module.css";
import { SettingsForm } from "./SettingsForm";
import styles from "./Settings.module.css";

/** /admin/settings: the store's name, WhatsApp number and the texts the shop shows. */
export function SettingsPage() {
  const query = useSettings();

  if (query.isError && !query.data)
    return (
      <Message
        title="مقدرناش نفتح الإعدادات"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{ label: "جربي تاني", onClick: () => void query.refetch() }}
      />
    );

  if (!query.data)
    return (
      <div role="status" aria-label="بيتحمل" className={panel.page}>
        <div className="mry-skel" style={{ height: 60, width: 260, borderRadius: 14 }} />
        <div className={styles.layout}>
          <div className={styles.main}>
            <div className="mry-skel" style={{ height: 150, borderRadius: 20 }} />
            <div className="mry-skel" style={{ height: 300, borderRadius: 20 }} />
          </div>
          <div className={`mry-skel ${styles.aside}`} style={{ height: 460, borderRadius: 24 }} />
        </div>
      </div>
    );

  return <SettingsForm settings={query.data} />;
}
