import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_SETTINGS } from "@/constants/settings";
import { useAuth } from "@/hooks/use-auth";
import type { AppSettings } from "@/types";

interface SettingsContextValue {
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);
const storageKey = (userId: string) => `settings:${userId}`;

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!user) {
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    AsyncStorage.getItem(storageKey(user.id))
      .then((raw) =>
        setSettings(raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS)
      )
      .catch(() => setSettings(DEFAULT_SETTINGS));
  }, [user?.id]);

  async function updateSettings(changes: Partial<AppSettings>) {
    if (!user) throw new Error("Belum masuk");
    const next = { ...settings, ...changes };
    await AsyncStorage.setItem(storageKey(user.id), JSON.stringify(next));
    setSettings(next);
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings harus di dalam SettingsProvider");
  return ctx;
}