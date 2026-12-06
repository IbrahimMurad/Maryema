import { type FormEvent, useState } from "react";

import { ApiError } from "../../../api/client";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { type InUse, type Size, type SizeGroup, useAddSize, useDeleteSize } from "../../api/options";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { products } from "../../lib/arabic";
import styles from "./Options.module.css";
import { SIZE_GROUPS, sizeError, sizeLabel, sizeServerError } from "./rules";

const ADD_ORDER: SizeGroup[] = ["letters", "length", "one", "free"]; // most added first

/** Sizes by group; an unused one goes with its ×, and new ones go last in their group. */
export function SizesPanel({ sizes }: { sizes: Size[] }) {
  const toast = useToast();
  const add = useAddSize();
  const remove = useDeleteSize();
  const [label, setLabel] = useState("");
  const [group, setGroup] = useState<SizeGroup>("letters");
  const [error, setError] = useState("");

  const inUse = (size: Size, count: number) =>
    toast({ text: `مقاس ${size.name_ar} مستخدم في ${products(count)}، لازم يتشال منهم الأول` });

  const drop = (size: Size) => {
    if (size.product_count) return inUse(size, size.product_count);
    remove.mutate(size.id, {
      onSuccess: () => toast({ text: `اتحذف مقاس ${size.name_ar}` }),
      onError: (failure) => {
        if (failure instanceof ApiError && failure.status === 409) inUse(size, (failure.body as InUse).products);
        else if (!(failure instanceof ApiError && failure.status === 404))
          toast({ text: "مقدرناش نحذف المقاس. اتأكدي من الإنترنت وجربي تاني." });
      },
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (add.isPending) return;
    const name = sizeLabel(label);
    const problem = sizeError(name, sizes);
    const field = document.getElementById("adm-size");
    if (problem) {
      setError(problem);
      return field?.focus();
    }
    add.mutate(
      { name, group },
      {
        onSuccess: (size) => {
          setLabel("");
          toast({ text: `اتضاف مقاس ${size.name_ar}` });
        },
        onError: (failure) => {
          const body = failure instanceof ApiError && failure.status === 400 ? (failure.body as { errors?: Record<string, string> }) : null;
          const message = body?.errors ? sizeServerError(body.errors) : null;
          if (message) {
            setError(message);
            field?.focus();
          } else toast({ text: "مقدرناش نضيف المقاس. اتأكدي من الإنترنت وجربي تاني." });
        },
      },
    );
  };

  return (
    <div className={`${panel.panel} ${styles.sizes}`}>
      <h2 className={panel.title}>المقاسات</h2>
      {SIZE_GROUPS.map(({ group: key, label: title }) => {
        const items = sizes.filter((size) => size.group === key);
        return (
          <div key={key} className={styles.group}>
            <span className={form.label}>{title}</span>
            <div className={styles.sizeChips}>
              {items.map((size) => (
                <span key={size.id} className={styles.sizeChip}>
                  {size.name_ar}
                  <button type="button" className="mry-press" onClick={() => drop(size)} aria-label={`حذف مقاس ${size.name_ar}`}>
                    <Icon name="close" size={16} />
                  </button>
                </span>
              ))}
              {items.length === 0 && <span className={styles.none}>مفيش مقاسات هنا.</span>}
            </div>
          </div>
        );
      })}

      <form noValidate onSubmit={submit} className={styles.addSize}>
        <label htmlFor="adm-size" className={form.label}>
          إضافة مقاس
        </label>
        <div className={styles.addRow}>
          <input
            id="adm-size"
            dir="ltr"
            className={`${form.input} ${styles.sizeInput}`}
            value={label}
            onChange={(event) => {
              setLabel(event.target.value);
              setError("");
            }}
            placeholder="XXL أو 60"
            aria-invalid={!!error}
            aria-describedby={error ? "adm-size-e" : undefined}
          />
          <select
            className={`${form.input} ${styles.groupSelect}`}
            value={group}
            onChange={(event) => setGroup(event.target.value as SizeGroup)}
            aria-label="نوع المقاس"
          >
            {ADD_ORDER.map((key) => (
              <option key={key} value={key}>
                {SIZE_GROUPS.find((each) => each.group === key)?.option}
              </option>
            ))}
          </select>
          <Button type="submit" height={44} className={styles.addButton} aria-busy={add.isPending}>
            إضافة
          </Button>
        </div>
        {error && (
          <span id="adm-size-e" className={form.error}>
            {error}
          </span>
        )}
      </form>
    </div>
  );
}
