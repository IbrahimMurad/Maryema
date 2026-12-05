import { createBrowserRouter } from "react-router";

import { ShopLayout } from "../shop/layout/ShopLayout";
import type { ShopHandle } from "../shop/layout/shell";
import { HomePage } from "../shop/pages/HomePage";
import { NotFoundPage } from "../shop/pages/NotFoundPage";

const handle = (value: ShopHandle) => value;

export const router = createBrowserRouter([
  {
    element: <ShopLayout />,
    children: [
      { index: true, element: <HomePage />, handle: handle({ tab: "home", bottom: "nav" }) },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
