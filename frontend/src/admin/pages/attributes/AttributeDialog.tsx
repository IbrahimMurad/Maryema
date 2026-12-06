import { useState } from "react";

import { ApiError } from "../../../api/client";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { useSaveAttribute } from "../../api/attributes";
import type { Attribute } from "../../api/options";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import { FormDialog } from "../../components/FormDialog";
import styles from "./Attributes.module.css";
import { type AttributeForm, nameError, serverError } from "./rules";

type Props = {
  initial: AttributeForm;
  attributes: Attribute[];
  onClose: () => void;
  /** A new attribute's card is where its values go next. */
  onAdded: (attribute: Attribute) => void;
};

export function AttributeDialog({ initial, attributes, onClose, onAdded }: Props) {
  const toast = useToast();
  const save = useSaveAttribute();
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState("");
  const error = tried ? fromServer || nameError(draft, attributes) : "";

  const set = (change: Partial<AttributeForm>) => {
    setDraft({ ...draft, ...change });
    setFromServer("");
  };

  const submit = () => {
    setTried(true);
    const field = document.getElementById("adm-a-ar");
    if (nameError(draft, attributes)) return field?.focus();
    const input = { name_ar: draft.nameAr.trim(), name_en: draft.nameEn.trim() };
    save.mutate(
      { id: draft.id, input },
      {
        onSuccess: (saved) => {
          onClose();
          if (draft.id) return toast({ text: "اتحفظت الخاصية" });
          toast({ text: `اتضافت خاصية «${saved.name_ar}»، واختياراتها بتتضاف من الكارت` });
          onAdded(saved);
        },
        onError: (failure) => {
          const body = failure instanceof ApiError && failure.status === 400 ? (failure.body as { errors?: Record<string, string> }) : null;
          const message = body?.errors ? serverError(body.errors, draft.nameAr) : null;
          if (message) {
            setFromServer(message);
            field?.focus();
          } else if (failure instanceof ApiError && failure.status === 404) {
            onClose();
            toast({ text: "الخاصية دي اتحذفت من مكان تاني." });
          } else toast({ text: "مقدرناش نحفظ. اتأكدي من الإنترنت وجربي تاني." });
        },
      },
    );
  };

  return (
    <FormDialog
      title={draft.id ? "تعديل الخاصية" : "إضافة خاصية"}
      saveLabel={draft.id ? "حفظ" : "إضافة"}
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field id="adm-a-ar" label="اسم الخاصية بالعربي" required error={error || undefined}>
        {(aria) => (
          <input
            {...aria}
            data-autofocus
            className={form.input}
            value={draft.nameAr}
            maxLength={40}
            placeholder="مثال: الخامة"
            onChange={(event) => set({ nameAr: event.target.value })}
          />
        )}
      </Field>
      <Field id="adm-a-en" label="بالإنجليزي" optional hint="لو فاضي، المتجر الإنجليزي هيعرض الاسم العربي.">
        {(aria) => (
          <input
            {...aria}
            dir="ltr"
            lang="en"
            className={form.input}
            value={draft.nameEn}
            maxLength={40}
            placeholder="e.g. Material"
            onChange={(event) => set({ nameEn: event.target.value })}
          />
        )}
      </Field>
      {!draft.id && (
        <p className={styles.tip}>
          <Icon name="info" size={16} />
          الاختيارات، زي «قطن» و«شيفون»، بتتضاف من كارت الخاصية بعد الحفظ.
        </p>
      )}
    </FormDialog>
  );
}
