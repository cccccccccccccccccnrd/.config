import { plugin, type FacetSelf } from '@earendil-works/pi-roam/v1';
import styles from './clear.module.css';
import { composerPart, type TextSourceProps } from '@earendil-works/pi-roam/v1/web/transcript';
import { Composer } from '@earendil-works/elanor-react';
import { useEffect, useLayoutEffect, type RefObject } from 'react';

const owner = plugin('cnrd.prompt-history');
const messages = owner.messages({ en: { title: 'Commands' } });

function ClearSource({ query, where, report }: TextSourceProps) {
  useEffect(() => {
    const items = ['clear', 'unclear']
      .filter(name => where.session && name.startsWith(query.toLowerCase()))
      .map(name => ({ key: name, label: name, insert: `/${name} `, score: 100,
        hint: name === 'clear' ? 'Hide earlier messages in this panel only.' : 'Show hidden messages again.',
      }));
    report({ query, done: true, items });
  }, [query, where.session, report]);
  return null;
}

export function clearCompletion(self: FacetSelf) {
  composerPart(self, {
    slot: 'suggestions', part: owner.id('clear'),
    trigger: { character: '/', position: 'start' },
    completes: { kind: 'text', title: messages.message('title'), source: ClearSource },
  });
}

// Keep the boundary local to the mounted panel, not the Roam session.
// Roam can prepend older rows while filling a short viewport. Hide those too.
function hideHistory(panel: Element) {
  const content = panel.querySelector('[data-transcript-scroller] [data-selectable]');
  if (!content) return () => {};
  const rows = () => Array.from(content.querySelectorAll<HTMLElement>(':scope > [data-row-key]'));
  const initial = rows();
  const anchors = new Set(initial.map(row => row.dataset.scrollAnchor ?? row.dataset.rowKey));
  const entry = (row: HTMLElement) => Number(row.dataset.scrollAnchor?.match(/^entry:(\d+)$/)?.[1] ?? 0);
  const cutoff = initial.reduce((max, row) => Math.max(max, entry(row)), 0);
  function update() {
    const list = rows();
    let boundary = -1;
    list.forEach((row, i) => {
      const id = entry(row);
      if (id ? id <= cutoff : anchors.has(row.dataset.scrollAnchor ?? row.dataset.rowKey)) boundary = i;
    });
    list.forEach((row, i) => row.classList.toggle(styles.hiddenRow, i <= boundary));
  }
  const observer = new MutationObserver(update);
  observer.observe(content, { childList: true });
  update();
  return () => {
    observer.disconnect();
    for (const row of rows()) row.classList.remove(styles.hiddenRow);
  };
}

export function useClear(anchor: RefObject<HTMLSpanElement | null>, session?: string, conversation?: string) {
  const actions = Composer.useActions();
  useLayoutEffect(() => {
    const field = anchor.current?.closest('[data-composer-field]');
    const input = field?.querySelector<HTMLElement>('[data-message]');
    if (!session || !conversation || !field || !input) return;
    const scope = field.closest('[data-attach-drop]') ?? field.closest('[data-coding-session],[data-transcript-session]');
    let restore = () => {};
    function intercept(event: Event) {
      if (event.defaultPrevented) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      } else if (!(event.target instanceof Element && event.target.closest('[data-composer-send]'))) return;
      const value = actions.getValue();
      const text = value[0];
      if (value.length !== 1 || typeof text !== 'string' || !/^\/(un)?clear$/.test(text.trim())) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const panel = scope?.querySelector(`[data-transcript="${CSS.escape(conversation!)}"]`);
      if (!panel) return;
      restore();
      restore = text.trim() === '/clear' ? hideHistory(panel) : () => {};
      actions.insert([], { at: { start: 0, end: text.length } });
      actions.focus({ at: 'end' });
    }
    input.addEventListener('keydown', intercept, true);
    field.addEventListener('click', intercept, true);
    return () => {
      restore();
      input.removeEventListener('keydown', intercept, true);
      field.removeEventListener('click', intercept, true);
    };
  }, [anchor, session, conversation, actions]);
}
