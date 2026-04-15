import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { WaterEntry, WaterSettings } from "@/types";
import {
  loadWaterEntries,
  saveWaterEntries,
  loadWaterSettings,
  saveWaterSettings,
  generateId,
  todayDateString,
} from "@/services/storage";

interface WaterContextValue {
  entries: WaterEntry[];
  settings: WaterSettings;
  loading: boolean;
  todayTotalMl: number;
  todayProgress: number;
  addWater: (amountMl: number) => Promise<void>;
  removeLastEntry: () => Promise<void>;
  updateDailyGoal: (ml: number) => Promise<void>;
  getTodayEntries: () => WaterEntry[];
}

const WaterContext = createContext<WaterContextValue | null>(null);

export function WaterProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [settings, setSettings] = useState<WaterSettings>({ dailyGoalMl: 2000 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loadWaterEntries(), loadWaterSettings()]).then(([e, s]) => {
      setEntries(e);
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const getTodayEntries = useCallback(() => {
    const today = todayDateString();
    return entries.filter((e) => e.date === today);
  }, [entries]);

  const todayTotalMl = getTodayEntries().reduce((sum, e) => sum + e.amount, 0);
  const todayProgress = Math.min(todayTotalMl / settings.dailyGoalMl, 1);

  const addWater = useCallback(async (amountMl: number) => {
    const newEntry: WaterEntry = {
      id: generateId(),
      date: todayDateString(),
      amount: amountMl,
    };
    const updated = [...entries, newEntry];
    setEntries(updated);
    await saveWaterEntries(updated);
  }, [entries]);

  const removeLastEntry = useCallback(async () => {
    const today = todayDateString();
    const todayEntries = entries.filter((e) => e.date === today);
    if (todayEntries.length === 0) return;
    const lastId = todayEntries[todayEntries.length - 1]?.id;
    const updated = entries.filter((e) => e.id !== lastId);
    setEntries(updated);
    await saveWaterEntries(updated);
  }, [entries]);

  const updateDailyGoal = useCallback(async (ml: number) => {
    const updated: WaterSettings = { dailyGoalMl: ml };
    setSettings(updated);
    await saveWaterSettings(updated);
  }, []);

  return (
    <WaterContext.Provider value={{
      entries,
      settings,
      loading,
      todayTotalMl,
      todayProgress,
      addWater,
      removeLastEntry,
      updateDailyGoal,
      getTodayEntries,
    }}>
      {children}
    </WaterContext.Provider>
  );
}

export function useWater() {
  const ctx = useContext(WaterContext);
  if (!ctx) throw new Error("useWater must be used within WaterProvider");
  return ctx;
}
