import { persisted, useStore } from "../../lib/persisted";

const isIds = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((id) => Number.isInteger(id));

/** Saved pieces, newest first, by product id. */
export const savedStore = persisted<number[]>("mry-saved", [], isIds);

/** Returns true when the piece is now saved. */
export function toggleSaved(productId: number): boolean {
  const saved = !savedStore.get().includes(productId);
  savedStore.set((ids) => (saved ? [productId, ...ids] : ids.filter((id) => id !== productId)));
  return saved;
}

export function useSaved(): number[] {
  return useStore(savedStore);
}
