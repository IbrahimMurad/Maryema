import { type RefObject, useEffect } from "react";
import { useBlocker } from "react-router";

import { ConfirmDialog } from "./ConfirmDialog";

type Props = {
  /** Unsaved changes. */
  when: boolean;
  /** Set just before navigating away on purpose, e.g. after saving a new product. */
  skip?: RefObject<boolean>;
  /** What would be lost. */
  body: string;
};

/** Asks before leaving a page with unsaved changes; closing the tab gets the browser's warning. */
export function LeaveGuard({ when, skip, body }: Props) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => when && !skip?.current && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!when) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [when]);

  if (blocker.state !== "blocked") return null;
  return (
    <ConfirmDialog
      icon="alert"
      title="الخروج من غير حفظ؟"
      body={body}
      cancel="رجوع للتعديل"
      confirm={{ label: "خروج من غير حفظ", onClick: () => blocker.proceed() }}
      onClose={() => blocker.reset()}
    />
  );
}
