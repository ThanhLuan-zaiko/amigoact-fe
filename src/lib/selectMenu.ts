// Pure helpers of the SelectMenu dropdown, kept apart so they can be tested without a DOM.

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  // Options with the same group sit together under a heading. Keep them next to each other.
  group?: string;
};

// Turns a { value: label } map, such as ORG_TYPE_LABELS, into menu options. It lives here,
// not in SelectMenu.tsx, because a Server Component cannot call a function from a client file.
export function optionsFrom(labels: Record<string, string>): SelectOption[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

type Choice = { disabled?: boolean; group?: string };

// The next enabled option in a direction. It stops at the ends instead of wrapping,
// and keeps the current index when nothing enabled lies that way.
export function stepIndex(
  options: Choice[],
  from: number,
  step: 1 | -1,
): number {
  for (
    let index = from + step;
    index >= 0 && index < options.length;
    index += step
  ) {
    if (!options[index]?.disabled) {
      return index;
    }
  }
  return from;
}

// The index to highlight when the menu opens: the chosen option, else the first enabled one.
export function openingIndex(options: Choice[], selected: number): number {
  if (selected >= 0 && !options[selected]?.disabled) {
    return selected;
  }
  const first = options.findIndex((option) => !option.disabled);
  return first >= 0 ? first : 0;
}

// The heading to print above an option: the group name where a new group starts, else null.
export function groupHeading(options: Choice[], index: number): string | null {
  const group = options[index]?.group;
  if (!group || group === options[index - 1]?.group) {
    return null;
  }
  return group;
}

// A menu opens upward only when it does not fit below and there is more room above.
export function opensUpward(
  spaceBelow: number,
  spaceAbove: number,
  menuHeight: number,
): boolean {
  return spaceBelow < menuHeight && spaceAbove > spaceBelow;
}
