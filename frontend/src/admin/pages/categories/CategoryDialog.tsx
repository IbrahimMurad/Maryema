import { useState } from "react";

import { ApiError } from "../../../api/client";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { type Category, useSaveCategory } from "../../api/categories";
import { Field } from "../../components/Field";
import form from "../../components/form.module.css";
import { FormDialog } from "../../components/FormDialog";
import styles from "./Categories.module.css";
import { type CategoryForm, type FormErrors, formErrors, serverErrors } from "./tree";

type Props = { initial: CategoryForm; categories: Category[]; onClose: () => void };

export function CategoryDialog({ initial, categories, onClose }: Props) {
  const toast = useToast();
  const save = useSaveCategory();
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState<FormErrors>({});

  const errors = formErrors(draft, categories);
  const shown = tried ? { ...errors, ...fromServer } : {};
  const set = (change: Partial<CategoryForm>) => {
    setDraft({ ...draft, ...change });
    setFromServer({});
  };

  // A section with sub-categories has to stay one.
  const hasSubs = draft.id !== null && categories.some((category) => category.parent_id === draft.id);
  const places = [null, ...categories.filter((c) => c.parent_id === null && c.id !== draft.id).map((c) => c.id)];
  const nameOf = (id: number) => categories.find((category) => category.id === id)?.name_ar ?? "";

  const focusFirst = (problems: FormErrors) => document.getElementById(problems.ar ? "adm-c-ar" : "adm-c-en")?.focus();

  const submit = () => {
    setTried(true);
    if (errors.ar || errors.en) return focusFirst(errors);
    const input = { name_ar: draft.nameAr.trim(), name_en: draft.nameEn.trim(), parent_id: draft.parent };
    save.mutate(
      { id: draft.id, input },
      {
        onSuccess: (saved) => {
          onClose();
          toast({ text: draft.id ? "اتحفظ القسم" : `اتضاف قسم «${saved.name_ar}»` });
        },
        onError: (error) => {
          const body = error instanceof ApiError && error.status === 400 ? (error.body as { errors?: Record<string, string> }) : null;
          const mapped = body?.errors ? serverErrors(body.errors) : null;
          if (mapped) {
            setFromServer(mapped);
            focusFirst(mapped);
          } else if (body || (error instanceof ApiError && error.status === 404)) {
            toast({ text: "حاجة اتغيرت في الأقسام من مكان تاني. راجعي القائمة وجربي تاني." });
            onClose();
          } else {
            toast({ text: "مقدرناش نحفظ. اتأكدي من الإنترنت وجربي تاني." });
          }
        },
      },
    );
  };

  const title = draft.id ? "تعديل القسم" : initial.parent ? "إضافة قسم فرعي" : "إضافة قسم";
  return (
    <FormDialog title={title} saveLabel={draft.id ? "حفظ" : "إضافة"} busy={save.isPending} onSubmit={submit} onClose={onClose}>
      <Field id="adm-c-ar" label="الاسم بالعربي" required error={shown.ar}>
        {(aria) => (
          <input
            {...aria}
            data-autofocus
            className={form.input}
            value={draft.nameAr}
            maxLength={64}
            placeholder="مثال: شيفون"
            onChange={(event) => set({ nameAr: event.target.value })}
          />
        )}
      </Field>
      <Field id="adm-c-en" label="الاسم بالإنجليزي" required error={shown.en}>
        {(aria) => (
          <input
            {...aria}
            dir="ltr"
            lang="en"
            className={form.input}
            value={draft.nameEn}
            maxLength={64}
            placeholder="e.g. Chiffon"
            onChange={(event) => set({ nameEn: event.target.value })}
          />
        )}
      </Field>

      <fieldset className={styles.places}>
        <legend className={form.label}>مكانه</legend>
        {places.map((id) => {
          const locked = hasSubs && id !== null;
          return (
            <label key={id ?? "top"} className={styles.place} data-on={draft.parent === id || undefined} data-off={locked || undefined}>
              <input
                type="radio"
                name="adm-parent"
                checked={draft.parent === id}
                disabled={locked}
                onChange={() => set({ parent: id })}
              />
              {id === null ? "قسم رئيسي" : `قسم فرعي تحت «${nameOf(id)}»`}
            </label>
          );
        })}
      </fieldset>
      {hasSubs && (
        <p className={styles.lock}>
          <Icon name="info" size={16} />
          القسم ده تحته أقسام فرعية، فلازم يفضل قسم رئيسي.
        </p>
      )}
      <p className={styles.levels}>
        <Icon name="layers" size={16} />
        الأقسام مستويين بس، فالقسم الفرعي مينفعش يكون تحته أقسام تانية.
      </p>
    </FormDialog>
  );
}
