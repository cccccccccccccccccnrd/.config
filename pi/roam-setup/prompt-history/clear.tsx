import { plugin, type FacetSelf } from '@earendil-works/pi-roam/v1';
import { commandsAt } from '@earendil-works/pi-roam/v1/web/kit';
import { composerPart, type TextSourceProps } from '@earendil-works/pi-roam/v1/web/transcript';
import { Composer } from '@earendil-works/elanor-react';
import { useEffect, useLayoutEffect, type RefObject } from 'react';

const owner = plugin('cnrd.prompt-history');
const messages = owner.messages({ en: { title: 'Commands' } });

function ClearSource({ query, where, report }: TextSourceProps) {
  useEffect(() => {
    const matches = where.session && 'clear'.startsWith(query.toLowerCase());
    report({ query, done: true, items: matches ? [{
      key: 'clear', label: 'clear', insert: '/clear ', score: 100,
      hint: 'Start a fresh chat in this project. Keep the previous session.',
    }] : [] });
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

// Capture before Roam's send shortcut. Run the same scoped command as the
// command palette, so the active project and browser history stay intact.
export function useClear(anchor: RefObject<HTMLSpanElement | null>, session?: string) {
  const actions = Composer.useActions();
  useLayoutEffect(() => {
    const field = anchor.current?.closest('[data-composer-field]');
    const input = field?.querySelector<HTMLElement>('[data-message]');
    if (!session || !field || !input) return;
    function intercept(event: Event) {
      if (event.defaultPrevented) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      } else if (!(event.target instanceof Element && event.target.closest('[data-composer-send]'))) return;
      const value = actions.getValue();
      const text = value[0];
      if (value.length !== 1 || typeof text !== 'string' || text.trim() !== '/clear') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const start = commandsAt(input!).find(item => item.command === 'pi.coding.new-session');
      if (!start) {
        window.alert('Open this session in Coding to use /clear. Your chat is unchanged.');
        return;
      }
      actions.insert([], { at: { start: 0, end: text.length } });
      start.handler.run(undefined);
    }
    input.addEventListener('keydown', intercept, true);
    field.addEventListener('click', intercept, true);
    return () => {
      input.removeEventListener('keydown', intercept, true);
      field.removeEventListener('click', intercept, true);
    };
  }, [anchor, session, actions]);
}
