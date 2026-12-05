import type { Lang } from "../i18n/language";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Params = Record<string, string | number | boolean | number[] | undefined>;

/** ?a=1&ids=2&ids=3; skips empty values so URLs (and cache keys) stay short. */
export function queryString(params: Params): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === false) continue;
    if (Array.isArray(value)) value.forEach((item) => search.append(key, String(item)));
    else search.append(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

/** GET /api/v1/<path>, answered in `lang`. */
export async function get<T>(path: string, lang: Lang, params: Params = {}, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/v1/${path}${queryString(params)}`, {
    headers: { Accept: "application/json", "Accept-Language": lang },
    signal,
  });
  if (!response.ok) throw new ApiError(response.status, `${response.status} on ${path}`);
  return (await response.json()) as T;
}
