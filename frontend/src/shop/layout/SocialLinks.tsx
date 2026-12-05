import { Icon } from "../../components/Icon";
import type { Store } from "../../api/types";

const NETWORKS = [
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["tiktok", "TikTok"],
] as const;

/** The store's Instagram, Facebook and TikTok, whichever the owner filled in. */
export function SocialLinks({ store, className }: { store: Store | undefined; className?: string }) {
  const links = NETWORKS.filter(([key]) => store?.[key]);
  if (!store || links.length === 0) return null;
  return links.map(([key, label]) => (
    <a key={key} href={store[key]} target="_blank" rel="noreferrer" aria-label={label} className={`mry-press ${className}`}>
      <Icon name={key} />
    </a>
  ));
}
