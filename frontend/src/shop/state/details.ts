import { persisted } from "../../lib/persisted";
import type { Details } from "../pages/checkout/form";

type Remembered = Omit<Details, "note">;

const isRemembered = (value: unknown): value is Remembered =>
  typeof value === "object" &&
  value !== null &&
  ["name", "phone", "gov", "address"].every((key) => typeof (value as Record<string, unknown>)[key] === "string");

/** The last delivery details sent from this device, to fill checkout next time.
 * Kept on the shopper's phone only; the note is left out. */
export const detailsStore = persisted<Remembered | null>("mry-details", null, (value): value is Remembered | null =>
  value === null || isRemembered(value),
);

export function rememberDetails({ name, phone, gov, address }: Details) {
  detailsStore.set({ name, phone, gov, address });
}
