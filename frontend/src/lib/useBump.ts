import { useState } from "react";

/** A pop animation each time `value` grows: the bag badge after adding a piece.
 * Alternating two identical keyframes restarts the animation every time. */
export function useBump(value: number): string {
  const [previous, setPrevious] = useState(value);
  const [bumps, setBumps] = useState(0);
  if (value !== previous) {
    setPrevious(value);
    if (value > previous) setBumps(bumps + 1);
  }
  if (!bumps) return "none";
  return bumps % 2 ? "mry-pop-a .45s ease" : "mry-pop-b .45s ease";
}

/** Same idea for a counter the component bumps itself (hearts, shakes). */
export function pulse(count: number, name: "pop" | "shake", duration = ".4s"): string {
  if (!count) return "none";
  const [a, b] = name === "pop" ? ["mry-pop-a", "mry-pop-b"] : ["mry-shake", "mry-shake-b"];
  return `${count % 2 ? a : b} ${duration} ease`;
}
