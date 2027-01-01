import type { AppSettings, ChoiceOption, ChoicePair, FeedbackSound, ColorKey } from '../types';
import { colorThemes } from '../data/colors';
export const STORAGE_KEY = 'hospital_choice_app_v1'; // Compatible with the original implementation.
export const MAX_STORED_JSON_BYTES = 4 * 1024 * 1024;
export const DEFAULT_SETTINGS: AppSettings = {
  question: 'איזה כלי נגינה נבחר?', darkRoomMode: false, feedbackSound: 'both', dwellTime: 0, autoResetTime: 0,
  options: [{ label: 'גיטרה', emoji: '🎸', color: 'blue', image: null, audio: null }, { label: 'תוף', emoji: '🥁', color: 'yellow', image: null, audio: null }],
};
function option(input: unknown, fallback: ChoiceOption): ChoiceOption {
  if (!input || typeof input !== 'object') return fallback;
  const o = input as Partial<ChoiceOption>;
  return {
    label: typeof o.label === 'string' ? o.label : fallback.label,
    emoji: typeof o.emoji === 'string' ? o.emoji : fallback.emoji,
    color: typeof o.color === 'string' && Object.hasOwn(colorThemes, o.color) ? o.color as ColorKey : fallback.color,
    image: typeof o.image === 'string' && o.image.startsWith('data:image/') ? o.image : null,
    audio: typeof o.audio === 'string' && o.audio.startsWith('data:audio/') ? o.audio : null,
  };
}
export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const data: Partial<AppSettings> = JSON.parse(raw);
    const options: ChoicePair = Array.isArray(data.options) ? [option(data.options[0], DEFAULT_SETTINGS.options[0]), option(data.options[1], DEFAULT_SETTINGS.options[1])] : DEFAULT_SETTINGS.options;
    return {
      question: typeof data.question === 'string' ? data.question : DEFAULT_SETTINGS.question,
      darkRoomMode: typeof data.darkRoomMode === 'boolean' ? data.darkRoomMode : false,
      feedbackSound: ['both', 'tts', 'chime', 'silent'].includes(String(data.feedbackSound)) ? data.feedbackSound as FeedbackSound : 'both',
      dwellTime: [0, 800, 1500, 2500].includes(Number(data.dwellTime)) ? Number(data.dwellTime) : 0,
      autoResetTime: [0, 5000, 10000].includes(Number(data.autoResetTime)) ? Number(data.autoResetTime) : 0,
      options,
    };
  } catch (error) { console.warn('Could not load saved settings', error); return DEFAULT_SETTINGS; }
}
export function saveSettings(settings: AppSettings): boolean {
  try {
    const raw = JSON.stringify(settings);
    if (new Blob([raw]).size > MAX_STORED_JSON_BYTES) {
      console.warn('Saved settings exceed the safe localStorage payload size');
      return false;
    }
    localStorage.setItem(STORAGE_KEY, raw);
    return true;
  }
  catch (error) { console.warn('Could not save settings', error); return false; }
}
