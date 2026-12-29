import { useEffect } from 'react';
import type { ChoiceIndex } from '../types';
export function useKeyboard(modalOpen: boolean, selected: ChoiceIndex | null, choose: (idx: ChoiceIndex) => void, reset: () => void) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (modalOpen || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input,textarea,select,[contenteditable="true"]')) return;
      if (selected === null && ['ArrowRight', 'ArrowLeft', '1', '2'].includes(event.key)) {
        event.preventDefault(); choose(event.key === 'ArrowRight' || event.key === '1' ? 0 : 1);
      } else if (selected !== null && ['Escape','Backspace','r','R'].includes(event.key)) {
        event.preventDefault(); reset();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen, selected, choose, reset]);
}
