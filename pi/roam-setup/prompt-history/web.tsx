import { clearCompletion, useClear } from './clear.tsx';
import { Composer } from '@earendil-works/elanor-react';
import { defineFacet } from '@earendil-works/pi-roam/v1';
import { composerPart, type ComposerButtonProps } from '@earendil-works/pi-roam/v1/web/transcript';
import { useLayoutEffect, useRef, type KeyboardEvent as ReactKey } from 'react';

// Read only this conversation's loaded text, never another person's messages,
// tool calls, attachments or agent output. Don't create a second prompt store.
function chat(input: HTMLElement, conversation: string) {
  const scope = input.closest('[data-attach-drop]') ?? input.closest('[data-coding-session],[data-transcript-session]');
  return scope?.querySelector(`[data-transcript="${CSS.escape(conversation)}"]`);
}
function prompts(input: HTMLElement, conversation: string) {
  const transcript = chat(input, conversation);
  if (!transcript) return [];
  return Array.from(transcript.querySelectorAll('[data-transcript-user="own"]'))
    .filter(row => row.closest('[data-transcript]') === transcript)
    .map(row => Array.from(row.querySelectorAll('p')).filter(p=>!p.closest('[data-transcript-drawn],[data-transcript-agent-output]')).map(p=>p.textContent).join('\n'))
    .filter(text => text.trim()).map(text=>[text]);
}
function History({where}: ComposerButtonProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  useClear(anchor, where.session, where.conversation);
  const entries = useRef<string[][]>([]);
  const recall = Composer.useRecall(entries.current);
  const conversation = where.conversation;
  useLayoutEffect(()=>{
    const input = anchor.current?.closest('[data-composer-field]')?.querySelector<HTMLElement>('[data-message]');
    if (!input || !conversation || !where.session) return;
    const field = input.closest('[data-composer-field]')!;
    let stop = () => {};
    const sent = (e: Event) => {
      if (["/clear", "/unclear"].includes(input.textContent?.trim() ?? "")) return;
      if (input.hasAttribute('data-empty')) return;
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 ||
            input.matches('[data-popup-open],[aria-activedescendant]')) return;
      } else {
        const send = e.target instanceof Element && e.target.closest('[data-composer-send],[data-composer-send-as],[data-composer-send-to]');
        if (!send || (!field.contains(send) && !send.closest('[data-composer-send-menu]'))) return;
      }
      const transcript = chat(input, conversation);
      if (!transcript) return;
      stop();
      // A send may clear the editor and append its row in separate renders.
      // Don't depend on either happening in the very next animation frame.
      const last = () => {
        const rows = transcript.querySelectorAll('[data-transcript-user="own"]');
        return rows[rows.length - 1];
      };
      const previous = last();
      let confirmed = false, following = false, frame = 0;
      const pin = () => {
        frame = 0;
        const list = transcript.querySelector<HTMLElement>('[data-transcript-scroller]');
        if (!list || !list.clientHeight) return;
        // WebKit can switch between reversed and normal layout mid-send.
        const end = list.hasAttribute('data-reversed') ? 0 : list.scrollHeight - list.clientHeight;
        if (list.scrollTop !== end) list.scrollTop = end;
        if (!following) {
          following = true;
          transcript.querySelector<HTMLButtonElement>('[data-transcript-to-end] button')?.click();
        }
      };
      const check = () => {
        if (!confirmed) {
          if (!input.hasAttribute('data-empty')) {
            const row = last();
            if (!row || row === previous || previous && !previous.isConnected) return;
          }
          confirmed = true;
        }
        if (!frame) frame = requestAnimationFrame(pin);
      };
      const changes = new MutationObserver(check);
      changes.observe(input, {attributes:true, attributeFilter:['data-empty']});
      changes.observe(transcript, {childList:true, subtree:true, attributes:true, attributeFilter:['data-reversed']});
      const retries = [50, 180, 480, 950].map(ms => window.setTimeout(check, ms));
      const cancel = () => stop();
      const timeout = window.setTimeout(cancel, 1600);
      const gestures = ['wheel','touchstart','pointerdown'];
      for (const name of gestures) transcript.addEventListener(name, cancel, true);
      stop = () => {
        changes.disconnect();
        cancelAnimationFrame(frame);
        clearTimeout(timeout);
        for (const id of retries) clearTimeout(id);
        for (const name of gestures) transcript.removeEventListener(name, cancel, true);
        stop = () => {};
      };
    };
    input.addEventListener('keydown', sent, true);
    document.addEventListener('click', sent, true);
    function key(e: KeyboardEvent) {
      if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.isComposing || e.keyCode===229 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || input!.matches('[data-popup-open],[aria-activedescendant],[data-chip-armed]')) return;
      const history=entries.current;
      const latest=prompts(input!, conversation!);
      history.splice(0,history.length,...latest);
      if(!history.length)return;
      // Let Elanor own the undo stack, line boundary checks and draft restoration.
      recall({nativeEvent:e,preventDefault:()=>e.preventDefault()} as ReactKey<HTMLElement>);
      if(e.defaultPrevented)e.stopPropagation();
    }
    input.addEventListener('keydown',key,true);
    return () => {
      stop();
      input.removeEventListener('keydown', sent, true);
      document.removeEventListener('click', sent, true);
      input.removeEventListener('keydown', key, true);
      entries.current.length = 0;
    };
  },[conversation,where.session,recall]);
  return <span hidden ref={anchor}/>;
}
export default defineFacet((_host,self)=>{clearCompletion(self);composerPart(self,{slot:'controls',part:'cnrd.prompt-history.recall',component:History});});
