import { createContext, useContext } from "react";

export type ToastMessage = { text: string; action?: { label: string; run: () => void } };

export type ToastState = { message: ToastMessage; id: number } | null;

export const ShowToastContext = createContext<(message: ToastMessage) => void>(() => {});
export const ToastStateContext = createContext<{ toast: ToastState; hide: () => void }>({
  toast: null,
  hide: () => {},
});

/** Show a message in the toast: `toast({ text, action })`. */
export function useToast(): (message: ToastMessage) => void {
  return useContext(ShowToastContext);
}
