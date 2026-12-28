// Paint over the editor without adding nodes to its editable content or changing the selection.
export function blockCaret() {
  const selector =
    '[data-composer-field] [data-message][contenteditable="true"]';
  let field: HTMLElement | null = null;
  let editor: HTMLElement | null = null;
  let frame = 0,
    composing = false,
    restart = true;
  const size = new ResizeObserver(() => schedule());
  // Send, recall and draft restoration can replace text without an input event.
  const edits = new MutationObserver(() => schedule());
  function clear() {
    if (!field) return;
    field.removeAttribute("data-cnrd-caret");
    for (const prop of ["x", "y", "height"])
      field.style.removeProperty("--caret-" + prop);
    field = null;
  }
  function update() {
    frame = 0;
    const el = document.activeElement;
    if (editor !== el) {
      clear();
      size.disconnect();
      edits.disconnect();
      composing = false;
      editor = el instanceof HTMLElement && el.matches(selector) ? el : null;
      if (editor) {
        size.observe(editor);
        edits.observe(editor, { childList: true, subtree: true, characterData: true,
          attributes: true, attributeFilter: ["data-empty", "data-chip-armed"] });
      }
    }
    const sel = window.getSelection();
    if (
      !editor ||
      editor.hasAttribute("data-empty") ||
      !document.hasFocus() ||
      composing ||
      !sel?.isCollapsed ||
      !sel.rangeCount ||
      !editor.contains(sel.focusNode) ||
      editor.hasAttribute("data-chip-armed")
    )
      return clear();
    const box = editor.closest<HTMLElement>("[data-composer-field]");
    if (!box) return clear();
    const style = getComputedStyle(editor),
      bounds = editor.getBoundingClientRect();
    const line =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.4;
    const height = Math.min(line, parseFloat(style.fontSize) * 1.16);
    const range = sel.getRangeAt(0);
    let rect = range.getClientRects()[0];
    if (!rect?.height && sel.focusNode?.nodeType === Node.ELEMENT_NODE) {
      const br = sel.focusNode.childNodes[sel.focusOffset];
      if (br instanceof HTMLBRElement) rect = br.getBoundingClientRect();
    }
    // An unmeasurable selection is better served by the native caret than
    // a guessed block at the start of the placeholder.
    if (!rect?.height) return clear();
    const x = rect.left;
    const y = rect.top + (rect.height - height) / 2;
    const pos = box.getBoundingClientRect();
    if (
      !bounds.width ||
      x < pos.left ||
      x > pos.right ||
      y < pos.top ||
      y + height > pos.bottom
    )
      return clear();
    for (
      let parent = editor.parentElement;
      parent && parent !== box;
      parent = parent.parentElement
    ) {
      if (getComputedStyle(parent).overflowY === "visible") continue;
      const clip = parent.getBoundingClientRect();
      if (y + height / 2 < clip.top || y + height / 2 > clip.bottom)
        return clear();
    }
    field = box;
    box.style.setProperty("--caret-x", `${x - pos.left - box.clientLeft}px`);
    box.style.setProperty("--caret-y", `${y - pos.top - box.clientTop}px`);
    box.style.setProperty("--caret-height", `${height}px`);
    if (restart || !box.dataset.cnrdCaret)
      box.dataset.cnrdCaret = box.dataset.cnrdCaret === "a" ? "b" : "a";
    restart = false;
  }
  function schedule(event?: Event) {
    if (event?.type === "compositionstart") composing = true;
    if (event?.type === "compositionend") composing = false;
    if (event && !["scroll", "resize"].includes(event.type)) restart = true;
    if (!frame) frame = requestAnimationFrame(update);
  }
  const events = [
    "focus",
    "blur",
    "selectionchange",
    "input",
    "pointerup",
    "compositionstart",
    "compositionend",
    "resize",
    "scroll",
  ];
  for (const name of events) window.addEventListener(name, schedule, true);
  schedule();
  return () => {
    for (const name of events) window.removeEventListener(name, schedule, true);
    cancelAnimationFrame(frame);
    size.disconnect();
    edits.disconnect();
    clear();
  };
}
