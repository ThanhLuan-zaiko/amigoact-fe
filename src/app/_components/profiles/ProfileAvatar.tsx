import { avatarSurface } from "@/lib/domainPalette";
import { initials } from "@/lib/organizations";
import { sizedSrc } from "@/lib/pictureSizes";

// The round picture of a user, or their initials on a pastel tone, like the
// comment avatar but with more sizes for the profile surfaces.
export default function ProfileAvatar({
  name,
  url,
  size = "md",
}: {
  name: string;
  url?: string | null;
  size?: "md" | "lg";
}) {
  const classes = size === "lg" ? "h-20 w-20 text-2xl" : "h-12 w-12 text-sm";
  if (url) {
    return (
      // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
      <img
        src={sizedSrc(url, 320)}
        alt=""
        className={`${classes} shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-800`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${classes} flex shrink-0 items-center justify-center rounded-full border font-bold ${avatarSurface(name)}`}
    >
      {initials(name)}
    </span>
  );
}
