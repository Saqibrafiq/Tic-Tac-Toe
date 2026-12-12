import { useEffect } from 'react';

import { useGameStore } from '../store/useGameStore';

const UNDO_KEY = 'z';
const REDO_KEY = 'y';
const RESTART_KEY = 'r';

/** Typing in a field must never trigger game shortcuts. */
function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement)
  );
}

/**
 * Global shortcuts: Ctrl/⌘+Z undo, Ctrl/⌘+Shift+Z or Ctrl+Y redo, R for a new game.
 */
export function useGameShortcuts() {
  const undo = useGameStore((state) => state.undo);
  const redo = useGameStore((state) => state.redo);
  const restart = useGameStore((state) => state.restart);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || isEditable(event.target)) return;

      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;

      if (mod && !event.altKey) {
        if (key === UNDO_KEY && !event.shiftKey) {
          event.preventDefault();
          undo();
        } else if ((key === UNDO_KEY && event.shiftKey) || (key === REDO_KEY && !event.shiftKey)) {
          event.preventDefault();
          redo();
        }
        return;
      }

      if (key === RESTART_KEY && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        restart();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [undo, redo, restart]);
}
