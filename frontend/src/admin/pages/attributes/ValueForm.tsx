import { type FormEvent, useState } from "react";

import { ApiError } from "../../../api/client";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { useAddValue } from "../../api/attributes";
import type { Attribute } from "../../api/options";
import form from "../../components/form.module.css";
import styles from "./Attributes.module.css";
import { serverError, valueError } from "./rules";

type Props = { attribute: Attribute; example: string };

/** The card's "new value" row. Focus stays in it, ready for the next one. */
export function ValueForm({ attribute, example }: Props) {
  const toast = useToast();
  const add = useAddValue();
  const [ar, setAr] = useState("");
  const [en, setEn] = useState("");
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState("");
  // Checked against the values as they are now: deleting the clash clears it.
  const error = tried ? fromServer || valueError(ar, attribute) : "";
  const id = `adm-v-ar-${attribute.id}`;
  const errorId = `adm-v-e-${attribute.id}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (add.isPending) return;
    const field = document.getElementById(id);
    setTried(true);
    if (valueError(ar, attribute)) return field?.focus();
    add.mutate(
      { attributeId: attribute.id, input: { value_ar: ar.trim(), value_en: en.trim() } },
      {
        onSuccess: (value) => {
          setAr("");
          setEn("");
          setTried(false);
          field?.focus();
          toast({ text: `اتضاف «${value.value_ar}» في ${attribute.name_ar}` });
        },
        onError: (failure) => {
          const body = failure instanceof ApiError && failure.status === 400 ? (failure.body as { errors?: Record<string, string> }) : null;
          const message = body?.errors ? serverError(body.errors, ar, attribute) : null;
          if (message) {
            setFromServer(message);
            field?.focus();
          } else if (failure instanceof ApiError && failure.status === 404) toast({ text: "الخاصية دي اتحذفت من مكان تاني." });
          else toast({ text: "مقدرناش نضيف الاختيار. اتأكدي من الإنترنت وجربي تاني." });
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={submit} className={styles.valueForm}>
      <span className={form.label}>اختيار جديد</span>
      <div className={styles.valueRow}>
        <input
          id={id}
          className={`${form.input} ${styles.valueInput}`}
          value={ar}
          maxLength={40}
          placeholder={`بالعربي، مثال: ${example}`}
          aria-label={`اختيار جديد في ${attribute.name_ar} بالعربي`}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setAr(event.target.value);
            setTried(false);
            setFromServer("");
          }}
        />
        <input
          dir="ltr"
          lang="en"
          className={`${form.input} ${styles.valueInput}`}
          value={en}
          maxLength={40}
          placeholder="English (optional)"
          aria-label={`اختيار جديد في ${attribute.name_ar} بالإنجليزي`}
          onChange={(event) => setEn(event.target.value)}
        />
        <Button type="submit" variant="outline" height={44} aria-busy={add.isPending}>
          <Icon name="plus" size={16} />
          إضافة
        </Button>
      </div>
      {error && (
        <span id={errorId} className={form.error}>
          {error}
        </span>
      )}
    </form>
  );
}
