// Shared Tailwind class strings. Flat surfaces (white cards on slate-50 canvas),
// 1px slate borders, small radius, and teal primary controls with domain color accents.

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400";

// Section or card. Crisp surface separated from the page canvas by a border.
export const panel =
  "rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/70";

export const primaryButton = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-teal-700 bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 ${focusRing} dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300`;

// Red marks an action that cannot be undone, such as removing a photo from a gallery.
export const dangerButton = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-red-700 bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-50 ${focusRing} dark:border-red-400 dark:bg-red-400 dark:text-red-950 dark:hover:bg-red-300`;

export const secondaryButton = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-teal-700 bg-white px-4 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 hover:text-teal-800 ${focusRing} dark:border-teal-400 dark:bg-transparent dark:text-teal-400 dark:hover:bg-teal-950/40 dark:hover:text-teal-300`;

// Neutral slate for a reversible action that needs a button, such as moving an organization to the trash.
export const neutralButton = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-500 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 ${focusRing} dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-100`;

const iconButtonSkin = `border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-700 ${focusRing} dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:bg-teal-950/40 dark:hover:text-teal-400`;

export const iconButton = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${iconButtonSkin}`;

// An icon button that shows a short word (Caption) under its icon on a phone,
// where the title tooltip never shows because there is no hover. From sm it is
// the plain icon button again.
export const captionButton = `inline-flex h-10 min-w-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md px-2 sm:w-10 sm:px-0 ${iconButtonSkin}`;

// The word under an icon on a phone, hidden from sm.
export const iconCaption =
  "whitespace-nowrap text-[11px] font-medium leading-[13px] sm:hidden";

// A link that carries a word: on a phone a short word (iconCaption) sits under
// the icon, from sm the full word (wideWord) follows it.
export const wordLink = `inline-flex h-10 min-w-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border border-slate-200 px-2 transition-colors hover:border-teal-700 hover:text-teal-700 sm:flex-row sm:gap-2 sm:px-3 ${focusRing} dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400`;

export const wideWord =
  "hidden whitespace-nowrap text-sm font-semibold sm:inline";

export const chipButton = `inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-700 ${focusRing} dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:bg-teal-950/40 dark:hover:text-teal-400`;

export const chipPressed = `inline-flex items-center gap-2 rounded-md border border-teal-700 bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-700 ${focusRing} dark:border-teal-400 dark:bg-teal-950/40 dark:text-teal-400`;

export const tagChip =
  "inline-flex items-center rounded-sm border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300";

// A tag chip that leads to the posts with that tag.
export const tagLink = `inline-flex items-center rounded-sm border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 ${focusRing} dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-teal-800 dark:hover:bg-teal-950/40 dark:hover:text-teal-400`;

// Segmented control used for tabs and sub-navigation.
export const segmentList =
  "flex gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:border-slate-800 dark:bg-slate-900/70";

export const segmentItem = `flex shrink-0 items-center gap-2 rounded-md px-2.5 py-2 text-sm font-semibold transition-colors sm:px-3 ${focusRing}`;

// A compact segment (organization sections, filters): on a phone the icon sits
// over a short word for every item, from sm the word follows the icon.
export const segmentItemCompact = `flex min-w-14 shrink-0 flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] font-medium leading-[13px] transition-colors sm:min-w-0 sm:flex-row sm:gap-2 sm:px-3 sm:py-2 sm:text-sm sm:font-semibold sm:leading-5 ${focusRing}`;

// The icon of a compact segment: the same size on a phone, though the word is small.
export const segmentIcon = "size-4 shrink-0 sm:size-3.5";

export const segmentActive =
  "border border-teal-700 bg-teal-50 text-teal-700 dark:border-teal-400 dark:bg-teal-950/40 dark:text-teal-400";

export const segmentIdle =
  "border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100";

// A list of rows: one column on a phone, two columns on xl. Rows get their own bottom
// border in the two-column layout, because the dividers only work in one column.
export const splitList =
  "flex flex-col divide-y divide-slate-200 dark:divide-slate-800 xl:grid xl:grid-cols-2 xl:gap-x-6 xl:divide-y-0";

export const splitRow =
  "xl:border-b xl:border-slate-200 dark:xl:border-slate-800";

// The secondary column of a two-column page on xl: it stays in view while the main
// column scrolls, and scrolls inside itself when it is taller than the screen.
export const stickySide =
  "xl:sticky xl:top-24 xl:max-h-[calc(100dvh-7rem)] xl:overflow-y-auto";

export const sectionTitle =
  "text-base font-bold text-slate-900 dark:text-slate-100";

export const mutedText = "text-sm text-slate-500 dark:text-slate-400";

export const fieldLabel =
  "text-sm font-semibold text-slate-700 dark:text-slate-300";

export const inputFieldInvalid =
  "w-full rounded-md border border-slate-900 px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors dark:border-slate-100 dark:text-slate-100";

export const inputField =
  "w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-700 dark:border-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400";
