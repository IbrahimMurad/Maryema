import type { Image, ProductDetail, Variant } from "../../../api/types";

/* Pure helpers behind the product page's pickers: stock lives on variants,
 * one per colour in a size. */

export function variantOf(product: ProductDetail, colorId: number | null, sizeId: number | null): Variant | undefined {
  return product.variants.find((variant) => variant.color_id === colorId && variant.size_id === sizeId);
}

/** Pieces left of a colour in a size; 0 when the shop doesn't make it. */
export function stockOf(product: ProductDetail, colorId: number | null, sizeId: number | null): number {
  return variantOf(product, colorId, sizeId)?.stock ?? 0;
}

/** Nothing left in this colour, in any size. */
export function colorSoldOut(product: ProductDetail, colorId: number | null): boolean {
  return product.sizes.every((size) => stockOf(product, colorId, size.id) === 0);
}

/** Start on the first colour that is in stock, else the first colour. */
export function firstColor(product: ProductDetail): number | null {
  const colors = product.colors;
  return (colors.find((color) => !colorSoldOut(product, color.id)) ?? colors[0])?.id ?? null;
}

/** A piece made in one size starts with it picked. */
export function onlySize(product: ProductDetail): number | null {
  return product.sizes.length === 1 ? (product.sizes[0]?.id ?? null) : null;
}

/** The picked colour's photos and any untagged ones; every photo if none match. */
export function photosOf(product: ProductDetail, colorId: number | null): Image[] {
  const photos = product.images.filter((image) => image.color_id === colorId || image.color_id === null);
  return photos.length ? photos : product.images;
}
