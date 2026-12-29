import { emojis } from '../../data/emojis';
export function EmojiPicker({ selected, disabledByImage, onChange }: { selected: string; disabledByImage: boolean; onChange: (emoji: string) => void }) {
  return <div className="grid grid-cols-6 gap-1.5 bg-white p-2 rounded-xl border border-slate-200">{emojis.map((emoji, i) => <button type="button" key={i} onClick={() => onChange(emoji)} aria-label={`בחר ${emoji}`} aria-pressed={!disabledByImage && selected === emoji} className={`text-2xl p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer ${!disabledByImage && selected === emoji ? 'bg-indigo-100 ring-2 ring-indigo-500 scale-110' : ''}`}>{emoji}</button>)}</div>;
}
