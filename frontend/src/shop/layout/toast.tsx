import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Icon } from "../../components/Icon";
import styles from "./Toast.module.css";
import { ShowToastContext, ToastStateContext, type ToastMessage, type ToastState } from "./toast-context";

const VISIBLE_MS = 2800;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<number | undefined>(undefined);

  const hide = useCallback(() => setToast(null), []);
  const show = useCallback((message: ToastMessage) => {
    setToast((current) => ({ message, id: (current?.id ?? 0) + 1 }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), VISIBLE_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const state = useMemo(() => ({ toast, hide }), [toast, hide]);
  return (
    <ShowToastContext.Provider value={show}>
      <ToastStateContext.Provider value={state}>{children}</ToastStateContext.Provider>
    </ShowToastContext.Provider>
  );
}

/** The dark pill above the tab bar: a check, the text, and maybe an action. */
export function ToastView({ bottom }: { bottom: number }) {
  const { toast, hide } = useContext(ToastStateContext);
  return (
    <div role="status" aria-live="polite" className={styles.region} style={{ bottom }}>
      {toast && (
        <div key={toast.id} className={styles.toast}>
          <span className={styles.text}>
            <Icon name="check" size={18} />
            {toast.message.text}
          </span>
          {toast.message.action && (
            <button
              type="button"
              className={`mry-press ${styles.action}`}
              onClick={() => {
                hide();
                toast.message.action?.run();
              }}
            >
              {toast.message.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
