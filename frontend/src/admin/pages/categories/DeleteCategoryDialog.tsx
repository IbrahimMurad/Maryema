import { useState } from "react";

import { ApiError } from "../../../api/client";
import { useToast } from "../../../components/toast/context";
import { type Category, type CategoryInUse, useDeleteCategory } from "../../api/categories";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { inUseBody } from "./tree";

type Props = { category: Category; categories: Category[]; onClose: () => void };

/** Deletes an empty category; one with products or sub-categories says what to move first. */
export function DeleteCategoryDialog({ category, categories, onClose }: Props) {
  const toast = useToast();
  const remove = useDeleteCategory();
  const subs = categories.filter((other) => other.parent_id === category.id);
  // The server has the last word: something may have been filed under it meanwhile.
  const [server, setServer] = useState<CategoryInUse | null>(null);
  const inUse = server ?? {
    subcategories: subs.length,
    products: subs.reduce((sum, sub) => sum + sub.product_count, category.product_count),
  };
  const name = category.name_ar;

  if (inUse.products || inUse.subcategories)
    return (
      <ConfirmDialog
        key="in-use"
        tone="info"
        title={`مينفعش نحذف «${name}» دلوقتي`}
        body={inUseBody(inUse.subcategories, inUse.products)}
        cancel="تمام"
        onClose={onClose}
      />
    );

  const confirm = () =>
    remove.mutate(category.id, {
      onSuccess: () => {
        onClose();
        toast({ text: `اتحذف قسم «${name}»` });
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) return setServer(error.body as CategoryInUse);
        if (error instanceof ApiError && error.status === 404) {
          onClose();
          return toast({ text: `قسم «${name}» اتحذف قبل كده` });
        }
        toast({ text: "مقدرناش نحذف القسم. اتأكدي من الإنترنت وجربي تاني." });
      },
    });

  return (
    <ConfirmDialog
      title={`حذف قسم «${name}»؟`}
      body="القسم فاضي، ومش هيظهر في قائمة المتجر بعد كده."
      confirm={{ label: "حذف القسم", onClick: confirm, busy: remove.isPending }}
      onClose={onClose}
    />
  );
}
