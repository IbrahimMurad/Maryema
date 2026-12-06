import { useEffect } from "react";

import { useStoreInfo } from "../../api/catalog";
import { shortagesOf, useWhatsAppOrder } from "../../api/orders";
import type { Customer, OrderLine, Shortage } from "../../api/types";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { prettyPhone } from "../../i18n/format";
import { Sheet } from "../layout/Sheet";
import styles from "./WhatsAppSheet.module.css";

type Props = {
  lines: OrderLine[];
  /** Delivery details from checkout; none for a quick order. */
  customer?: Customer | null;
  onClose: () => void;
  /** WhatsApp opened with the message: go to the sent screen. */
  onSent: (reference: string) => void;
  /** Pieces ran out since the page loaded: the page fixes itself. */
  onUnavailable: (shortages: Shortage[]) => void;
};

/** The order message as it will be sent, and the button that opens WhatsApp. */
export function WhatsAppSheet({ lines, customer = null, onClose, onSent, onUnavailable }: Props) {
  const { t } = useLanguage();
  const order = useWhatsAppOrder(lines, customer);
  const whatsapp = useStoreInfo().data?.whatsapp;
  const error = order.error;
  const soldOut = shortagesOf(error).length > 0;

  useEffect(() => {
    const shortages = shortagesOf(error);
    if (shortages.length) onUnavailable(shortages);
  }, [error, onUnavailable]);

  const open = () => {
    if (!order.data) return;
    window.open(order.data.url, "_blank", "noopener");
    onSent(order.data.reference);
  };

  return (
    <Sheet
      title={t.waTitle}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" height={50} onClick={onClose}>
            {t.edit}
          </Button>
          <Button height={50} onClick={open} disabled={!order.data} className={styles.open}>
            <Icon name="whatsapp" size={20} />
            {t.openWa}
          </Button>
        </>
      }
    >
      <p className={styles.note}>{t.waNote}</p>
      {order.data && <div className={styles.bubble}>{order.data.text}</div>}
      {order.isPending && <div className={`mry-skel ${styles.bubble} ${styles.loading}`} aria-hidden="true" />}
      {order.isError && !soldOut && (
        <p role="alert" className={styles.error}>
          <Icon name="alert" size={18} />
          {t.errorSub}
          <button type="button" className="mry-link" onClick={() => order.refetch()}>
            {t.retry}
          </button>
        </p>
      )}
      {whatsapp && (
        <span className={styles.to}>
          <Icon name="phone" size={16} />
          {t.whatsappLabel}: <bdi dir="ltr">{prettyPhone(whatsapp)}</bdi>
        </span>
      )}
    </Sheet>
  );
}
