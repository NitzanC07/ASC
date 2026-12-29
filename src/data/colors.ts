import type { ColorKey } from '../types';
// Full, literal class strings ensure Tailwind can detect every utility at build time.
export const colorThemes: Record<ColorKey, { name: string; swatch: string; light: string; dark: string }> = {
  blue: { name: 'כחול', swatch: 'bg-blue-500', light: 'bg-blue-50 border-blue-500 text-blue-950 hover:bg-blue-100', dark: 'bg-black border-cyan-400 text-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.25)]' },
  yellow: { name: 'צהוב', swatch: 'bg-amber-400', light: 'bg-amber-50 border-amber-500 text-amber-950 hover:bg-amber-100', dark: 'bg-black border-yellow-400 text-yellow-300 shadow-[0_0_25px_rgba(250,204,21,0.25)]' },
  green: { name: 'ירוק', swatch: 'bg-emerald-500', light: 'bg-emerald-50 border-emerald-500 text-emerald-950 hover:bg-emerald-100', dark: 'bg-black border-emerald-400 text-emerald-300 shadow-[0_0_25px_rgba(52,211,153,0.25)]' },
  red: { name: 'אדום', swatch: 'bg-rose-500', light: 'bg-rose-50 border-rose-500 text-rose-950 hover:bg-rose-100', dark: 'bg-black border-rose-400 text-rose-300 shadow-[0_0_25px_rgba(251,113,133,0.25)]' },
  purple: { name: 'סגול', swatch: 'bg-purple-500', light: 'bg-purple-50 border-purple-500 text-purple-950 hover:bg-purple-100', dark: 'bg-black border-fuchsia-400 text-fuchsia-300 shadow-[0_0_25px_rgba(232,121,249,0.25)]' },
};
