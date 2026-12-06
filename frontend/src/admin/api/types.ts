export type Status = "published" | "draft" | "archived";

export type Image = { url: string };

/** A product as the admin's lists name it: Arabic name, status, cover. */
export type ProductRef = { id: number; name: string; status: Status; cover: Image | null };
