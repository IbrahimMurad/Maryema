import form from "../../components/form.module.css";
import type { Lang } from "./rules";

const LABELS: Record<Lang, string> = { ar: "عربي", en: "English" };

type Props = { value: Lang; onChange: (lang: Lang) => void } & ({ labelledBy: string } | { label: string });

/** Which language's text the fields beside it show. */
export function LangTabs({ value, onChange, ...name }: Props) {
  return (
    <div
      role="tablist"
      aria-labelledby={"labelledBy" in name ? name.labelledBy : undefined}
      aria-label={"label" in name ? name.label : undefined}
      className={form.segments}
    >
      {(["ar", "en"] as const).map((lang) => (
        <button key={lang} type="button" role="tab" lang={lang} aria-selected={value === lang} onClick={() => onChange(lang)}>
          {LABELS[lang]}
        </button>
      ))}
    </div>
  );
}
