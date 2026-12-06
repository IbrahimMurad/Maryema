import { type ComponentType } from "react";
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

type AdminModule = typeof import("../admin");

/** An admin route's page, from the admin chunk. */
const admin = (name: keyof AdminModule) => ({
  lazy: async () => ({ Component: (await import("../admin"))[name] as ComponentType }),
});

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
  {
    path: "admin",
    ...admin("AdminRoot"),
    hydrateFallbackElement: <div style={{ minHeight: "100dvh" }} />, // while the admin chunk loads
    children: [
      { path: "login", ...admin("LoginPage") },
      {
        ...admin("AdminLayout"),
        children: [
          { index: true, ...admin("DashboardPage") },
          { path: "products", ...admin("ProductsPage") },
          { path: "products/new", ...admin("EditorPage") },
          { path: "products/:id", ...admin("EditorPage") },
          { path: "categories", ...admin("CategoriesPage") },
          { path: "options", ...admin("OptionsPage") },
          { path: "attributes", ...admin("AttributesPage") },
          { path: "settings", ...admin("SettingsPage") },
          { path: "*", ...admin("AdminNotFound") },
        ],
      },
    ],
  },
]);
