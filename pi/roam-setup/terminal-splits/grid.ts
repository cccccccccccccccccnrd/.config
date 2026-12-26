export type Tree =
  | { id: string; term?: string }
  | { id: string; axis: "x" | "y"; ratio: number; a: Tree; b: Tree };
export const leaf = (term?: string): Tree => ({
  id: crypto.randomUUID(),
  term,
});
export function edit(
  tree: Tree,
  id: string,
  fn: (t: Tree) => Tree | null,
): Tree | null {
  if (tree.id === id) return fn(tree);
  if (!("axis" in tree)) return tree;
  const a = edit(tree.a, id, fn),
    b = edit(tree.b, id, fn);
  return !a ? b : !b ? a : { ...tree, a, b };
}
export function valid(t: any, seen = new Set()): boolean {
  if (!t || typeof t.id !== "string" || seen.has(t.id) || seen.size >= 31)
    return false;
  seen.add(t.id);
  return "axis" in t
    ? ["x", "y"].includes(t.axis) &&
        Number.isFinite(t.ratio) &&
        t.ratio >= 0.1 &&
        t.ratio <= 0.9 &&
        valid(t.a, seen) &&
        valid(t.b, seen)
    : t.term === undefined ||
        (typeof t.term === "string" && /^[\w-]{1,64}$/.test(t.term));
}
// Absolute positions let panes keep their React keys and scrollback on split and close.
export function boxes(tree: Tree) {
  const result: any[] = [];
  function add(n: Tree, x: number, y: number, w: number, h: number) {
    result.push({ n, x, y, w, h });
    if (!("axis" in n)) return;
    const r = n.ratio;
    if (n.axis === "x") {
      add(n.a, x, y, w * r, h);
      add(n.b, x + w * r, y, w * (1 - r), h);
    } else {
      add(n.a, x, y, w, h * r);
      add(n.b, x, y + h * r, w, h * (1 - r));
    }
  }
  add(tree, 0, 0, 100, 100);
  return result;
}
