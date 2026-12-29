import type { LessonPreset } from '../types';
export const presets: LessonPreset[] = [
  { title: 'כלי נגינה', question: 'איזה כלי נגינה נבחר?', options: [{ label: 'גיטרה', emoji: '🎸', color: 'blue', image: null, audio: null }, { label: 'תוף', emoji: '🥁', color: 'yellow', image: null, audio: null }] },
  { title: 'כן / לא', question: 'מה התשובה שלך?', options: [{ label: 'כן', emoji: '✅', color: 'green', image: null, audio: null }, { label: 'לא', emoji: '❌', color: 'red', image: null, audio: null }] },
  { title: 'עוד / מספיק', question: 'נמשיך לנגן?', options: [{ label: 'עוד', emoji: '➕', color: 'blue', image: null, audio: null }, { label: 'מספיק', emoji: '✋', color: 'yellow', image: null, audio: null }] },
  { title: 'שיר שמח / שקט', question: 'איזה שיר נשיר עכשיו?', options: [{ label: 'שיר שמח', emoji: '☀️', color: 'yellow', image: null, audio: null }, { label: 'שיר שקט', emoji: '🌙', color: 'purple', image: null, audio: null }] },
  { title: 'גירוי חושי', question: 'איזו תחושה נבחר?', options: [{ label: 'אור צבעוני', emoji: '🌈', color: 'purple', image: null, audio: null }, { label: 'מגע רך', emoji: '🌸', color: 'green', image: null, audio: null }] },
];
