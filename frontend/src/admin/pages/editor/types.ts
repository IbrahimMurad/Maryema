import type { Draft, Errors } from "./draft";

/** A change to the draft, or a function of the latest draft (for changes
 * that land later, like a finished upload). */
export type DraftUpdate = Partial<Draft> | ((draft: Draft) => Partial<Draft>);

/** What every editor card gets: the draft, a way to change it, its errors. */
export type CardProps = { draft: Draft; set: (update: DraftUpdate) => void; errors: Errors };
