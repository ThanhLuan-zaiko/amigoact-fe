import { describe, expect, test } from "bun:test";
import { mergeFeedPosts } from "./feedMerge";

function post(id: string) {
  return { id, title: `Bài ${id}` };
}

describe("mergeFeedPosts", () => {
  test("appends the older page after the first one", () => {
    expect(mergeFeedPosts([post("a"), post("b")], [post("c")])).toEqual([
      post("a"),
      post("b"),
      post("c"),
    ]);
  });

  test("keeps only the first copy when a refresh overlaps an older page", () => {
    const merged = mergeFeedPosts(
      [post("new"), post("a"), post("b")],
      [post("b"), post("c")],
    );
    expect(merged.map((item) => item.id)).toEqual(["new", "a", "b", "c"]);
  });

  test("drops repeated posts inside the older page itself", () => {
    const merged = mergeFeedPosts([post("a")], [post("b"), post("b")]);
    expect(merged.map((item) => item.id)).toEqual(["a", "b"]);
  });

  test("an empty older page changes nothing", () => {
    expect(mergeFeedPosts([post("a")], [])).toEqual([post("a")]);
  });
});
