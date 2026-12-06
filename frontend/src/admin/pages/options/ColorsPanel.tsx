import { useState } from "react";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import type { Color } from "../../api/options";
import { IconButton } from "../../components/IconButton";
import panel from "../../components/panel.module.css";
import { products } from "../../lib/arabic";
import { ColorDialog } from "./ColorDialog";
import { DeleteColorDialog } from "./DeleteColorDialog";
import styles from "./Options.module.css";
import type { ColorForm } from "./rules";

type Open = { kind: "form"; form: ColorForm } | { kind: "delete"; color: Color } | null;

const NEW_COLOR: ColorForm = { id: null, nameAr: "", nameEn: "", hex: "#D08478" };

export function ColorsPanel({ colors }: { colors: Color[] }) {
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  return (
    <div className={`${panel.panel} ${styles.colors}`}>
      <div className={styles.panelHead}>
        <h2 className={panel.title}>
          الألوان <span className={styles.total}>({colors.length})</span>
        </h2>
        <Button variant="outline" height={40} onClick={() => setOpen({ kind: "form", form: NEW_COLOR })}>
          <Icon name="plus" size={16} />
          إضافة لون
        </Button>
      </div>
      <ul role="list" className={styles.colorGrid}>
        {colors.map((color) => (
          <li key={color.id} className={styles.color}>
            <span className={styles.swatch} style={{ background: color.hex }} />
            <span className={styles.colorText}>
              <span>{color.name_ar}</span>
              <span lang="en">{color.name_en}</span>
              <span dir="ltr">{color.hex.toUpperCase()}</span>
              <span>{color.product_count ? `في ${products(color.product_count)}` : "مش مستخدم لسه"}</span>
            </span>
            <IconButton
              icon="edit"
              size={18}
              label={`تعديل لون ${color.name_ar}`}
              title="تعديل"
              onClick={() =>
                setOpen({ kind: "form", form: { id: color.id, nameAr: color.name_ar, nameEn: color.name_en, hex: color.hex } })
              }
            />
            <IconButton
              icon="trash"
              size={18}
              danger
              label={`حذف لون ${color.name_ar}`}
              title="حذف"
              onClick={() => setOpen({ kind: "delete", color })}
            />
          </li>
        ))}
      </ul>
      {open?.kind === "form" && <ColorDialog initial={open.form} colors={colors} onClose={close} />}
      {open?.kind === "delete" && <DeleteColorDialog color={open.color} onClose={close} />}
    </div>
  );
}
