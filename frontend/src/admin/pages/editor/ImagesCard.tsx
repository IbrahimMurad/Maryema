import { useRef } from "react";

import { ApiError } from "../../../api/client";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { useUploadImage } from "../../api/editor";
import type { Color } from "../../api/options";
import form from "../../components/form.module.css";
import panel from "../../components/panel.module.css";
import { type DraftImage, MAX_IMAGES } from "./draft";
import styles from "./Editor.module.css";
import type { CardProps } from "./types";

const TYPES = ["image/jpeg", "image/png"];
const MAX_BYTES = 5 * 1024 * 1024;
const REJECTED: Record<string, string> = {
  too_big: "الصورة أكبر من 5 ميجا. صغّريها وجربي تاني.",
  not_image: "الملف ده مش صورة JPG أو PNG.",
};

/** Photos in order: the first is the cover. Each may belong to one colour,
 * so the product page shows it when that colour is picked. */
export function ImagesCard({ draft, set, errors, colors }: CardProps & { colors: Color[] }) {
  const upload = useUploadImage();
  const toast = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const chosen = colors.filter((color) => draft.colors.includes(color.id));

  const add = (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast({ text: REJECTED.not_image! });
    if (file.size > MAX_BYTES) return toast({ text: REJECTED.too_big! });
    upload.mutate(file, {
      onSuccess: ({ id, url }) => {
        set((latest) => ({ images: [...latest.images, { id, url, colorId: null, alt: "" }] }));
        toast({ text: "اترفعت الصورة. وصفها بيساعد قارئ الشاشة" });
      },
      onError: (error) => {
        const code = error instanceof ApiError ? (error.body as { code?: string } | null)?.code : undefined;
        toast({ text: (code && REJECTED[code]) ?? "مقدرناش نرفع الصورة. جربي تاني." });
      },
    });
  };

  const change = (index: number, patch: Partial<DraftImage>) =>
    set((latest) => ({ images: latest.images.map((image, i) => (i === index ? { ...image, ...patch } : image)) }));

  const remove = (index: number) => {
    const removed = draft.images[index]!;
    set((latest) => ({ images: latest.images.filter((_, i) => i !== index) }));
    toast({
      text: "اتحذفت الصورة",
      action: {
        label: "تراجع",
        run: () => set((latest) => ({ images: latest.images.toSpliced(index, 0, removed) })),
      },
    });
  };

  const makeMain = (index: number) => {
    set((latest) => ({ images: [latest.images[index]!, ...latest.images.filter((_, i) => i !== index)] }));
    toast({ text: "بقت الصورة الرئيسية للمنتج" });
  };

  return (
    <div className={panel.panel}>
      <div className={styles.baseline}>
        <h2 id="adm-imgs" tabIndex={-1} className={panel.title}>
          الصور{" "}
          <span aria-hidden="true" className={form.req}>
            *
          </span>
        </h2>
        <span className={styles.count}>{`${draft.images.length} من ${MAX_IMAGES}`}</span>
      </div>
      <p className={styles.lead}>أول صورة هي اللي بتظهر في كارت المنتج، والباقي بنفس الترتيب في صفحة المنتج.</p>
      {errors.imgs && (
        <span id="adm-imgs-e" className={form.error}>
          {errors.imgs}
        </span>
      )}

      <div className={styles.photos}>
        {draft.images.map((image, i) => {
          const color = chosen.find((item) => item.id === image.colorId);
          return (
            <div key={image.id} className={styles.photo} data-main={i === 0 || undefined}>
              <div className={styles.picture}>
                <img src={image.url} alt={image.alt} />
                {i === 0 && <span className={styles.mainTag}>الرئيسية</span>}
                <div className={styles.photoActions}>
                  {i > 0 && (
                    <button
                      type="button"
                      className="mry-press"
                      onClick={() => makeMain(i)}
                      aria-label={`تعيين الصورة ${i + 1} كرئيسية`}
                      title="تعيين كرئيسية"
                    >
                      <Icon name="sparkle" size={18} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="mry-press"
                    data-danger
                    onClick={() => remove(i)}
                    aria-label={`حذف الصورة ${i + 1}`}
                    title="حذف"
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              </div>
              <label className={styles.photoColor}>
                <span className={styles.swatch} style={{ background: color?.hex ?? "var(--white)" }} />
                <span className="sr-only">{`لون الصورة ${i + 1}`}</span>
                <select
                  value={color?.id ?? ""}
                  onChange={(event) => change(i, { colorId: event.target.value ? Number(event.target.value) : null })}
                >
                  <option value="">كل الألوان</option>
                  {chosen.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name_ar}
                    </option>
                  ))}
                </select>
              </label>
              <input
                className={`${form.input} ${styles.alt}`}
                value={image.alt}
                onChange={(event) => change(i, { alt: event.target.value })}
                aria-label={`وصف الصورة ${i + 1}`}
                placeholder="وصف الصورة لقارئ الشاشة"
                maxLength={160}
              />
            </div>
          );
        })}

        {upload.isPending && (
          <div role="status" className={styles.uploading}>
            <div className="mry-skel" style={{ height: 160, borderRadius: 12 }} />
            <span>
              بيترفع
              <span className={styles.dots}>
                <i />
                <i />
                <i />
              </span>
            </span>
            <div className="mry-skel" style={{ height: 40, borderRadius: 12 }} />
          </div>
        )}

        {draft.images.length < MAX_IMAGES && !upload.isPending && (
          <button type="button" className={`mry-press ${styles.add}`} onClick={() => picker.current?.click()}>
            <span>
              <Icon name="upload" size={22} />
            </span>
            <span>إضافة صورة</span>
            <span>JPG أو PNG، لحد 5 ميجا</span>
          </button>
        )}
        <input
          ref={picker}
          type="file"
          accept={TYPES.join(",")}
          hidden
          onChange={(event) => {
            add(event.target.files?.[0]);
            event.target.value = ""; // the same file can be picked again
          }}
        />
      </div>
    </div>
  );
}
