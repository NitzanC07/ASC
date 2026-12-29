import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/ui/Header';
import { ChoiceScreen } from './components/choice/ChoiceScreen';
import { TeacherSettings } from './components/settings/TeacherSettings';
import { useChoice } from './hooks/useChoice';
import { useKeyboard } from './hooks/useKeyboard';
import { loadSettings, saveSettings } from './services/storage';
import { playFeedback } from './services/audioService';
import type { AppSettings } from './types';
export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [warning, setWarning] = useState('');
  const { selectedIndex, celebrationToken, choose, reset, replay } = useChoice(settings);
  useKeyboard(settingsOpen, selectedIndex, choose, reset);
  useEffect(() => { document.body.classList.toggle('dark-room', settings.darkRoomMode); return () => document.body.classList.remove('dark-room'); }, [settings.darkRoomMode]);
  const save = useCallback((value: AppSettings) => {
    setSettings(value); reset(); setSettingsOpen(false);
    setWarning(saveSettings(value) ? '' : 'לא ניתן לשמור הגדרות בדפדפן. ייתכן שנגמר שטח האחסון.');
  }, [reset]);
  function toggleDark() {
    const updated = { ...settings, darkRoomMode: !settings.darkRoomMode };
    setSettings(updated); setWarning(saveSettings(updated) ? '' : 'לא ניתן לשמור את ההגדרות בדפדפן.');
  }
  function doReplay() {
    if (selectedIndex === null) return;
    replay(); playFeedback(selectedIndex, settings.options[selectedIndex], settings.feedbackSound);
  }
  return <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-300">
    <Header dark={settings.darkRoomMode} onSettings={() => setSettingsOpen(true)} onDarkChange={toggleDark} onReset={reset}/>
    {warning && <div role="alert" className="bg-amber-100 text-amber-900 text-center p-2 font-bold">{warning}</div>}
    <ChoiceScreen settings={settings} selected={selectedIndex} celebrationToken={celebrationToken} onChoose={choose} onReset={reset} onReplay={doReplay}/>
    {settingsOpen && <TeacherSettings settings={settings} onClose={() => setSettingsOpen(false)} onSave={save}/>}
  </div>;
}
