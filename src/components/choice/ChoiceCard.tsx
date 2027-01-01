import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Sparkles } from 'lucide-react';
import type { ChoiceIndex, ChoiceOption } from '../../types';
import { colorThemes } from '../../data/colors';
import { ensureAudioContext } from '../../services/audioService';
import { CelebrationEffect } from '../ui/CelebrationEffect';
type Props = { index: ChoiceIndex; option: ChoiceOption; selected: boolean; locked: boolean; dark: boolean; dwellTime: number; celebrationToken: number; onChoose: (index: ChoiceIndex) => void };
export function ChoiceCard({ index, option, selected, locked, dark, dwellTime, celebrationToken, onChoose }: Props) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [progress, setProgress] = useState(0);
  const [animating, setAnimating] = useState(false);
  const activePointer = useRef<number | null>(null);
  const cancel = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null; activePointer.current = null;
    setAnimating(false); setProgress(0);
  };
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  useEffect(() => { if (locked && timer.current !== null) { clearTimeout(timer.current); timer.current = null; } }, [locked]);
  function pointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (locked || activePointer.current !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointer.current = e.pointerId;
    ensureAudioContext();
    if (dwellTime <= 0) { onChoose(index); return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    setProgress(0); setAnimating(false);
    // Give React a frame to commit width=0 before animating to width=100.
    requestAnimationFrame(() => { if (activePointer.current === e.pointerId) { setAnimating(true); setProgress(100); } });
    timer.current = setTimeout(() => { cancel(); onChoose(index); }, dwellTime);
  }
  function keyDown(e: ReactKeyboardEvent<HTMLButtonElement>) {
    if (!['Enter', ' '].includes(e.key) || locked || activePointer.current !== null || e.repeat) return;
    e.preventDefault();
    ensureAudioContext();
    activePointer.current = -1;
    if (dwellTime <= 0) { activePointer.current = null; onChoose(index); return; }
    setProgress(0); setAnimating(false);
    requestAnimationFrame(() => { if (activePointer.current === -1) { setAnimating(true); setProgress(100); } });
    timer.current = setTimeout(() => { cancel(); onChoose(index); }, dwellTime);
  }
  function keyUp(e: ReactKeyboardEvent<HTMLButtonElement>) {
    if (['Enter', ' '].includes(e.key) && activePointer.current === -1) {
      e.preventDefault();
      cancel();
    }
  }
  const theme = colorThemes[option.color];
  return <button type="button" id={`choice-card-${index}`} aria-label={option.label} aria-pressed={selected} aria-disabled={locked && !selected} onPointerDown={pointerDown}
    onPointerUp={e => { if (activePointer.current === e.pointerId) cancel(); }}
    onPointerCancel={cancel} onLostPointerCapture={cancel} onPointerLeave={cancel} onKeyDown={keyDown} onKeyUp={keyUp}
    className={`choice-card group relative flex flex-col items-center justify-center rounded-[2.5rem] border-[6px] p-6 sm:p-10 shadow-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-8 focus:ring-yellow-400 overflow-hidden min-h-[230px] ${dark ? theme.dark : theme.light} ${selected ? 'selected-card-celebration !border-yellow-400' : ''}`}>
      <div className="dwell-progress absolute bottom-0 right-0 h-4 bg-yellow-400 z-20" style={{ width: `${progress}%`, transitionDuration: animating ? `${dwellTime}ms` : '0ms' }} />
      <div className="flex-1 flex items-center justify-center w-full max-h-[55%] mb-4 transition-transform duration-300 group-hover:scale-105">
        {option.image ? <img src={option.image} alt="" className="max-h-full max-w-full object-contain rounded-3xl shadow-md pointer-events-none"/> : <span className="text-8xl sm:text-9xl md:text-[10rem] leading-none select-none pointer-events-none">{option.emoji}</span>}
      </div>
      <div className="text-4xl sm:text-5xl md:text-6xl font-black tracking-wide text-center leading-tight">{option.label}</div>
      {selected && <div className="mt-4 px-6 py-2 rounded-full bg-yellow-400 text-slate-950 font-black text-xl sm:text-2xl shadow-lg flex items-center gap-2"><Sparkles size={24}/>הבחירה שלי!</div>}
      {selected && <CelebrationEffect token={celebrationToken}/>}
    </button>;
}
