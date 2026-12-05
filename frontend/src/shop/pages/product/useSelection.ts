import { useState } from "react";

import type { ProductDetail, Variant } from "../../../api/types";
import { colorSoldOut, firstColor, onlySize, stockOf, variantOf } from "./selection";

/** What the shopper picked on the product page, kept within stock. */
export function useSelection(product: ProductDetail) {
  const [colorId, setColorId] = useState(() => firstColor(product));
  const [sizeId, setSizeId] = useState(() => onlySize(product));
  const [qty, setQtyState] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [shakes, setShakes] = useState(0);

  const stock = stockOf(product, colorId, sizeId);

  const pickColor = (id: number) => {
    setColorId(id);
    const left = stockOf(product, id, sizeId);
    if (!left && product.sizes.length > 1) setSizeId(null);
    setQtyState((n) => Math.max(1, Math.min(n, left)));
  };

  const pickSize = (id: number) => {
    setSizeId(id);
    setSizeError(false);
    setQtyState((n) => Math.max(1, Math.min(n, stockOf(product, colorId, id))));
  };

  const setQty = (n: number) => setQtyState(Math.max(1, Math.min(n, stock || 1)));

  /** The variant to order, or null after asking for a size (with a shake). */
  const require = (): Variant | null => {
    if (sizeId === null) {
      setSizeError(true);
      setShakes((n) => n + 1);
      return null;
    }
    return variantOf(product, colorId, sizeId) ?? null;
  };

  return {
    colorId,
    sizeId,
    qty,
    stock,
    soldOut: colorSoldOut(product, colorId),
    sizeError: sizeError && sizeId === null,
    shakes,
    pickColor,
    pickSize,
    setQty,
    require,
  };
}

export type Selection = ReturnType<typeof useSelection>;
