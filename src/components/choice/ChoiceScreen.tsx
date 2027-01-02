import { Volume2, RefreshCw } from "lucide-react";
import type { AppSettings, ChoiceIndex } from "../../types";
import { ChoiceCard } from "./ChoiceCard";
type Props = {
  settings: AppSettings;
  selected: ChoiceIndex | null;
  celebrationToken: number;
  onChoose: (idx: ChoiceIndex) => void;
  onReset: () => void;
  onReplay: () => void;
};
export function ChoiceScreen({
  settings,
  selected,
  celebrationToken,
  onChoose,
  onReset,
  onReplay,
}: Props) {
  return (
    <main className="choice-screen flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden">
      {settings.question.trim() && (
        <div className="w-full max-w-5xl text-center mb-4 sm:mb-8">
          <h1 className="question-banner text-2xl sm:text-4xl md:text-5xl font-black text-slate-800 tracking-tight leading-tight">
            {settings.question}
          </h1>
        </div>
      )}
      <div
        className={`w-full flex-1 max-h-[68vh] grid grid-cols-1 gap-6 sm:gap-10 items-stretch justify-center relative ${selected === null ? "max-w-6xl md:grid-cols-2" : "max-w-3xl"}`}
      >
        {([0, 1] as const)
          .filter((idx) => selected === null || idx === selected)
          .map((idx) => (
            <ChoiceCard
              key={idx}
              index={idx}
              option={settings.options[idx]}
              selected={idx === selected}
              locked={selected !== null}
              dark={settings.darkRoomMode}
              dwellTime={settings.dwellTime}
              celebrationToken={celebrationToken}
              onChoose={onChoose}
            />
          ))}
      </div>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {selected !== null
          ? `נבחרה אפשרות ${settings.options[selected].label}`
          : "בחרו אחת משתי האפשרויות"}
      </div>
      {selected !== null && (
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-4 z-30">
          <button
            type="button"
            onClick={onReplay}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-lg sm:text-xl shadow-lg"
          >
            <Volume2 size={24} />
            השמע שוב
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg sm:text-xl shadow-lg"
          >
            <RefreshCw size={24} />
            המשך לבחירה חדשה
          </button>
        </div>
      )}
      <div className="mt-4 text-center text-xs sm:text-sm opacity-60 font-medium">
        תומך במגע, מקשי חצים (ימין / שמאל), מקשים 1 / 2 ומתגים חיצוניים
      </div>
    </main>
  );
}
