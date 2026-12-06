import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { Message } from "../../../components/Message";
import { type Category, useCategories } from "../../api/categories";
import panel from "../../components/panel.module.css";
import styles from "./Categories.module.css";
import { CategoryDialog } from "./CategoryDialog";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";
import { SectionCard } from "./SectionCard";
import { type CategoryForm, sectionsOf } from "./tree";

type Open = { kind: "form"; form: CategoryForm } | { kind: "delete"; category: Category } | null;

const blank = (parent: number | null): CategoryForm => ({ id: null, nameAr: "", nameEn: "", parent });

/** /admin/categories: two levels, added and renamed in a dialog. */
export function CategoriesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const query = useCategories();
  // The dashboard's "إضافة قسم" shortcut lands here with the dialog open.
  const [open, setOpen] = useState<Open>(() =>
    (location.state as { add?: boolean } | null)?.add ? { kind: "form", form: blank(null) } : null,
  );
  // Drop that wish from history, so a reload doesn't open it again.
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  const categories = query.data ?? [];
  const edit = (category: Category) =>
    setOpen({
      kind: "form",
      form: { id: category.id, nameAr: category.name_ar, nameEn: category.name_en, parent: category.parent_id },
    });

  let body;
  if (query.isError && !query.data)
    body = (
      <Message
        title="مقدرناش نجيب الأقسام"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{ label: "جربي تاني", onClick: () => void query.refetch() }}
      />
    );
  else if (!query.data)
    body = (
      <div role="status" aria-label="بيتحمل" className={styles.list}>
        {[0, 1, 2].map((index) => (
          <div key={index} className="mry-skel" style={{ height: 140, borderRadius: 20 }} />
        ))}
      </div>
    );
  else
    body = (
      <div className={styles.list}>
        {sectionsOf(categories).map((section) => (
          <SectionCard
            key={section.category.id}
            section={section}
            onAddSub={() => setOpen({ kind: "form", form: blank(section.category.id) })}
            onEdit={edit}
            onDelete={(category) => setOpen({ kind: "delete", category })}
          />
        ))}
      </div>
    );

  const close = () => setOpen(null);
  return (
    <section aria-labelledby="adm-h-cats" className={`${panel.page} ${styles.page}`}>
      <div className={panel.head}>
        <div>
          <h1 id="adm-h-cats">الأقسام</h1>
          <p>مستويين بس: قسم رئيسي وتحته أقسام فرعية، زي «طرح ← شيفون».</p>
        </div>
        <Button height={44} onClick={() => setOpen({ kind: "form", form: blank(null) })}>
          <Icon name="plus" size={20} />
          إضافة قسم
        </Button>
      </div>

      {body}

      <p className={styles.note}>
        <Icon name="info" size={18} />
        الترتيب هنا هو نفس ترتيب الأقسام في قائمة المتجر. القسم اللي فيه منتجات أو أقسام فرعية مينفعش يتحذف.
      </p>

      {open?.kind === "form" && query.data && <CategoryDialog initial={open.form} categories={categories} onClose={close} />}
      {open?.kind === "delete" && <DeleteCategoryDialog category={open.category} categories={categories} onClose={close} />}
    </section>
  );
}
