import { useState } from "react";

import { ApiError } from "../../../api/client";
import { useToast } from "../../../components/toast/context";
import { type Color, type InUse, useDeleteColor } from "../../api/options";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { products } from "../../lib/arabic";

type Props = { color: Color; onClose: () => void };

/** Deletes a colour no product is stocked in; otherwise says why it can't. */
export function DeleteColorDialog({ color, onClose }: Props) {
  const toast = useToast();
  const remove = useDeleteColor();
  const [server, setServer] = useState<number | null>(null); // stocked meanwhile
  const used = server ?? color.product_count;
  const name = color.name_ar;

  if (used)
    return (
      <ConfirmDialog
        key="in-use"
        tone="info"
        title={`لون «${name}» مستخدم في ${products(used)}`}
        body="لازم يتشال من المنتجات دي الأول عشان المخزون بتاعها مايتلخبطش."
        cancel="تمام"
        onClose={onClose}
      />
    );

  const confirm = () =>
    remove.mutate(color.id, {
      onSuccess: () => {
        onClose();
        toast({ text: `اتحذف لون «${name}»` });
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) return setServer((error.body as InUse).products);
        if (error instanceof ApiError && error.status === 404) {
          onClose();
          return toast({ text: `لون «${name}» اتحذف قبل كده` });
        }
        toast({ text: "مقدرناش نحذف اللون. اتأكدي من الإنترنت وجربي تاني." });
      },
    });

  return (
    <ConfirmDialog
      title={`حذف لون «${name}»؟`}
      body="هيختفي من قائمة الألوان ومن فلاتر المتجر."
      confirm={{ label: "حذف اللون", onClick: confirm, busy: remove.isPending }}
      onClose={onClose}
    />
  );
}
