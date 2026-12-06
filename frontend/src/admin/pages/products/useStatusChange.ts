import type { ProductRow } from "../../api/products";
import { useSetStatus } from "../../api/products";
import type { Status } from "../../api/types";
import { useToast } from "../../../components/toast/context";
import { bulkMessage } from "./rows";

/** Status changes from the table, each with a toast that can undo it. */
export function useStatusChange() {
  const setStatus = useSetStatus();
  const toast = useToast();

  const undo = (rows: ProductRow[], done: number[]) => {
    const before = new Map<Status, number[]>();
    for (const row of rows) if (done.includes(row.id)) before.set(row.status, [...(before.get(row.status) ?? []), row.id]);
    for (const [status, ids] of before) setStatus.mutate({ ids, status });
  };

  const change = (rows: ProductRow[], status: Status, message?: string, onDone?: () => void) =>
    setStatus.mutate(
      { ids: rows.map((row) => row.id), status },
      {
        onSuccess: ({ done, skipped }) => {
          if (!done.length) return toast({ text: "المنتجات دي ناقصها بيانات، ولازم تتكمّل قبل النشر" });
          onDone?.();
          toast({
            text: message ?? bulkMessage(status, done.length, skipped.length),
            action: { label: "تراجع", run: () => undo(rows, done) },
          });
        },
        onError: () => toast({ text: "مقدرناش نحفظ التغيير. جربي تاني." }),
      },
    );

  /** The row's archive button: archive it, or bring it back as a draft. */
  const toggleArchive = (row: ProductRow) =>
    row.status === "archived"
      ? change([row], "draft", `رجع «${row.name}» كمسودة`)
      : change([row], "archived", `اتأرشف «${row.name}» واختفى من المتجر`);

  return { change, toggleArchive, busy: setStatus.isPending };
}
