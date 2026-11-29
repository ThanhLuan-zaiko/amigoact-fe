import { FiHash, FiLock } from "react-icons/fi";
import { avatarSurface } from "@/lib/domainPalette";
import { initials } from "@/lib/organizations";
import { sizedSrc } from "@/lib/pictureSizes";

type ChatAvatarProps = {
  name: string;
  url: string | null;
  // A channel shows its mark instead of a picture, so it reads apart from the general room.
  channel?: "open" | "restricted" | null;
  size?: "sm" | "md";
};

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
};

// A round picture, or the initials when there is none.
export default function ChatAvatar({
  name,
  url,
  channel = null,
  size = "md",
}: ChatAvatarProps) {
  const box = `flex ${SIZES[size]} shrink-0 items-center justify-center overflow-hidden rounded-full border font-bold`;
  if (channel) {
    const Icon = channel === "restricted" ? FiLock : FiHash;
    return (
      <span
        aria-hidden="true"
        className={`${box} border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-400`}
      >
        <Icon />
      </span>
    );
  }
  if (url) {
    return (
      <span
        aria-hidden="true"
        className={`${box} border-slate-200 dark:border-slate-800`}
      >
        {/* biome-ignore lint/performance/noImgElement: served by the media route with the viewer's cookie. */}
        <img
          src={sizedSrc(url, 320)}
          alt=""
          className="h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`${box} ${avatarSurface(name)}`}>
      {initials(name) || "?"}
    </span>
  );
}
