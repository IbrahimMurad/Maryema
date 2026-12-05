import { persisted, useStore } from "../../lib/persisted";

/** One bag line: a colour in a size, by its variant id. */
export type BagLine = { variantId: number; qty: number };

const isBag = (value: unknown): value is BagLine[] =>
  Array.isArray(value) &&
  value.every(
    (line) =>
      typeof line === "object" &&
      line !== null &&
      Number.isInteger((line as BagLine).variantId) &&
      Number.isInteger((line as BagLine).qty) &&
      (line as BagLine).qty > 0,
  );

export const bagStore = persisted<BagLine[]>("mry-bag", [], isBag);

export const bag = {
  /** Add pieces, never past what is in stock. */
  add(variantId: number, qty: number, stock: number) {
    bagStore.set((lines) => {
      const existing = lines.find((line) => line.variantId === variantId);
      if (!existing) return [...lines, { variantId, qty: Math.min(qty, stock) }];
      return lines.map((line) =>
        line.variantId === variantId ? { ...line, qty: Math.min(line.qty + qty, stock) } : line,
      );
    });
  },
  setQty(variantId: number, qty: number) {
    bagStore.set((lines) => lines.map((line) => (line.variantId === variantId ? { ...line, qty } : line)));
  },
  /** Remove a line; returns what undo needs to put it back in place. */
  remove(variantId: number): { line: BagLine; index: number } | null {
    const lines = bagStore.get();
    const index = lines.findIndex((line) => line.variantId === variantId);
    const line = lines[index];
    if (!line) return null;
    bagStore.set(lines.filter((_, i) => i !== index));
    return { line, index };
  },
  restore({ line, index }: { line: BagLine; index: number }) {
    bagStore.set((lines) => [...lines.slice(0, index), line, ...lines.slice(index)]);
  },
  /** Drop lines the shop no longer sells. */
  keepOnly(variantIds: Set<number>) {
    bagStore.set((lines) => lines.filter((line) => variantIds.has(line.variantId)));
  },
  clear() {
    bagStore.set([]);
  },
};

export function useBag(): BagLine[] {
  return useStore(bagStore);
}

export function useBagCount(): number {
  return useBag().reduce((sum, line) => sum + line.qty, 0);
}
