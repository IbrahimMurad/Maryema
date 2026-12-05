import { ICONS, MIRRORED, type IconName } from "./icons";

type Props = {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  /** Override the default mirroring in right-to-left pages. */
  flip?: boolean;
};

/** A decorative line icon in the current text colour; label the button, not the icon. */
export function Icon({ name, size = 22, strokeWidth = 1.8, flip }: Props) {
  const mirrored = flip ?? MIRRORED.has(name);
  return (
    <span className={mirrored ? "mry-flip" : undefined} style={{ display: "inline-flex", lineHeight: 0 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={ICONS[name]} fill={name === "heartFill" ? "currentColor" : "none"} />
      </svg>
    </span>
  );
}
