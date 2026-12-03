import { iconCaption } from "./ui";

// A short word under the icon of a `captionButton`, shown on a phone only:
// touch screens never show the title tooltip, so a less familiar icon needs a
// word there. The button keeps its full name in aria-label and title.
export default function Caption({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className={iconCaption}>
      {children}
    </span>
  );
}
