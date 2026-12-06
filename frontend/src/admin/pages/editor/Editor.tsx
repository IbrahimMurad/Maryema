import { useEffect, useRef, useState } from "react";
import { useBlocker, useNavigate } from "react-router";

import { ApiError } from "../../../api/client";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import type { Category } from "../../api/categories";
import { type EditProduct, type SaveErrors, useDeleteProduct, useSaveProduct } from "../../api/editor";
import type { Attribute, Color, Size } from "../../api/options";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import panel from "../../components/panel.module.css";
import { AttributesCard } from "./AttributesCard";
import { BasicsCard } from "./BasicsCard";
import { CategoryPriceCard } from "./CategoryPriceCard";
import { type Draft, type Errors, errorsOf, fromProduct, serverErrors, toInput } from "./draft";
import styles from "./Editor.module.css";
import { EditorHeader } from "./EditorHeader";
import { ImagesCard } from "./ImagesCard";
import { PreviewAside } from "./PreviewAside";
import { SaveBar } from "./SaveBar";
import { StatusCard } from "./StatusCard";
import { StockCard } from "./StockCard";
import type { DraftUpdate } from "./types";

type Props = {
  product: EditProduct | null;
  initial: Draft;
  categories: Category[];
  colors: Color[];
  sizes: Size[];
  attributes: Attribute[];
};

const SAVED: Record<Draft["status"], string> = {
  published: "اتحفظ المنتج وظاهر في المتجر",
  draft: "اتحفظت المسودة",
  archived: "اتحفظ المنتج في الأرشيف",
};

/** One product's form. Keyed by product, so it starts afresh for each. */
export function Editor({ product, initial, categories, colors, sizes, attributes }: Props) {
  const navigate = useNavigate();
  const toast = useToast();
  const save = useSaveProduct();
  const remove = useDeleteProduct();
  const [draft, setDraft] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState<Errors>({});
  const [shakes, setShakes] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const leaving = useRef(false); // set just before navigating away on purpose
  const top = useRef<HTMLElement>(null);
  // The summary sits under the title; on a phone the page starts with the nav.
  const showSummary = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const errors = errorsOf(draft);
  const shown: Errors = tried ? { ...errors, ...fromServer } : { sale: errors.sale };

  const set = (update: DraftUpdate) => {
    setDraft((latest) => ({ ...latest, ...(typeof update === "function" ? update(latest) : update) }));
    setFromServer({});
  };

  // Unsaved changes: ask before leaving within the admin, warn before closing the tab.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const leave = (to: string) => {
    leaving.current = true;
    navigate(to, { replace: true });
  };

  const submit = () => {
    if (save.isPending) return;
    if (Object.keys(errors).length) {
      setTried(true);
      setShakes(shakes + 1);
      showSummary();
      return;
    }
    save.mutate(
      { id: product?.id ?? null, input: toInput(draft) },
      {
        onSuccess: (saved) => {
          const next = fromProduct(saved, categories, sizes);
          setDraft(next);
          setBaseline(next);
          setTried(false);
          if (!product) leave(`/admin/products/${saved.id}`);
          toast({ text: SAVED[saved.status], action: { label: "كل المنتجات", run: () => navigate("/admin/products") } });
        },
        onError: (error) => {
          const body = error instanceof ApiError && error.status === 400 ? (error.body as { errors?: SaveErrors }) : null;
          const mapped = body?.errors ? serverErrors(body.errors, draft) : null;
          if (mapped) {
            setFromServer(mapped);
            setTried(true);
            setShakes(shakes + 1);
            showSummary();
          } else if (body) {
            toast({ text: "حاجة اتغيرت في البيانات من مكان تاني. حدّثي الصفحة وجربي تاني." });
          } else {
            toast({ text: "مقدرناش نحفظ. اتأكدي من الإنترنت وجربي تاني." });
          }
        },
      },
    );
  };

  const name = draft.nameAr.trim();
  const confirmDelete = () =>
    remove.mutate(product!.id, {
      onSuccess: () => {
        leave("/admin/products");
        toast({ text: `اتحذف «${name || "المنتج"}»` });
      },
      onError: () => {
        setDeleting(false);
        toast({ text: "مقدرناش نحذف المنتج. جربي تاني." });
      },
    });

  const props = { draft, set, errors: shown };
  return (
    <section ref={top} aria-labelledby="adm-h-ed" className={panel.page}>
      <EditorHeader
        title={product ? name || "منتج بدون اسم" : "منتج جديد"}
        status={draft.status}
        dirty={dirty}
        errors={shown}
        tried={tried}
        shakes={shakes}
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          <BasicsCard {...props} />
          <CategoryPriceCard {...props} categories={categories} />
          <AttributesCard draft={draft} set={set} attributes={attributes} />
          <StatusCard draft={draft} set={set} />
          <ImagesCard {...props} colors={colors} />
          <StockCard {...props} colors={colors} sizes={sizes} />
          {product && (
            <div className={styles.danger}>
              <div>
                <h2>حذف المنتج</h2>
                <p className={styles.lead}>لإخفاء المنتج مع الاحتفاظ ببياناته، حالة «مؤرشف» أنسب من الحذف.</p>
              </div>
              <Button variant="outline" height={44} className={styles.deleteButton} onClick={() => setDeleting(true)}>
                <Icon name="trash" size={18} />
                حذف المنتج
              </Button>
            </div>
          )}
        </div>
        <PreviewAside draft={draft} colors={colors} attributes={attributes} />
      </div>

      <SaveBar
        dirty={dirty}
        saved={!!product}
        status={draft.status}
        busy={save.isPending}
        onCancel={() => navigate("/admin/products")}
        onSave={submit}
      />

      {blocker.state === "blocked" && (
        <ConfirmDialog
          icon="alert"
          title="الخروج من غير حفظ؟"
          body="التغييرات اللي اتعملت على المنتج هتضيع."
          cancel="رجوع للتعديل"
          confirm={{ label: "خروج من غير حفظ", onClick: () => blocker.proceed() }}
          onClose={() => blocker.reset()}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`حذف «${name || "المنتج"}»؟`}
          body="هيختفي من المتجر ومن لوحة التحكم، ومش هينفع نرجّعه بعد كده."
          confirm={{ label: "حذف المنتج", onClick: confirmDelete, busy: remove.isPending }}
          onClose={() => setDeleting(false)}
        />
      )}
    </section>
  );
}
