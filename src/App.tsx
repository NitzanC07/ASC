import { useCallback, useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Header } from "./components/ui/Header";
import { ChoiceScreen } from "./components/choice/ChoiceScreen";
import { TeacherSettings } from "./components/settings/TeacherSettings";
import { useChoice } from "./hooks/useChoice";
import { useKeyboard } from "./hooks/useKeyboard";
import { loadSettings, saveSettings } from "./services/storage";
import { playFeedback } from "./services/audioService";
import type { AppSettings } from "./types";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

interface SafariNavigator extends Navigator {
  standalone?: boolean;
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [warning, setWarning] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });
  const { selectedIndex, celebrationToken, choose, reset, replay } =
    useChoice(settings);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [isInstalled, setIsInstalled] = useState(
    window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as SafariNavigator).standalone === true,
  );

  useKeyboard(settingsOpen, selectedIndex, choose, reset);
  useEffect(() => {
    document.body.classList.toggle("dark-room", settings.darkRoomMode);
    return () => document.body.classList.remove("dark-room");
  }, [settings.darkRoomMode]);
  useEffect(() => {
    document.documentElement.classList.toggle("choice-lock", !settingsOpen);
    document.body.classList.toggle("choice-lock", !settingsOpen);
    return () => {
      document.documentElement.classList.remove("choice-lock");
      document.body.classList.remove("choice-lock");
    };
  }, [settingsOpen]);
  useEffect(() => {
    const updateConnection = () => setOffline(!navigator.onLine);
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);
  useEffect(() => {
    if (settingsOpen) return;

    const preventMultiTouch = (event: TouchEvent) => {
      if (event.touches.length > 1) event.preventDefault();
    };
    const preventGesture = (event: Event) => event.preventDefault();
    const preventWheelZoom = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) event.preventDefault();
    };
    const preventKeyboardZoom = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        ["+", "=", "-", "_", "0"].includes(event.key)
      ) {
        event.preventDefault();
      }
    };

    document.addEventListener("touchstart", preventMultiTouch, {
      passive: false,
    });
    document.addEventListener("touchmove", preventMultiTouch, {
      passive: false,
    });
    document.addEventListener("gesturestart", preventGesture, {
      passive: false,
    });
    document.addEventListener("gesturechange", preventGesture, {
      passive: false,
    });
    document.addEventListener("gestureend", preventGesture, { passive: false });
    document.addEventListener("wheel", preventWheelZoom, { passive: false });
    document.addEventListener("keydown", preventKeyboardZoom);

    return () => {
      document.removeEventListener("touchstart", preventMultiTouch);
      document.removeEventListener("touchmove", preventMultiTouch);
      document.removeEventListener("gesturestart", preventGesture);
      document.removeEventListener("gesturechange", preventGesture);
      document.removeEventListener("gestureend", preventGesture);
      document.removeEventListener("wheel", preventWheelZoom);
      document.removeEventListener("keydown", preventKeyboardZoom);
    };
  }, [settingsOpen]);
  const save = useCallback(
    (value: AppSettings) => {
      if (!saveSettings(value)) {
        setWarning(
          "לא ניתן לשמור הגדרות בדפדפן. הקובץ גדול מדי או שטח האחסון אזל.",
        );
        return;
      }
      setSettings(value);
      reset();
      setSettingsOpen(false);
      setWarning("");
    },
    [reset],
  );
  function toggleDark() {
    const updated = { ...settings, darkRoomMode: !settings.darkRoomMode };
    setSettings(updated);
    setWarning(saveSettings(updated) ? "" : "לא ניתן לשמור את ההגדרות בדפדפן.");
  }
  function doReplay() {
    if (selectedIndex === null) return;
    replay();
    playFeedback(
      selectedIndex,
      settings.options[selectedIndex],
      settings.feedbackSound,
    );
  }

  useEffect(() => {
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const updateInstalledState = () => {
      setIsInstalled(
        standaloneQuery.matches ||
          (navigator as SafariNavigator).standalone === true,
      );
    };

    function captureInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }

    function markAsInstalled() {
      setInstallPrompt(null);
      setIsInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", markAsInstalled);
    standaloneQuery.addEventListener("change", updateInstalledState);

    return () => {
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", markAsInstalled);
      standaloneQuery.removeEventListener("change", updateInstalledState);
    };
  }, []);

  async function installPwa() {
    if (!installPrompt) return;

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  }
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 transition-colors duration-300">
      <Header
        dark={settings.darkRoomMode}
        onSettings={() => setSettingsOpen(true)}
        onDarkChange={toggleDark}
        onReset={reset}
      />
      {offline && (
        <div
          role="status"
          className="bg-slate-800 text-white text-center p-2 font-bold"
        >
          אין חיבור לאינטרנט — האפליקציה פועלת במצב לא מקוון
        </div>
      )}
      {needRefresh && (
        <div
          role="alert"
          className="bg-indigo-700 text-white text-center p-3 font-bold flex items-center justify-center gap-3"
        >
          <span>גרסה חדשה זמינה.</span>
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="px-4 py-1.5 rounded-xl bg-white text-indigo-800"
          >
            עדכן עכשיו
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            className="px-4 py-1.5 rounded-xl border border-white"
          >
            לא עכשיו
          </button>
        </div>
      )}
      {warning && (
        <div
          role="alert"
          className="bg-amber-100 text-amber-900 text-center p-2 font-bold"
        >
          {warning}
        </div>
      )}
      <ChoiceScreen
        settings={settings}
        selected={selectedIndex}
        celebrationToken={celebrationToken}
        onChoose={choose}
        onReset={reset}
        onReplay={doReplay}
      />
      {settingsOpen && (
        <TeacherSettings
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSave={save}
          canInstall={installPrompt !== null}
          isInstalled={isInstalled}
          onInstall={installPwa}
        />
      )}
    </div>
  );
}
