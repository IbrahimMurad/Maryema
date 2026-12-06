// Shapes the Django API returns (each app's api/schemas.py). Names arrive
// already in the shopper's language.

export type Color = { id: number; name: string; hex: string };
export type Size = { id: number; name: string; single: boolean };
export type Image = { url: string; alt: string; color_id: number | null };
export type CategoryRef = { id: number; slug: string; name: string };

export type SizeGuide = "" | "one" | "free" | "length" | "khimar" | "dress";

export type Subcategory = CategoryRef & { count: number };
export type Category = Subcategory & {
  image: string | null;
  size_guide: SizeGuide;
  subcategories: Subcategory[];
};

export type ProductCard = {
  id: number;
  slug: string;
  name: string;
  price: number;
  sale_price: number | null;
  is_new: boolean;
  sold_out: boolean;
  cover: Image | null;
  colors: Color[];
};

export type Variant = { id: number; color_id: number; size_id: number; stock: number };
export type Spec = { name: string; values: string[] };

export type ProductDetail = ProductCard & {
  description: string;
  care: string;
  category: CategoryRef;
  section: CategoryRef;
  size_guide: SizeGuide;
  sizes: Size[];
  variants: Variant[];
  images: Image[];
  specs: Spec[];
};

export type Page<T> = { items: T[]; count: number };

export type Facets = { count: number; colors: Color[]; sizes: Size[] };

export type BagVariant = {
  id: number;
  stock: number;
  product: { id: number; slug: string; name: string; price: number; sale_price: number | null };
  color: Color;
  size: Size;
  image: Image | null;
};

export type Store = {
  name: string;
  whatsapp: string;
  whatsapp_url: string;
  phone: string;
  email: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  address: string;
  map_url: string;
  hours: string;
  delivery: string;
  exchange: string;
};

export type OrderLine = { variant_id: number; qty: number };
/** Checkout's delivery details, as the order message shows them. */
export type Customer = { name: string; phone: string; governorate: string; address: string; note: string };
export type WhatsAppOrder = { reference: string; text: string; url: string; total: number };
/** A line the shop can't fill (409): `stock` is what is left, 0 when gone. */
export type Shortage = { variant_id: number; stock: number };

export type Sort = "new" | "price_low" | "price_high";

/** Query of the product list and its facets; lists repeat (?colors=1&colors=2). */
export type ProductQuery = {
  category?: string;
  q?: string;
  new?: boolean;
  sale?: boolean;
  ids?: number[];
  colors?: number[];
  sizes?: number[];
  in_stock?: boolean;
  sort?: Sort;
  page?: number;
  page_size?: number;
};
