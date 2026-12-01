"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { initials } from "@/lib/organizations";
import { subPageBackHref } from "@/lib/orgBack";
import { keepAddress, pagePath } from "@/lib/orgRoutes";
import { sizedSrc } from "@/lib/pictureSizes";
import BackLink from "../BackLink";
import { panel } from "../ui";

type OrgHeaderFrameProps = {
  slug: string;
  name: string;
  logoUrl: string | null;
  // The full header with cover, stats, and navigation.
  children: ReactNode;
};

// Reading or writing a post needs the space more than the organization banner,
// so feed sub pages get one short row: back, logo, name.
export default function OrgHeaderFrame({
  slug,
  name,
  logoUrl,
  children,
}: OrgHeaderFrameProps) {
  // The owner sees /organizations/..., but the pages are built at /org/... .
  const pathname = usePathname();
  const found = subPageBackHref(pagePath(pathname), slug);
  if (found === null) {
    return children;
  }
  const back = keepAddress(pathname, found);
  const home = keepAddress(pathname, `/org/${slug}`);
  const row = (
    <ShortRow back={back} home={home} name={name} logoUrl={logoUrl} />
  );
  // The short row stays under the app header while the post scrolls. Its
  // wrapper reaches up into the page padding and paints the page color, so
  // nothing shows between the two when it sticks.
  return (
    <div className="sticky top-16 z-[5] -mt-4 bg-white pt-4 sm:-mt-6 sm:pt-6 dark:bg-slate-950 print:static">
      {row}
    </div>
  );
}

function ShortRow({
  back,
  home,
  name,
  logoUrl,
}: {
  back: string;
  home: string;
  name: string;
  logoUrl: string | null;
}) {
  return (
    <section
      className={`${panel} flex items-center gap-3 bg-white p-2 sm:p-3 dark:bg-slate-950`}
    >
      <BackLink href={back} />
      <Link
        href={home}
        className="flex min-w-0 items-center gap-3 hover:text-teal-700 dark:hover:text-teal-400"
      >
        {logoUrl ? (
          // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
          <img
            src={sizedSrc(logoUrl, 320)}
            alt=""
            className="h-9 w-9 shrink-0 rounded-md border border-slate-300 object-cover dark:border-slate-700"
          />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 text-sm font-extrabold dark:border-slate-700">
            {initials(name)}
          </span>
        )}
        <span className="truncate font-bold">{name}</span>
      </Link>
    </section>
  );
}
