import { createBrowserRouter } from "react-router";

import { ShopLayout } from "../shop/layout/ShopLayout";
import type { ShopHandle } from "../shop/layout/shell";
import { BagPage } from "../shop/pages/bag/BagPage";
import { CategoriesPage } from "../shop/pages/CategoriesPage";
import { CheckoutPage } from "../shop/pages/checkout/CheckoutPage";
import { HomePage } from "../shop/pages/HomePage";
import { ListPage } from "../shop/pages/list/ListPage";
import { NotFoundPage } from "../shop/pages/NotFoundPage";
import { ProductPage } from "../shop/pages/product/ProductPage";
import { SavedPage } from "../shop/pages/SavedPage";
import { SearchPage } from "../shop/pages/search/SearchPage";
import { SentPage } from "../shop/pages/SentPage";

const handle = (value: ShopHandle) => value;

export const router = createBrowserRouter([
  {
    element: <ShopLayout />,
    children: [
      { index: true, element: <HomePage />, handle: handle({ tab: "home", bottom: "nav" }) },
      { path: "categories", element: <CategoriesPage />, handle: handle({ tab: "cats", bottom: "nav" }) },
      { path: "c/:slug", element: <ListPage mode="category" />, handle: handle({ tab: "cats", bottom: "nav" }) },
      { path: "new", element: <ListPage mode="new" />, handle: handle({ tab: "cats", bottom: "nav" }) },
      { path: "sale", element: <ListPage mode="sale" />, handle: handle({ tab: "cats", bottom: "nav" }) },
      { path: "saved", element: <SavedPage />, handle: handle({ tab: "saved", bottom: "nav" }) },
      { path: "bag", element: <BagPage />, handle: handle({ tab: "bag", bottom: "nav" }) },
      { path: "checkout", element: <CheckoutPage />, handle: handle({ bottom: "cta" }) },
      { path: "p/:slug", element: <ProductPage />, handle: handle({ bottom: "cta" }) },
      { path: "search", element: <SearchPage /> },
      { path: "sent", element: <SentPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
