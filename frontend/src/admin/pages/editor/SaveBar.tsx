import type { Status } from "../../api/types";
import { SaveBar as Bar } from "../../components/SaveBar";

const SAVE_LABELS: Record<Status, string> = { published: "حفظ ونشر", draft: "حفظ المسودة", archived: "حفظ" };

type Props = { dirty: boolean; saved: boolean; status: Status; busy: boolean; onCancel: () => void; onSave: () => void };

/** The editor's bar: the save button says what saving will do. */
export function SaveBar({ dirty, saved, status, busy, onCancel, onSave }: Props) {
  const state = dirty
    ? { icon: "alert" as const, text: "فيه تغييرات مش محفوظة", alert: true }
    : saved
      ? { icon: "check" as const, text: "كل التغييرات محفوظة" }
      : { icon: "info" as const, text: "منتج جديد، لسه متحفظش" };
  return (
    <Bar
      state={state}
      cancel={{ label: "إلغاء", onClick: onCancel }}
      save={{ label: SAVE_LABELS[status], onClick: onSave, busy }}
    />
  );
}
