import type { IconType } from "react-icons";
import {
  DOMAIN_TEXT,
  DOMAIN_TILE_BOX,
  type DomainTone,
} from "@/lib/domainPalette";

const SIZES = {
  sm: "h-8 w-8 rounded-md text-sm",
  md: "h-10 w-10 rounded-lg text-lg",
  lg: "h-12 w-12 rounded-lg text-xl",
};

type IconTileProps = {
  icon: IconType;
  tone?: DomainTone;
  size?: keyof typeof SIZES;
};

// Soft pastel icon container used to anchor headings, stats, and empty states.
export default function IconTile({
  icon: Icon,
  tone = "teal",
  size = "md",
}: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border ${SIZES[size]} ${DOMAIN_TILE_BOX[tone]} ${DOMAIN_TEXT[tone]}`}
    >
      <Icon aria-hidden="true" />
    </span>
  );
}
