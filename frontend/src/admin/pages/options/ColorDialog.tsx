import { useState } from "react";

import { ApiError } from "../../../api/client";
import { Figure } from "../../../components/Figure";
import { useToast } from "../../../components/toast/context";
import { type Color, useSaveColor } from "../../api/options";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import { FormDialog } from "../../components/FormDialog";
import styles from "./Options.module.css";
import { type ColorErrors, type ColorForm, colorErrors, colorServerErrors, HEX } from "./rules";

type Props = { initial: ColorForm; colors: Color[]; onClose: () => void };

const FIELD_IDS: Record<keyof ColorErrors, string> = { hex: "adm-co-hex", ar: "adm-co-ar", en: "adm-co-en" };

export function ColorDialog({ initial, colors, onClose }: Props) {
  const toast = useToast();
  const save = useSaveColor();
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState<ColorErrors>({});

  const errors = colorErrors(draft, colors);
  const shown: ColorErrors = tried ? { ...errors, ...fromServer } : {};
  const set = (change: Partial<ColorForm>) => {
    setDraft({ ...draft, ...change });
    setFromServer({});
  };
  const hex = draft.hex.trim();
  const valid = HEX.test(hex);

  const focusFirst = (problems: ColorErrors) => {
    const first = (["hex", "ar", "en"] as const).find((key) => problems[key]);
    if (first) document.getElementById(FIELD_IDS[first])?.focus();
  };

  const submit = () => {
    setTried(true);
    if (Object.keys(errors).length) return focusFirst(errors);
    const input = { name_ar: draft.nameAr.trim(), name_en: draft.nameEn.trim(), hex: hex.toUpperCase() };
    save.mutate(
      { id: draft.id, input },
      {
        onSuccess: (saved) => {
          onClose();
          toast({ text: draft.id ? "اتحفظ اللون" : `اتضاف لون «${saved.name_ar}»` });
        },
        onError: (error) => {
          const body = error instanceof ApiError && error.status === 400 ? (error.body as { errors?: Record<string, string> }) : null;
          const mapped = body?.errors ? colorServerErrors(body.errors) : null;
          if (mapped) {
            setFromServer(mapped);
            focusFirst(mapped);
          } else if (error instanceof ApiError && error.status === 404) {
            onClose();
            toast({ text: "اللون ده اتحذف من مكان تاني." });
          } else {
            toast({ text: "مقدرناش نحفظ. اتأكدي من الإنترنت وجربي تاني." });
          }
        },
      },
    );
  };

  return (
    <FormDialog
      title={draft.id ? "تعديل اللون" : "إضافة لون"}
      saveLabel={draft.id ? "حفظ" : "إضافة"}
      busy={save.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className={styles.swatchRow}>
        <span className={styles.preview}>
          <Figure kind="abaya" hijab="#D9C2A7" outfit={valid ? hex : "#D9C2A7"} skin="#D9AE8E" trim="#D08478" label="معاينة اللون" />
        </span>
        <Field id="adm-co-hex" label="كود اللون" required error={shown.hex} className={styles.hexField}>
          {(aria) => (
            <div className={styles.hexRow}>
              <input
                type="color"
                className={styles.picker}
                value={valid ? hex.toLowerCase() : "#000000"}
                onChange={(event) => set({ hex: event.target.value.toUpperCase() })}
                aria-label="اختيار اللون من العجلة"
              />
              <input
                {...aria}
                dir="ltr"
                className={`${form.input} ${styles.hex}`}
                value={draft.hex}
                maxLength={7}
                placeholder="#D08478"
                onChange={(event) => set({ hex: event.target.value })}
              />
            </div>
          )}
        </Field>
      </div>
      <div className={`${form.row} ${styles.names}`}>
        <Field id="adm-co-ar" label="الاسم بالعربي" required error={shown.ar}>
          {(aria) => (
            <input
              {...aria}
              data-autofocus
              className={form.input}
              value={draft.nameAr}
              maxLength={40}
              placeholder="مثال: نبيتي"
              onChange={(event) => set({ nameAr: event.target.value })}
            />
          )}
        </Field>
        <Field id="adm-co-en" label="الاسم بالإنجليزي" required error={shown.en}>
          {(aria) => (
            <input
              {...aria}
              dir="ltr"
              lang="en"
              className={form.input}
              value={draft.nameEn}
              maxLength={40}
              placeholder="e.g. Burgundy"
              onChange={(event) => set({ nameEn: event.target.value })}
            />
          )}
        </Field>
      </div>
    </FormDialog>
  );
}
