import { Settings, Moon, RotateCcw } from 'lucide-react';
type Props = { dark: boolean; onSettings: () => void; onDarkChange: () => void; onReset: () => void };
export function Header({ dark, onSettings, onDarkChange, onReset }: Props) {
  return <header className="header-bar w-full bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between z-30 shadow-sm gap-2">
    <div className="flex items-center gap-2 sm:gap-3">
      <button type="button" onClick={onSettings} className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm sm:text-base shadow-md"><Settings size={20}/><span>הגדרות למורה</span></button>
      <button type="button" onClick={onDarkChange} className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-amber-300 font-bold text-sm sm:text-base shadow-md" aria-label={dark ? 'מצב רגיל' : 'חדר חושך'}><Moon size={20}/><span className="hidden sm:inline">{dark ? 'מצב רגיל' : 'חדר חושך'}</span></button>
    </div>
    <span className="text-xs font-bold tracking-wider text-slate-400 hidden md:block">כלי תקשורת ובחירה • חינוך מיוחד</span>
    <button type="button" onClick={onReset} className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md"><RotateCcw size={20}/><span>בחירה חדשה</span></button>
  </header>;
}
