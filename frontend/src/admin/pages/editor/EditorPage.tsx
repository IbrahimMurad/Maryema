import { useNavigate, useParams } from "react-router";

import { ApiError } from "../../../api/client";
import { Message } from "../../../components/Message";
import { useCategories } from "../../api/categories";
import { useProduct } from "../../api/editor";
import { useAttributes, useColors, useSizes } from "../../api/options";
import panel from "../../components/panel.module.css";
import { EMPTY_DRAFT, fromProduct } from "./draft";
import { Editor } from "./Editor";

/** /admin/products/new and /admin/products/:id: loads what the form needs. */
export function EditorPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const productId = id === undefined ? null : Number(id);
  const valid = productId === null || (Number.isInteger(productId) && productId > 0);
  const product = useProduct(valid ? productId : null);
  const queries = [useCategories(), useColors(), useSizes(), useAttributes()] as const;
  const [categories, colors, sizes, attributes] = queries;

  const missing = !valid || (product.error instanceof ApiError && product.error.status === 404);
  if (missing)
    return (
      <Message
        title="المنتج ده مش موجود"
        sub="يمكن اتحذف. ارجعي لقائمة المنتجات."
        action={{ label: "كل المنتجات", onClick: () => navigate("/admin/products") }}
      />
    );

  const failed = product.isError || queries.some((query) => query.isError);
  if (failed)
    return (
      <Message
        title="مقدرناش نفتح المنتج"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{
          label: "جربي تاني",
          onClick: () => [product, ...queries].forEach((query) => query.isError && void query.refetch()),
        }}
      />
    );

  if ((productId !== null && !product.data) || !categories.data || !colors.data || !sizes.data || !attributes.data)
    return (
      <div role="status" aria-label="بيتحمل" className={panel.page}>
        <div className="mry-skel" style={{ height: 60, width: 280, borderRadius: 14 }} />
        <div className="mry-skel" style={{ height: 260, borderRadius: 20 }} />
        <div className="mry-skel" style={{ height: 220, borderRadius: 20 }} />
      </div>
    );

  return (
    <Editor
      key={productId ?? "new"}
      product={product.data ?? null}
      initial={product.data ? fromProduct(product.data, categories.data, sizes.data) : EMPTY_DRAFT}
      categories={categories.data}
      colors={colors.data}
      sizes={sizes.data}
      attributes={attributes.data}
    />
  );
}
