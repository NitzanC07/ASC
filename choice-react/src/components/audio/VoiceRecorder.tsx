import { useEffect, useRef, useState } from 'react';
import { Mic, Play, Trash2 } from 'lucide-react';
import { startRecording, type RecordingHandle } from '../../services/recordingService';
type Props = { audio: string | null; onChange: (audio: string | null) => void; onBusy: (busy: boolean) => void };
export function VoiceRecorder({ audio, onChange, onBusy }: Props) {
  const [active, setActive] = useState(false); const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const handle = useRef<RecordingHandle | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; handle.current?.stop(); }; }, []);
  async function toggleRecording() {
    if (handle.current) { handle.current.stop(); return; }
    setError(''); setProcessing(true); onBusy(true);
    try {
      const recording = await startRecording();
      if (!mounted.current) { recording.stop(); return; }
      handle.current = recording; setActive(true); setProcessing(false);
      try {
        const result = await recording.result;
        if (mounted.current) onChange(result);
      } catch (err) { if (mounted.current) setError(err instanceof Error ? err.message : 'ההקלטה נכשלה'); }
      finally { handle.current = null; if (mounted.current) { setActive(false); setProcessing(false); onBusy(false); } }
    } catch { if (mounted.current) { setError('לא ניתן לגשת למיקרופון. יש לאשר את ההרשאה.'); setActive(false); setProcessing(false); onBusy(false); } }
  }
  return <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-2">
    <label className="block text-sm font-bold text-slate-700">הקלטה קולית אישית של המורה:</label>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={processing} onClick={() => void toggleRecording()} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-white text-sm font-bold shadow-sm ${active ? 'bg-red-800 animate-pulse' : 'bg-rose-600 hover:bg-rose-700'}`}><Mic size={16}/>{processing ? 'מעבד הקלטה...' : active ? 'עצור הקלטה ⏹' : 'הקלט קול'}</button>
      {audio && !active && <><button type="button" onClick={() => void new Audio(audio).play().catch(console.warn)} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-sm font-bold"><Play size={16}/>האזן</button>
      <button type="button" onClick={() => onChange(null)} className="px-2.5 py-2 rounded-xl bg-slate-100 text-slate-600" title="מחק הקלטה" aria-label="מחק הקלטה"><Trash2 size={16}/></button></>}
    </div>
    <p role="status" className={`text-xs ${error ? 'text-amber-700 font-bold' : active ? 'text-rose-600 font-bold' : audio ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>{error || (active ? '🔴 מקליט כעת... (עד 8 שניות)' : audio ? '✅ נשמרה הקלטה אישית של המורה' : 'לא נשמרה הקלטה (יושמע קול אוטומטי)')}</p>
  </div>;
}
