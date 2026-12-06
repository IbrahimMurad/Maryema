import { useEffect, useRef, useState } from "react";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { Message } from "../../../components/Message";
import { useToast } from "../../../components/toast/context";
import { useDeleteAttribute, useDeleteValue, useReorderAttributes } from "../../api/attributes";
import { type Attribute, type AttributeValue, useAttributes } from "../../api/options";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import panel from "../../components/panel.module.css";
import { products } from "../../lib/arabic";
import { AttributeCard } from "./AttributeCard";
import { AttributeDialog } from "./AttributeDialog";
import styles from "./Attributes.module.css";
import { type AttributeForm, deleteBody, EXAMPLES } from "./rules";

type Open =
  | { kind: "form"; form: AttributeForm }
  | { kind: "delete"; attribute: Attribute }
  | { kind: "deleteValue"; attribute: Attribute; value: AttributeValue }
  | null;

const FAILED = "مقدرناش نحفظ التغيير. اتأكدي من الإنترنت وجربي تاني.";

/** /admin/attributes: what the "details" table on product pages lists, in order. */
export function AttributesPage() {
  const toast = useToast();
  const query = useAttributes();
  const reorder = useReorderAttributes();
  const removeAttribute = useDeleteAttribute();
  const removeValue = useDeleteValue();
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);

  // A new attribute's value field takes focus once its card shows and the dialog has let go.
  const focusNext = useRef<number | null>(null);
  useEffect(() => {
    const field = focusNext.current && document.getElementById(`adm-v-ar-${focusNext.current}`);
    if (field && !open) {
      field.focus();
      focusNext.current = null;
    }
  });

  const attributes = query.data ?? [];

  const move = (index: number, step: -1 | 1) => {
    const [current, neighbour] = [attributes[index], attributes[index + step]];
    if (!current || !neighbour) return;
    const swap = (id: number) => (id === current.id ? neighbour.id : id === neighbour.id ? current.id : id);
    reorder.mutate(
      attributes.map((one) => swap(one.id)),
      { onError: () => toast({ text: FAILED }) },
    );
  };

  const dropValue = (attribute: Attribute, value: AttributeValue) =>
    removeValue.mutate(
      { attributeId: attribute.id, valueId: value.id },
      {
        onSuccess: () => {
          close();
          toast({ text: `اتحذف «${value.value_ar}»` });
        },
        onError: () => toast({ text: FAILED }),
      },
    );

  const dropAttribute = (attribute: Attribute) =>
    removeAttribute.mutate(attribute.id, {
      onSuccess: () => {
        close();
        toast({ text: `اتحذفت خاصية «${attribute.name_ar}»` });
      },
      onError: () => toast({ text: FAILED }),
    });

  let body;
  if (query.isError && !query.data)
    body = (
      <Message
        title="مقدرناش نجيب الخصائص"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{ label: "جربي تاني", onClick: () => void query.refetch() }}
      />
    );
  else if (!query.data)
    body = (
      <div role="status" aria-label="بيتحمل" className={styles.grid}>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="mry-skel" style={{ height: 260, borderRadius: 20 }} />
        ))}
      </div>
    );
  else if (attributes.length === 0)
    body = (
      <div className={`${panel.panel} ${styles.empty}`}>
        <span>
          <Icon name="tag" size={26} />
        </span>
        <strong>مفيش خصائص لسه</strong>
        <p>أول خاصية ممكن تكون «الخامة» باختيارات زي قطن وشيفون وكريب.</p>
      </div>
    );
  else
    body = (
      <div className={styles.grid}>
        {attributes.map((attribute, index) => (
          <AttributeCard
            key={attribute.id}
            attribute={attribute}
            example={EXAMPLES[index % EXAMPLES.length] ?? ""}
            first={index === 0}
            last={index === attributes.length - 1}
            onMove={(step) => move(index, step)}
            onEdit={() => setOpen({ kind: "form", form: { id: attribute.id, nameAr: attribute.name_ar, nameEn: attribute.name_en } })}
            onDelete={() => setOpen({ kind: "delete", attribute })}
            onRemoveValue={(value) =>
              value.product_count ? setOpen({ kind: "deleteValue", attribute, value }) : dropValue(attribute, value)
            }
          />
        ))}
      </div>
    );

  return (
    <section aria-labelledby="adm-h-attr" className={`${panel.page} ${styles.page}`}>
      <div className={panel.head}>
        <div className={styles.intro}>
          <h1 id="adm-h-attr">الخصائص</h1>
          <p>مواصفات بتوصف المنتج زي الخامة والموسم. كل خاصية ليها اختيارات ثابتة، فصفحة المنتج والفلاتر بيفضلوا مرتبين.</p>
        </div>
        <Button height={44} onClick={() => setOpen({ kind: "form", form: { id: null, nameAr: "", nameEn: "" } })}>
          <Icon name="plus" size={20} />
          إضافة خاصية
        </Button>
      </div>

      {body}

      <p className={styles.note}>
        <Icon name="info" size={18} />
        الخصائص بتظهر في «التفاصيل» بصفحة المنتج بنفس الترتيب ده. الرقم جنب كل اختيار هو عدد المنتجات اللي عليها.
      </p>

      {open?.kind === "form" && (
        <AttributeDialog
          initial={open.form}
          attributes={attributes}
          onClose={close}
          onAdded={(attribute) => (focusNext.current = attribute.id)}
        />
      )}
      {open?.kind === "delete" && (
        <ConfirmDialog
          title={`حذف خاصية «${open.attribute.name_ar}»؟`}
          body={deleteBody(open.attribute)}
          confirm={{ label: "حذف الخاصية", onClick: () => dropAttribute(open.attribute), busy: removeAttribute.isPending }}
          onClose={close}
        />
      )}
      {open?.kind === "deleteValue" && (
        <ConfirmDialog
          title={`حذف «${open.value.value_ar}» من ${open.attribute.name_ar}؟`}
          body={`الاختيار ده على ${products(open.value.product_count)}، وهيتشال منهم كلهم.`}
          confirm={{ label: "حذف الاختيار", onClick: () => dropValue(open.attribute, open.value), busy: removeValue.isPending }}
          onClose={close}
        />
      )}
    </section>
  );
}
