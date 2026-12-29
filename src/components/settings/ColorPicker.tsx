import { colorThemes } from '../../data/colors';
import type { ColorKey } from '../../types';
export function ColorPicker({ selected, onChange }: { selected: ColorKey; onChange: (color: ColorKey) => void }) {
  return <div className="flex flex-wrap items-center gap-2">{(Object.entries(colorThemes) as [ColorKey, typeof colorThemes[ColorKey]][]).map(([key, theme]) => <button key={key} type="button" title={theme.name} aria-label={`צבע ${theme.name}`} aria-pressed={selected === key} onClick={() => onChange(key)} className={`w-9 h-9 rounded-full ${theme.swatch} transition-transform cursor-pointer ${selected === key ? 'ring-4 ring-offset-2 ring-slate-800 scale-110' : 'opacity-80 hover:opacity-100'}`} />)}</div>;
}
