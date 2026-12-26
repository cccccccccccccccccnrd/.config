import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { useNearestDefaults } from "@earendil-works/pi-roam/v1/web/sessions";
import { useMachines } from "@earendil-works/pi-roam/v1/web/environments";
import { AddThing, useMe } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useState, useRef, useCallback } from "react";
import css from "./sidebar.module.css";

// Leave each native row, its children, drag-to-mention and menu in React's ownership.
function Machine({ id, report }) {
  const d = useNearestDefaults(id),
    m = useMachines(id);
  const loc = d.kind === "ready" ? d.defaults?.location : null;
  const key = loc?.kind === "folder" ? loc.location.machine : loc?.machine;
  const name =
    m.kind === "ready"
      ? m.rows.find((x) => x.machine === key)?.name
      : undefined;
  useLayoutEffect(() => {
    report(id, key, name);
  }, [id, key, name, report]);
  return null;
}
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k) || "{}") || {};
  } catch {
    return {};
  }
}
function arrange(rail, root, ids, machines, store, available, createProject) {
  const level = rail.querySelector(`[data-coding-level="${root}"]`);
  if (!level) return;
  const rows = [
    ...level.querySelectorAll('[data-coding-item-of="place"]'),
  ].filter(
    (el) =>
      el.closest("[data-coding-level]") === level &&
      ids.includes(el.dataset.codingItem),
  );
  const list =
    rows[0]?.parentElement ??
    level.querySelector(":scope > ul, :scope > [role=list]");
  if (!list) return;
  const state = read(store),
    groups = new Map(),
    headers = [],
    targets = new Map();
  const save = () => {
    try {
      localStorage.setItem(store, JSON.stringify(state));
    } catch {}
  };
  for (const row of rows) {
    const id = row.dataset.codingItem,
      { key = "unknown", name } = machines[id] || {};
    if (!groups.has(key))
      groups.set(key, {
        name: name || (key === "unknown" ? "Projects" : "Machine"),
        items: [],
      });
    groups.get(key).items.push(id);
    targets.set(row, { id, scope: key });
    row.classList.add(css.project);
  }
  for (const { machine, name } of available) {
    if (!groups.has(machine)) groups.set(machine, { name, items: [] });
    else groups.get(machine).name = name;
  }
  const sorted = (ids, scope) => [
    ...new Set([
      ...(Array.isArray(state[scope]) ? state[scope] : []).filter((id) =>
        ids.includes(id),
      ),
      ...ids,
    ]),
  ];
  const bucket = (scope) =>
    scope === "groups" ? [...groups.keys()] : groups.get(scope).items;
  list.classList.add(css.sorted);
  for (const [key, g] of groups) {
    const li = document.createElement("li"),
      button = document.createElement("button");
    li.className = css.group;
    button.type = "button";
    button.draggable = true;
    button.title = `${g.name} · Collapse or expand · Drag to reorder machines · Option + ↑ / ↓`;
    for (const label of ["", g.name, String(g.items.length)]) {
      const span = document.createElement("span");
      span.textContent = label;
      button.append(span);
    }
    li.append(button);
    if (!g.items.length) {
      const add = document.createElement("button");
      add.type = "button";
      add.className = css.empty;
      add.textContent = "+ New project…";
      add.title = `Choose ${g.name} in the project location picker`;
      add.onclick = createProject;
      li.append(add);
    }
    headers.push(li);
    targets.set(li, { id: key, scope: "groups" });
    list.append(li);
    g.header = li;
    button.onclick = () => {
      state["fold:" + key] = !state["fold:" + key];
      save();
      paint();
    };
  }
  function paint() {
    let order = 1;
    for (const key of sorted(bucket("groups"), "groups")) {
      const g = groups.get(key),
        btn = g.header.firstChild,
        hidden = !!state["fold:" + key];
      g.header.style.order = String(order++);
      btn.firstChild.textContent = hidden ? "▸" : "▾";
      btn.setAttribute("aria-expanded", String(!hidden));
      if (!g.items.length) g.header.lastChild.hidden = hidden;
      for (const id of sorted(g.items, key)) {
        const el = rows.find((r) => r.dataset.codingItem === id);
        el.style.order = String(order++);
        el.classList.toggle(css.folded, hidden);
      }
    }
  }
  paint();
  let from, mark;
  function find(e) {
    let el = e.target;
    while (el && el.parentElement !== list) el = el.parentElement;
    return targets.has(el) ? el : null;
  }
  function clear() {
    mark?.classList.remove(css.before, css.after);
    mark = null;
  }
  function finish() {
    clear();
    from = null;
  }
  function start(e) {
    const el = find(e);
    if (!el) return;
    if (
      targets.get(el).scope !== "groups" &&
      e.target.closest("[data-coding-item]") !== el
    )
      return;
    from = targets.get(el);
    if (from.scope === "groups")
      e.dataTransfer.setData("text/plain", el.textContent);
  }
  function drag(e) {
    if (!from) return;
    clear();
    const el = find(e),
      to = targets.get(el);
    if (!to || to.scope !== from.scope || from.id === to.id) return;
    e.preventDefault();
    e.stopPropagation();
    const box = el.getBoundingClientRect(),
      after = e.clientY > box.top + box.height / 2;
    if (e.type === "dragover") {
      mark = el;
      el.classList.add(after ? css.after : css.before);
      return;
    }
    const a = sorted(bucket(to.scope), to.scope).filter((x) => x !== from.id);
    a.splice(a.indexOf(to.id) + Number(after), 0, from.id);
    state[to.scope] = a;
    save();
    paint();
    finish();
  }
  function keys(e) {
    if (!e.altKey || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    const el = find(e),
      t = targets.get(el);
    if (
      !t ||
      (t.scope !== "groups" && e.target.closest("[data-coding-item]") !== el)
    )
      return;
    e.preventDefault();
    e.stopPropagation();
    const a = sorted(bucket(t.scope), t.scope),
      i = a.indexOf(t.id),
      j = i + (e.key === "ArrowDown" ? 1 : -1);
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    state[t.scope] = a;
    save();
    paint();
    el.scrollIntoView({ block: "nearest" });
  }
  const events = {
    dragstart: start,
    dragover: drag,
    drop: drag,
    dragend: finish,
    keydown: keys,
    dragleave: clear,
  };
  for (const [k, f] of Object.entries(events))
    list.addEventListener(k, f, true);
  return () => {
    finish();
    for (const [k, f] of Object.entries(events))
      list.removeEventListener(k, f, true);
    headers.forEach((h) => h.remove());
    list.classList.remove(css.sorted);
    for (const r of rows) {
      r.style.removeProperty("order");
      r.classList.remove(css.folded, css.project);
    }
  };
}
function Sidebar({ model, root }) {
  const all = useMachines(root);
  const available = all.kind === "ready" ? all.rows : [];
  const [adding, setAdding] = useState(false);
  const me = useMe(),
    ref = useRef(null),
    answer = model.source.useLevel(root, model.rootPath);
  const ids = (answer.kind === "ready" ? answer.value.children || [] : [])
    .filter((x) => x.kind === Project.name)
    .map((x) => x.workspace);
  const [machines, set] = useState({});
  const report = useCallback(
    (id, key, name) =>
      set((prev) =>
        prev[id]?.key === key && prev[id]?.name === name
          ? prev
          : { ...prev, [id]: { key, name } },
      ),
    [],
  );
  const person = me?.kind === "person" ? me.person : "";
  useLayoutEffect(() => {
    const rail = ref.current?.closest("[data-coding-rail]");
    if (!rail || !person) return;
    let cleanup, frame;
    function update() {
      cleanup?.();
      cleanup = arrange(
        rail,
        root,
        ids,
        machines,
        `cnrd.sidebar.v1:${person}:${root}`,
        available,
        () => setAdding(true),
      );
    }
    const observer = new MutationObserver((records) => {
      if (
        records.some((r) =>
          [...r.addedNodes, ...r.removedNodes].some(
            (n) =>
              n.nodeType === 1 &&
              (n.matches('[data-coding-item-of="place"],[data-coding-level]') ||
                n.querySelector('[data-coding-item-of="place"]')),
          ),
        )
      ) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
      }
    });
    update();
    observer.observe(rail, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cleanup?.();
    };
  }, [
    root,
    ids.join(","),
    machines,
    person,
    JSON.stringify(available.map((m) => [m.machine, m.name])),
  ]);
  return (
    <>
      <span ref={ref} hidden />
      {adding && (
        <AddThing
          workspace={root}
          start={{ kind: Project.name }}
          opens
          onClose={() => setAdding(false)}
          onAdded={() => setAdding(false)}
        />
      )}
      {ids.map((id) => (
        <Machine key={id} id={id} report={report} />
      ))}
    </>
  );
}
export default defineFacet((_host, self) =>
  self.contribute(CodingRailSections, [
    {
      slot: "header",
      part: "cnrd.sidebar-order.groups",
      order: 5,
      component: Sidebar,
    },
  ]),
);
