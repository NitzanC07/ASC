// Record a maximum of 8 seconds and stop all microphone tracks on completion.
export type RecordingHandle = { stop: () => void; result: Promise<string> };
export async function startRecording(): Promise<RecordingHandle> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('ההקלטה אינה נתמכת בדפדפן זה');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  let recorder: MediaRecorder;
  try { recorder = new MediaRecorder(stream); }
  catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
  const chunks: Blob[] = [];
  let timeout: ReturnType<typeof setTimeout> | null = null;
  const result = new Promise<string>((resolve, reject) => {
    recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
    recorder.onerror = () => reject(new Error('ההקלטה נכשלה'));
    recorder.onstop = () => {
      if (timeout !== null) clearTimeout(timeout);
      stream.getTracks().forEach(track => track.stop());
      if (!chunks.length) { reject(new Error('לא התקבל קול בהקלטה')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('שמירת ההקלטה נכשלה'));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
    };
  });
  recorder.start();
  const stop = () => { if (recorder.state !== 'inactive') recorder.stop(); };
  timeout = setTimeout(stop, 8000);
  return { stop, result };
}
