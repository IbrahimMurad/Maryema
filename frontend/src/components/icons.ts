/* Icon paths from the design: a 24px grid, 1.8px round stroke. */

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const heart = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

export const ICONS = {
  menu: "M4 7h16M4 12h16M4 17h10",
  search: circle(11, 11, 6) + "M20 20l-4.5-4.5",
  bag: "M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2",
  heart,
  heartFill: heart,
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7 7 7",
  chevron: "M9 5l7 7-7 7",
  chevronDown: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  trash: "M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13M10 11v6M14 11v6",
  filter: "M4 6h16M7 12h10M10 18h4",
  sort: "M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3",
  check: "M5 12.5l4.5 4.5L19 7.5",
  whatsapp:
    "M4 20l1.4-4.2A8 8 0 1 1 8.6 19L4 20zM9.2 8.6c-.2 2.9 2.6 6 5.6 6l1.1-1.5-2-1.1-.9.8a4 4 0 0 1-2.2-2.2l.8-.9-1.1-2z",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  globe: circle(12, 12, 9) + "M3 12h18M12 3c3.5 3.5 3.5 14.5 0 18M12 3c-3.5 3.5-3.5 14.5 0 18",
  instagram:
    "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" +
    circle(12, 12, 3.5) +
    "M17.5 6.5h.01",
  facebook:
    "M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.6 1.7-1.6H18V3.2a20 20 0 0 0-2.6-.2C12.9 3 11 4.4 11 7.1v2.4H8V13h3v8",
  tiktok: "M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 4.5",
  truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7" + circle(7, 18, 2) + circle(17, 18, 2),
  ruler: "M3 15L15 3l6 6L9 21zM7 11l2 2M10 8l2 2M13 5l2 2",
  info: circle(12, 12, 9) + "M12 11v6M12 7.5h.01",
  clock: circle(12, 12, 9) + "M12 7v5l3 2",
  phone:
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  pin: "M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" + circle(12, 10, 2),
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" + circle(12, 12, 3),
  eyeOff:
    "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  dashboard: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  box: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  tag: "M3 12V4h8l10 10-8 8L3 12zM7.5 7.5h.01",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  palette:
    "M12 3a9 9 0 0 0 0 18c1.2 0 2-.8 2-1.9 0-1.3-1-1.6-1-2.6 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3zM7.5 11h.01M10 7h.01M15 7h.01",
  settings: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  sparkle: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  drag: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  user: circle(12, 8, 4) + "M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6",
  archive: "M3 5h18v4H3zM5 9v10h14V9M10 13h4",
  send: "M4 12l16-8-6 16-3-7z",
} as const;

export type IconName = keyof typeof ICONS;

/** Arrows that point along the reading direction: mirrored in Arabic. */
export const MIRRORED: ReadonlySet<IconName> = new Set(["back", "chevron", "logout", "send"]);
