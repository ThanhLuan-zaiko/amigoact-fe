// The home feed appends older pages under the first one. A refresh of the
// first page can overlap posts an older page already carries, because a post
// was added or removed above them, so the merged list keeps only the first
// copy of a post.
export function mergeFeedPosts<T extends { id: string }>(
  first: T[],
  rest: T[],
): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const post of [...first, ...rest]) {
    if (!seen.has(post.id)) {
      seen.add(post.id);
      merged.push(post);
    }
  }
  return merged;
}
