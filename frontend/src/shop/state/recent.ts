import { persisted, useStore } from "../../lib/persisted";

const MAX = 5;

const isWords = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((word) => typeof word === "string");

/** What the shopper searched for and then opened, newest first. */
export const recentStore = persisted<string[]>("mry-recent", [], isWords);

export function addRecent(query: string) {
  const word = query.trim();
  if (!word) return;
  recentStore.set((words) => [word, ...words.filter((w) => w !== word)].slice(0, MAX));
}

export function useRecent(): string[] {
  return useStore(recentStore);
}
