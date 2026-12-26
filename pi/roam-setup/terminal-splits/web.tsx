import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
  plugin,
  TerminalIcon,
  useMe,
  useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import {
  SessionParts,
  sidePart,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { TerminalsPane } from "@earendil-works/pi-roam/v1/web/terminals";
import {
  useState,
  useLayoutEffect,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { boxes, leaf, edit, valid } from "./grid.ts";
import css from "./split.module.css";
const p = plugin("cnrd.terminal-splits");
const token = p.sidePart<undefined>("grid");
const words = p.messages({ en: { title: "Direct (Inter)action" } });
const title = words.message("title");
const requests = new Map();
const splitKey = (e: KeyboardEvent) =>
  e.metaKey &&
  !e.ctrlKey &&
  !e.altKey &&
  e.code === "KeyD" &&
  !e.isComposing &&
  !e.defaultPrevented;
function Commands({ session, open }) {
  useEffect(() => {
    function key(e) {
      if (!splitKey(e) || e.target.closest?.("[data-cnrd-grid]")) return;
      const frame = e.target.closest?.("[data-coding-session]");
      if (
        frame?.dataset.codingSession !== session ||
        document.querySelector("[aria-modal=true]")
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      const axis = e.shiftKey ? "y" : "x",
        term = e.target.closest("[data-terminal]")?.dataset.terminal;
      const grid = frame.querySelector("[data-cnrd-grid]");
      if (grid) {
        open();
        grid.dispatchEvent(
          new CustomEvent("cnrd-split", { detail: { axis, term } }),
        );
      } else {
        requests.set(session, { axis, term, time: Date.now() });
        open();
      }
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [session, open]);
  return null;
}
function Handle({ box, change }) {
  const { n, x, y, w, h } = box,
    across = n.axis === "x",
    r = n.ratio;
  const set = (value) =>
    change(n.id, (t) => ({ ...t, ratio: Math.max(0.1, Math.min(0.9, value)) }));
  const pos = across
    ? {
        left: `calc(${x + w * r}% - 3.5px)`,
        top: y + "%",
        width: 7,
        height: h + "%",
        cursor: "col-resize",
      }
    : {
        left: x + "%",
        top: `calc(${y + h * r}% - 3.5px)`,
        height: 7,
        width: w + "%",
        cursor: "row-resize",
      };
  return (
    <div
      role="separator"
      aria-label="Resize terminals"
      aria-orientation={across ? "vertical" : "horizontal"}
      aria-valuenow={Math.round(100 * r)}
      tabIndex={0}
      className={css.handle}
      data-dir={n.axis}
      style={pos}
      onDoubleClick={() => set(0.5)}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const rect = e.currentTarget.parentElement.getBoundingClientRect();
        set(
          across
            ? (((e.clientX - rect.left) * 100) / rect.width - x) / w
            : (((e.clientY - rect.top) * 100) / rect.height - y) / h,
        );
      }}
      onKeyDown={(e) => {
        if (
          !["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)
        )
          return;
        e.preventDefault();
        set(r + (["ArrowRight", "ArrowDown"].includes(e.key) ? 0.05 : -0.05));
      }}
    />
  );
}
function Cell({
  box,
  active,
  select,
  change,
  count,
  Native,
  session,
  conversation,
  pending,
  done,
}) {
  const { n, x, y, w, h } = box,
    ref = useRef(null),
    [picker, pick] = useState(false),
    [note, setNote] = useState("");
  const piece = useMemo(() => (n.term ? [n.term] : []), [n.term]);
  const focusNew = useRef(false);
  const go = useCallback(
    (next) => {
      focusNew.current = !!next[0];
      pick(false);
      setNote("");
      done(n.id);
      change(n.id, (t) => ({ ...t, term: next[0] }));
    },
    [n.id, change, done],
  );
  useLayoutEffect(() => {
    if (!focusNew.current || !n.term || !active || pending) return;
    const el = ref.current;
    const focus = () => {
      const input = el.querySelector("[data-terminal-input]");
      if (!input || !el.getClientRects().length) return;
      focusNew.current = false;
      input.focus({ preventScroll: true });
      obs.disconnect();
    };
    const obs = new MutationObserver(focus);
    obs.observe(el, { childList: true, subtree: true });
    focus();
    return () => obs.disconnect();
  }, [n.term, active, pending]);
  // The native renderer owns permission checks, sizing, startup, selection and kill confirmation.
  // Only a user-requested split asks its New button for a shell; reloads never spawn one.
  useEffect(() => {
    if (!pending) return;
    const el = ref.current;
    let fired = false;
    const check = () => {
      const b = el.querySelector("[data-terminals-new]");
      if (!b || b.disabled || fired || !pending.has(n.id)) return;
      fired = true;
      pending.delete(n.id);
      ob.disconnect();
      b.click();
    };
    const ob = new MutationObserver(check);
    ob.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled"],
    });
    check();
    const timeout = setTimeout(() => {
      ob.disconnect();
      pending.delete(n.id);
      done(n.id);
      pick(true);
      setNote("Choose a terminal or machine.");
    }, 12000);
    return () => {
      ob.disconnect();
      clearTimeout(timeout);
    };
  }, [pending, n.id, done]);
  useEffect(() => {
    if (n.term || pending) return;
    const el = ref.current;
    const pin = () => {
      const id = el.querySelector("[data-terminal]")?.dataset.terminal;
      if (id) {
        ob.disconnect();
        change(n.id, (t) => (t.term ? t : { ...t, term: id }));
      }
    };
    const ob = new MutationObserver(pin);
    ob.observe(el, { childList: true, subtree: true });
    pin();
    return () => ob.disconnect();
  }, [n.id, n.term, pending, change]);
  return (
    <div
      className={css.cell}
      style={{ left: x + "%", top: y + "%", width: w + "%", height: h + "%" }}
      data-active={active}
      data-cell={n.id}
      onKeyDownCapture={(e) => {
        if (
          !e.metaKey ||
          !e.altKey ||
          e.ctrlKey ||
          e.shiftKey ||
          !["KeyX", "KeyL"].includes(e.code)
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (e.code === "KeyL") {
          pick(!picker);
          setNote("");
        } else if (count > 1) {
          done(n.id);
          change(n.id, () => null);
        }
      }}
      onPointerDownCapture={() => select(n.id)}
      onFocusCapture={() => select(n.id)}
    >
      {note && <div className={css.notice}>{note}</div>}
      <div
        className={css.native}
        ref={ref}
        style={pending ? { pointerEvents: "none", opacity: 0.25 } : undefined}
        data-picker={picker ? "" : undefined}
      >
        <Native
          session={session}
          conversation={conversation}
          piece={piece}
          onPiece={go}
        />
      </div>
    </div>
  );
}
function Grid({ session, conversation, Native, storage }) {
  const [tree, set] = useState(() => {
    try {
      const t = JSON.parse(localStorage.getItem(storage) || "null");
      if (valid(t)) return t;
    } catch {}
    return leaf();
  });
  const items = boxes(tree),
    cells = items.filter((b) => !b.n.axis);
  const [selected, select] = useState(""),
    active = cells.find((c) => c.n.id === selected)?.n.id || cells[0].n.id;
  const grid = useRef(null),
    pending = useRef(new Set()),
    [opening, mark] = useState([]);
  const done = useCallback((id) => {
    pending.current.delete(id);
    mark((old) => (old.includes(id) ? old.filter((x) => x !== id) : old));
  }, []);
  const change = useCallback((id, fn) => set((t) => edit(t, id, fn) || t), []);
  // Follow the shell lifecycle, not typed commands or a transient SSH disconnect.
  useEffect(() => {
    const root = grid.current;
    if (cells.length < 2) return;
    const check = () => {
      const ended = new Set<string>();
      for (const screen of root.querySelectorAll(
        '[data-terminal-state="ended"]',
      )) {
        const id = screen.closest("[data-cell]")?.dataset.cell;
        const cell = cells.find((c) => c.n.id === id);
        if (
          cell &&
          !opening.includes(id) &&
          cell.n.term === screen.dataset.terminal
        )
          ended.add(id);
      }
      if (!ended.size) return;
      if (ended.size === cells.length) ended.delete(active);
      observer.disconnect();
      if (ended.has(active)) {
        const next = cells.find((c) => !ended.has(c.n.id));
        select(next.n.id);
        if (
          root
            .querySelector(`[data-cell="${active}"]`)
            ?.contains(document.activeElement)
        ) {
          root
            .querySelector(`[data-cell="${next.n.id}"] [data-terminal-input]`)
            ?.focus({ preventScroll: true });
        }
      }
      set((prev) => {
        let updated = prev;
        for (const id of ended)
          updated = edit(updated, id, () => null) ?? updated;
        return updated;
      });
    };
    const observer = new MutationObserver((records) => {
      if (
        records.some(
          (r) =>
            r.type === "attributes" ||
            [...r.addedNodes].some(
              (n) =>
                n instanceof Element &&
                (n.matches('[data-terminal-state="ended"]') ||
                  n.querySelector('[data-terminal-state="ended"]')),
            ),
        )
      )
        check();
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-terminal-state"],
    });
    check();
    return () => observer.disconnect();
  }, [tree, active, opening]);
  useEffect(() => {
    const write = () => {
      try {
        localStorage.setItem(storage, JSON.stringify(tree));
      } catch {}
    };
    const timer = setTimeout(write, 100);
    window.addEventListener("pagehide", write);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", write);
      write();
    };
  }, [tree, storage]);
  function split(id, axis, term) {
    if (
      cells.length >= 16 ||
      opening.includes(id) ||
      !cells.some((c) => c.n.id === id)
    )
      return;
    const next = leaf(),
      parent = crypto.randomUUID();
    const original = cells.find((c) => c.n.id === id).n;
    const createBoth =
      !term &&
      !original.term &&
      !grid.current.querySelector("[data-terminal]") &&
      cells.length === 1;
    const ids = createBoth ? [id, next.id] : [next.id];
    for (const key of ids) pending.current.add(key);
    mark((old) => [...old, ...ids]);
    change(id, (t) => ({
      id: parent,
      axis,
      ratio: 0.5,
      a: { ...t, term: term || t.term },
      b: next,
    }));
    select(next.id);
  }
  useLayoutEffect(() => {
    const root = grid.current;
    const run = ({ axis, term }) => {
      const el = root.querySelector(`[data-cell="${active}"] [data-terminal]`);
      split(active, axis, el?.dataset.terminal || term);
    };
    const command = (e) => run(e.detail);
    const key = (e) => {
      if (!splitKey(e) || !root.contains(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) run({ axis: e.shiftKey ? "y" : "x" });
    };
    root.addEventListener("cnrd-split", command);
    window.addEventListener("keydown", key, true);
    const req = requests.get(session);
    requests.delete(session);
    if (req && Date.now() - req.time < 5000) run(req);
    return () => {
      root.removeEventListener("cnrd-split", command);
      window.removeEventListener("keydown", key, true);
    };
  });
  return (
    <div className={css.outer}>
      <div
        ref={grid}
        data-cnrd-grid=""
        className={css.grid}
        style={{
          minWidth: Math.min(3600, Math.max(...cells.map((c) => 22000 / c.w))),
          minHeight: Math.min(2400, Math.max(...cells.map((c) => 13500 / c.h))),
        }}
      >
        {items.map((box) =>
          box.n.axis ? (
            <Handle key={box.n.id} box={box} change={change} />
          ) : (
            <Cell
              key={box.n.id}
              {...{
                box,
                select,
                change,
                Native,
                session,
                conversation,
                done,
              }}
              count={cells.length}
              active={box.n.id === active}
              pending={opening.includes(box.n.id) ? pending.current : null}
            />
          ),
        )}
      </div>
    </div>
  );
}
function View({ session, conversation }) {
  const entries = useRegistry(SessionParts),
    me = useMe();
  const entry = entries?.find(
    (e) => e.slot === "side" && e.part === TerminalsPane.part,
  );
  if (!entry || me?.kind !== "person") return <div>Waiting for Terminals…</div>;
  const storage = `cnrd.splits.v1:${me.person}:${session}`;
  return (
    <Grid
      key={storage}
      storage={storage}
      session={session}
      conversation={conversation}
      Native={entry.component}
    />
  );
}
export default defineFacet((_host, self) => {
  self.contribute(Translations, words.translations);
  self.contribute(SessionParts, [
    sidePart({
      token,
      title,
      icon: TerminalIcon,
      placement: "beside",
      component: View,
      commands: Commands,
      keepMounted: true,
    }),
  ]);
});
