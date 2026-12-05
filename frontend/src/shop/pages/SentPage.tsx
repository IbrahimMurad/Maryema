import { Navigate, useLocation, useNavigate } from "react-router";

import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { Header } from "../layout/Header";
import styles from "./SentPage.module.css";

/** After WhatsApp opens: the order's reference and the way home. */
export function SentPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const reference = (useLocation().state as { reference?: string } | null)?.reference;
  if (!reference) return <Navigate to="/" replace />;

  return (
    <>
      <Header variant="brand" />
      <div className={styles.page}>
        <div className={styles.art}>
          <img src="/logo.svg" width={98} height={140} alt="" className={styles.logo} />
          <span className={styles.sparkle} data-n="1">
            <Icon name="sparkle" size={26} />
          </span>
          <span className={styles.sparkle} data-n="2">
            <Icon name="sparkle" size={20} />
          </span>
          <span className={styles.sparkle} data-n="3">
            <Icon name="sparkle" size={16} />
          </span>
        </div>
        <h2 className={styles.title}>{t.sentTitle}</h2>
        <p className={styles.sub}>{t.sentSub}</p>
        <span className={styles.reference}>
          {t.orderNo}: <bdi>{reference}</bdi>
        </span>
        <Button height={50} onClick={() => navigate("/")} style={{ padding: "0 26px", fontSize: 16 }}>
          {t.backHome}
        </Button>
      </div>
    </>
  );
}
