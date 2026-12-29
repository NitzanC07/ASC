import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppSettings, ChoiceIndex } from '../types';
import { playFeedback, stopFeedback, ensureAudioContext } from '../services/audioService';
export function useChoice(settings: AppSettings) {
  const [selectedIndex, setSelectedIndex] = useState<ChoiceIndex | null>(null);
  const [celebrationToken, setCelebrationToken] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locked = useRef(false);
  const currentSettings = useRef(settings);
  currentSettings.current = settings;
  const reset = useCallback(() => {
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; }
    stopFeedback(); locked.current = false; setSelectedIndex(null);
  }, []);
  const choose = useCallback((index: ChoiceIndex) => {
    if (locked.current) return;
    locked.current = true;
    const cfg = currentSettings.current;
    ensureAudioContext();
    setSelectedIndex(index);
    setCelebrationToken(n => n + 1);
    playFeedback(index, cfg.options[index], cfg.feedbackSound);
    if (cfg.autoResetTime > 0) timer.current = setTimeout(reset, cfg.autoResetTime);
  }, [reset]);
  const replay = useCallback(() => {
    if (!locked.current) return;
    // The current index is provided from the component via the up-to-date selected state.
    setCelebrationToken(n => n + 1);
  }, []);
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); stopFeedback(); }, []);
  return { selectedIndex, celebrationToken, choose, reset, replay };
}
