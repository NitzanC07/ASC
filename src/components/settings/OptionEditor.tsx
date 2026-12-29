import { ImagePlus } from 'lucide-react';
import type { ChoiceOption, ColorKey } from '../../types';
import { resizeImage } from '../../services/imageService';
import { EmojiPicker } from './EmojiPicker';
import { ColorPicker } from './ColorPicker';
import { VoiceRecorder } from '../audio/VoiceRecorder';
type Props = { index: 0 | 1; option: ChoiceOption; onChange: (option: ChoiceOption) => void; onBusy: (busy: boolean) => void };
export function OptionEditor({ index, option, onChange, onBusy }: Props) {
  const update = (patch: Partial<ChoiceOption>) => onChange({ ...option, ...patch });
  const num = index + 1;
  return <section className={`p-4 rounded-2xl border-2 space-y-4 ${index === 0 ? 'border-indigo-200 bg-indigo-50/40' : 'border-amber-200 bg-amber-50/40'}`}>
    <h3 className={`font-black text-lg border-b pb-2 ${index === 0 ? 'text-indigo-900 border-indigo-200' : 'text-amber-900 border-amber-200'}`}>אפשרות {num} (צד {index === 0 ? 'ימין' : 'שמאל'})</h3>
    <div><label htmlFor={`label-${num}`} className="block text-sm font-bold text-slate-700 mb-1">טקסט הכרטיס:</label><input id={`label-${num}`} type="text" value={option.label} onChange={e => update({ label: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-lg font-bold bg-white"/></div>
    <VoiceRecorder audio={option.audio} onChange={audio => update({ audio })} onBusy={onBusy}/>
    <div><p className="block text-sm font-bold text-slate-700 mb-1">בחר סמל / אימוג'י:</p><EmojiPicker selected={option.emoji} disabledByImage={Boolean(option.image)} onChange={emoji => update({ emoji, image: null })}/></div>
    <div><p className="block text-sm font-bold text-slate-700 mb-1">או העלה תמונה אישית מהמכשיר:</p>
      <div className="flex items-center gap-2"><label htmlFor={`upload-${num}`} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 cursor-pointer text-sm font-bold text-slate-700"><ImagePlus size={16}/>בחר / צלם תמונה<input id={`upload-${num}`} type="file" accept="image/*" className="sr-only" onChange={async e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; onBusy(true); try { update({ image: await resizeImage(file) }); } catch (err) { alert(err instanceof Error ? err.message : 'העלאת התמונה נכשלה'); } finally { onBusy(false); } }}/></label>
      {option.image && <button type="button" onClick={() => update({ image: null })} className="px-3 py-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 text-xs font-bold">הסר תמונה</button>}</div>
    </div>
    <div><p className="block text-sm font-bold text-slate-700 mb-1">צבע רקע ומסגרת:</p><ColorPicker selected={option.color} onChange={(color: ColorKey) => update({ color })}/></div>
  </section>;
}
