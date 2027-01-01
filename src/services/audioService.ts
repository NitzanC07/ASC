import type { ChoiceIndex, ChoiceOption, FeedbackSound } from '../types';
let audioContext: AudioContext | null = null;
let currentVoice: HTMLAudioElement | null = null;
let pendingVoice: ReturnType<typeof setTimeout> | null = null;
export function ensureAudioContext(): void {
  try {
    if (!audioContext) {
      const AudioContextConstructor = window.AudioContext
        ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextConstructor) return;
      audioContext = new AudioContextConstructor();
    }
    if (audioContext.state === 'suspended') void audioContext.resume();
  }
  catch (error) { console.warn('Audio unavailable', error); }
}
export function stopFeedback(): void {
  if (pendingVoice !== null) { clearTimeout(pendingVoice); pendingVoice = null; }
  if (currentVoice) { currentVoice.pause(); currentVoice.currentTime = 0; currentVoice = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
function chime(index: ChoiceIndex): void {
  ensureAudioContext();
  const ctx = audioContext;
  if (!ctx) return;
  const now = ctx.currentTime;
  const frequencies = index === 0 ? [261.63,329.63,392,523.25] : [293.66,369.99,440,587.33];
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now + i * .08);
    gain.gain.setValueAtTime(.001, now + i * .08);
    gain.gain.exponentialRampToValueAtTime(.18, now + i * .08 + .04);
    gain.gain.exponentialRampToValueAtTime(.0001, now + i * .08 + 1.1);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * .08); osc.stop(now + i * .08 + 1.15);
  });
}
function voice(option: ChoiceOption): void {
  if (option.audio) {
    currentVoice = new Audio(option.audio);
    void currentVoice.play().catch(error => { console.warn('Recording playback failed', error); speak(option.label); });
  } else speak(option.label);
}
function speak(label: string): void {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(`בחרת ב${label}`);
  utterance.lang = 'he-IL'; utterance.rate = .92; utterance.pitch = 1.08;
  utterance.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('he') || v.lang.startsWith('iw')) ?? null;
  speechSynthesis.speak(utterance);
}
export function playFeedback(index: ChoiceIndex, option: ChoiceOption, mode: FeedbackSound): void {
  stopFeedback();
  if (mode === 'silent') return;
  if (mode === 'chime' || mode === 'both') chime(index);
  if (mode === 'tts') voice(option);
  if (mode === 'both') pendingVoice = setTimeout(() => { pendingVoice = null; voice(option); }, 350);
}
