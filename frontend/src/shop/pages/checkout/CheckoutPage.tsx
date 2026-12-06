import { type ChangeEvent, useCallback, useState } from "react";
import { useNavigate } from "react-router";

import { useBagVariants } from "../../../api/catalog";
import type { Customer } from "../../../api/types";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { Message } from "../../../components/Message";
import { useLanguage } from "../../../i18n/language";
import { pulse } from "../../../lib/useBump";
import { BottomBar } from "../../components/BottomBar";
import { WhatsAppSheet } from "../../components/WhatsAppSheet";
import { Header } from "../../layout/Header";
import { useToast } from "../../../components/toast/context";
import { bag, useBag } from "../../state/bag";
import { detailsStore, rememberDetails } from "../../state/details";
import styles from "./CheckoutPage.module.css";
import { Field } from "./Field";
import { type Details, EMPTY_DETAILS, errorsOf, toCustomer } from "./form";
import { GOVERNORATES } from "./governorates";
import { OrderSummary } from "./OrderSummary";

type Input = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Delivery details, then the order goes out as a WhatsApp message. */
export function CheckoutPage() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const toast = useToast();
  const lines = useBag();
  const variants = useBagVariants(lines.map((line) => line.variantId));
  // Filled from the last order sent on this device.
  const [details, setDetails] = useState<Details>(() => ({ ...EMPTY_DETAILS, ...detailsStore.get() }));
  const [tried, setTried] = useState(false);
  const [shakes, setShakes] = useState(0);
  const [customer, setCustomer] = useState<Customer | null>(null);

  const onUnavailable = useCallback(() => {
    setCustomer(null);
    toast({ text: t.bagChanged });
    navigate("/bag");
  }, [toast, t.bagChanged, navigate]);

  if (lines.length === 0) {
    return (
      <>
        <Header variant="back" title={t.checkoutTitle} />
        <Message icon="bag" motion="bob" title={t.bagEmptyTitle} sub={t.bagEmptySub} action={{ label: t.browseNew, onClick: () => navigate("/new") }} />
      </>
    );
  }

  const errors = tried ? errorsOf(details) : {};
  const set = (key: keyof Details) => (event: ChangeEvent<Input>) => setDetails({ ...details, [key]: event.target.value });

  const byId = new Map(variants.data?.map((variant) => [variant.id, variant]));
  const rows = lines.flatMap((line) => {
    const variant = byId.get(line.variantId);
    if (!variant) return [];
    const unit = variant.product.sale_price ?? variant.product.price;
    const label = `${variant.product.name} · ${variant.color.name} · ${variant.size.name} × ${line.qty}`;
    return [{ id: line.variantId, label, total: unit * line.qty }];
  });
  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  const send = () => {
    if (Object.keys(errorsOf(details)).length) {
      setTried(true);
      setShakes(shakes + 1);
      return;
    }
    setCustomer(toCustomer(details, lang));
  };

  return (
    <>
      <Header variant="back" title={t.checkoutTitle} />
      <main className={styles.page}>
        <OrderSummary rows={rows} count={count} subtotal={variants.data ? rows.reduce((sum, row) => sum + row.total, 0) : null} />

        {Object.keys(errors).length > 0 && (
          <div role="alert" className={styles.errorSummary} style={{ animation: pulse(shakes, "shake") }}>
            <Icon name="alert" size={18} />
            {t.errSummary}
          </div>
        )}

        <Field label={t.name} error={errors.name && t.errName}>
          {(control) => <input {...control} value={details.name} onChange={set("name")} placeholder={t.phName} autoComplete="name" />}
        </Field>
        <Field label={t.phone} error={errors.phone && t.errPhone}>
          {(control) => (
            <input
              {...control}
              className={`${control.className} ${styles.phone}`}
              type="tel"
              inputMode="numeric"
              dir="ltr"
              value={details.phone}
              onChange={set("phone")}
              placeholder="01xxxxxxxxx"
              autoComplete="tel"
            />
          )}
        </Field>
        <Field label={t.gov} error={errors.gov && t.errGov}>
          {(control) => (
            <select {...control} value={details.gov} onChange={set("gov")}>
              <option value="">{t.choose}</option>
              {GOVERNORATES.map(([key, ar, en]) => (
                <option key={key} value={key}>
                  {lang === "en" ? en : ar}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={t.address} error={errors.address && t.errAddress}>
          {(control) => (
            <textarea {...control} rows={3} value={details.address} onChange={set("address")} placeholder={t.phAddress} autoComplete="street-address" />
          )}
        </Field>
        <Field label={t.note}>
          {(control) => <textarea {...control} rows={2} value={details.note} onChange={set("note")} placeholder={t.phNote} />}
        </Field>

        <p className={styles.payNote}>
          <Icon name="info" size={18} />
          {t.payNote}
        </p>

        <BottomBar>
          <Button height={52} className={styles.send} onClick={send}>
            <Icon name="whatsapp" size={22} />
            {t.sendWa}
          </Button>
        </BottomBar>
      </main>

      {customer && (
        <WhatsAppSheet
          lines={lines.map((line) => ({ variant_id: line.variantId, qty: line.qty }))}
          customer={customer}
          onClose={() => setCustomer(null)}
          onSent={(reference) => {
            rememberDetails(details);
            navigate("/sent", { state: { reference } });
            bag.clear();
          }}
          onUnavailable={onUnavailable}
        />
      )}
    </>
  );
}
