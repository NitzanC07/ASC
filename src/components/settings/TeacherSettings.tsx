import { useEffect, useRef, useState } from "react";
import {
  Accessibility,
  Download,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type {
  AppSettings,
  ChoiceIndex,
  ChoiceOption,
  ChoicePair,
  FeedbackSound,
} from "../../types";
import { OptionEditor } from "./OptionEditor";
import { presets } from "../../data/presets";
type Props = {
  settings: AppSettings;
  onClose: () => void;
  onSave: (settings: AppSettings) => void;
  canInstall: boolean;
  isInstalled: boolean;
  onInstall: () => Promise<void>;
};
function cloneSettings(settings: AppSettings): AppSettings {
  return {
    ...settings,
    options: [{ ...settings.options[0] }, { ...settings.options[1] }],
  };
}
export function TeacherSettings({
  settings,
  onClose,
  onSave,
  canInstall,
  isInstalled,
  onInstall,
}: Props) {
  const [draft, setDraft] = useState<AppSettings>(() =>
    cloneSettings(settings),
  );
  const [busy, setBusy] = useState([false, false]);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installInstructions, setInstallInstructions] = useState("");

  const isIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const dialog = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyRef.current) {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialog.current) return;
      const focusable = Array.from(
        dialog.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) {
        e.preventDefault();
        dialog.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);
  function changeOption(index: ChoiceIndex, option: ChoiceOption) {
    setDraft((prev) => ({
      ...prev,
      options: prev.options.map((old, i) =>
        i === index ? option : old,
      ) as ChoicePair,
    }));
  }
  const savingDisabled = busy.some(Boolean);

  async function handleInstall() {
    if (isInstalled) return;

    if (canInstall) {
      setInstalling(true);
      setInstallInstructions("");
      try {
        await onInstall();
      } finally {
        setInstalling(false);
      }
      return;
    }

    if (isIos) {
      setShowIosInstructions(true);
      setInstallInstructions("");
      return;
    }

    setInstallInstructions(
      "אם האפשרות אינה מופיעה בדפדפן, פתחו את תפריט הדפדפן ובחרו באפשרות התקנה או הוספה למסך הבית.",
    );
  }

  function setOptionBusy(index: ChoiceIndex, value: boolean) {
    setBusy((prev) => {
      const next = prev.map((b, i) => (i === index ? value : b)) as [
        boolean,
        boolean,
      ];
      busyRef.current = next.some(Boolean);
      return next;
    });
  }
  function save() {
    if (savingDisabled) return;
    onSave({
      ...draft,
      question: draft.question.trim(),
      options: [
        {
          ...draft.options[0],
          label: draft.options[0].label.trim() || "אפשרות 1",
        },
        {
          ...draft.options[1],
          label: draft.options[1].label.trim() || "אפשרות 2",
        },
      ],
    });
  }
  return (
    <div
      className="settings-dialog fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !savingDisabled) onClose();
      }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
        className="relative bg-white text-slate-900 w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 focus:outline-none"
      >
        <div className="px-6 py-4 bg-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={24} />
            <h2 id="settings-title" className="text-xl sm:text-2xl font-black">
              הגדרות והתאמה אישית למורה
            </h2>
          </div>
          <button
            type="button"
            disabled={savingDisabled}
            onClick={onClose}
            title="סגור"
            aria-label="סגור"
            className="p-2 rounded-xl hover:bg-indigo-500 disabled:opacity-50"
          >
            <X size={24} />
          </button>
        </div>
        <div className="settings-dialog-content p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          <section className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <h3 className="text-base font-black text-slate-800 mb-3 flex items-center gap-2">
              <Sparkles size={20} className="text-indigo-600" />
              תבניות מוכנות לשיעור (לחיצה מהירה):
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {presets.map((preset) => (
                <button
                  type="button"
                  key={preset.title}
                  disabled={savingDisabled}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      question: preset.question,
                      options: [
                        { ...preset.options[0] },
                        { ...preset.options[1] },
                      ],
                    }))
                  }
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-center shadow-sm"
                >
                  <span className="text-xl mb-1">
                    {preset.options[0].emoji} / {preset.options[1].emoji}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {preset.title}
                  </span>
                </button>
              ))}
            </div>
          </section>
          <div>
            <label
              htmlFor="question"
              className="block text-sm font-bold text-slate-700 mb-1.5"
            >
              שאלת הבחירה בראש המסך (ניתן להשאיר ריק):
            </label>
            <input
              id="question"
              type="text"
              placeholder="לדוגמה: איזה כלי נגינה נבחר?"
              value={draft.question}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, question: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-lg font-bold"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {([0, 1] as const).map((index) => (
              <OptionEditor
                key={index}
                index={index}
                option={draft.options[index]}
                onChange={(option) => changeOption(index, option)}
                onBusy={(v) => setOptionBusy(index, v)}
              />
            ))}
          </div>
          <section className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
              <Accessibility size={20} className="text-indigo-600" />
              נגישות, תאורה ומשוב חושי:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="feedback"
                  className="block text-sm font-bold text-slate-700 mb-1"
                >
                  סוג משוב קולי:
                </label>
                <select
                  id="feedback"
                  value={draft.feedbackSound}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      feedbackSound: e.target.value as FeedbackSound,
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value="both">הקלטת מורה / הקראה + צליל נגינה</option>
                  <option value="tts">הקלטת מורה / הקראה בלבד</option>
                  <option value="chime">צליל מוזיקלי נעים בלבד</option>
                  <option value="silent">
                    ללא צליל (חזותי בלבד - לנגינה חיה)
                  </option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="dwell"
                  className="block text-sm font-bold text-slate-700 mb-1"
                >
                  השהיית לחיצה (מניעת לחיצה מקרית):
                </label>
                <select
                  id="dwell"
                  value={draft.dwellTime}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      dwellTime: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value={0}>לחיצה מיידית (ללא השהיה)</option>
                  <option value={800}>0.8 שניות (השהיה קצרה)</option>
                  <option value={1500}>1.5 שניות (השהיה בינונית)</option>
                  <option value={2500}>2.5 שניות (השהיה ארוכה)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="autoreset"
                  className="block text-sm font-bold text-slate-700 mb-1"
                >
                  איפוס אוטומטי לאחר בחירה:
                </label>
                <select
                  id="autoreset"
                  value={draft.autoResetTime}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      autoResetTime: Number(e.target.value),
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value={0}>ידני (המורה לוחץ "בחירה חדשה")</option>
                  <option value={5000}>אחרי 5 שניות</option>
                  <option value={10000}>אחרי 10 שניות</option>
                </select>
              </div>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-slate-200 gap-3">
              <div>
                <span className="font-bold text-slate-800 block">
                  מצב חדר חושך / ניגודיות גבוהה (Snoezelen)
                </span>
                <span className="text-xs text-slate-500">
                  רקע שחור מוחלט ומסגרות זוהרות להפחתת עומס חזותי
                </span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.darkRoomMode}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      darkRoomMode: e.target.checked,
                    }))
                  }
                  className="w-6 h-6 accent-indigo-600"
                  aria-label="מצב חדר חושך"
                />
              </label>
            </div>
          </section>
          <section className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
              התקנת האפליקציה במכשיר (PWA):
            </h3>
            {isInstalled ? (
            <span className="px-3 py-2 text-sm font-bold text-emerald-700 sm:ml-auto">
              האפליקציה מותקנת בטלפון
            </span>
          ) : (
            <button
              type="button"
              disabled={savingDisabled || installing}
              onClick={() => void handleInstall()}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-indigo-300 bg-white text-indigo-700 font-bold hover:bg-indigo-50 disabled:opacity-50 sm:ml-auto"
            >
              <Download size={20} />
              {installing ? "פותח התקנה..." : "התקנת האפליקציה"}
            </button>
          )}
          {(showIosInstructions || installInstructions) && (
            <div
              role="status"
              aria-live="polite"
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white"
            >
              {showIosInstructions
                ? "ב-Safari: הקש על “שתף” ← “הוסף למסך הבית”."
                : installInstructions}
            </div>
          )}
          </section>
        </div>
        <div className="px-4 sm:px-6 py-4 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-3">
          <button
            type="button"
            disabled={savingDisabled || installing}
            onClick={save}
            className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg shadow-lg disabled:opacity-50"
          >
            {savingDisabled ? "מסיים עיבוד..." : "שמור והתחל בפעילות"}
          </button>
        </div>
      </div>
    </div>
  );
}
