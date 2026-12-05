import { useRef } from "react";

import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import styles from "./SearchPage.module.css";

type Props = { value: string; onChange: (value: string) => void; onClear: () => void; onSubmit: () => void };

/** The search box in the header, with its own clear button. */
export function SearchField({ value, onChange, onClear, onSubmit }: Props) {
  const { t } = useLanguage();
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      className={styles.field}
      onSubmit={(event) => {
        event.preventDefault();
        input.current?.blur(); // closes the phone keyboard to show results
        onSubmit();
      }}
    >
      <input
        ref={input}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t.searchPh}
        aria-label={t.search}
        enterKeyHint="search"
        autoFocus
      />
      {value && (
        <button
          type="button"
          className="mry-press"
          onClick={() => {
            onClear();
            input.current?.focus();
          }}
          aria-label={t.clear}
        >
          <Icon name="close" size={18} />
        </button>
      )}
    </form>
  );
}
