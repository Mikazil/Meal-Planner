import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { MealEntry, DayOfWeek, MealType, DEFAULT_MEAL_TIMES } from "@/types";
import {
  loadMealPlan,
  saveMealPlan,
  generateId,
  loadNotificationSettings,
} from "@/services/storage";
import { scheduleNotificationsForMeals, requestNotificationPermissions } from "@/services/notifications";

interface MealPlanContextValue {
  meals: MealEntry[];
  loading: boolean;
  addMeal: (meal: Omit<MealEntry, "id">) => Promise<void>;
  updateMeal: (id: string, updates: Partial<MealEntry>) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  getMealsForDay: (day: DayOfWeek) => MealEntry[];
  getMealsForDayAndType: (day: DayOfWeek, type: MealType) => MealEntry[];
  getNextMeal: () => MealEntry | null;
  isTodayCookDay: () => boolean;
  refreshSchedule: () => Promise<void>;
}

const MealPlanContext = createContext<MealPlanContextValue | null>(null);

export function MealPlanProvider({ children }: { children: React.ReactNode }) {
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMealPlan().then((data) => {
      setMeals(data);
      setLoading(false);
    });
    requestNotificationPermissions();
  }, []);

  const persist = useCallback(async (updated: MealEntry[]) => {
    setMeals(updated);
    await saveMealPlan(updated);
    const notifSettings = await loadNotificationSettings();
    await scheduleNotificationsForMeals(updated, notifSettings);
  }, []);

  const addMeal = useCallback(async (meal: Omit<MealEntry, "id">) => {
    const newMeal: MealEntry = { ...meal, id: generateId() };
    await persist([...meals, newMeal]);
  }, [meals, persist]);

  const updateMeal = useCallback(async (id: string, updates: Partial<MealEntry>) => {
    const updated = meals.map((m) => m.id === id ? { ...m, ...updates } : m);
    await persist(updated);
  }, [meals, persist]);

  const deleteMeal = useCallback(async (id: string) => {
    const updated = meals.filter((m) => m.id !== id);
    await persist(updated);
  }, [meals, persist]);

  const getMealsForDay = useCallback((day: DayOfWeek) => {
    return meals.filter((m) => m.dayOfWeek === day);
  }, [meals]);

  const getMealsForDayAndType = useCallback((day: DayOfWeek, type: MealType) => {
    return meals.filter((m) => m.dayOfWeek === day && m.mealType === type);
  }, [meals]);

  const getNextMeal = useCallback((): MealEntry | null => {
    const now = new Date();
    const currentDay = now.getDay() as DayOfWeek;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const sortedMeals = [...meals].sort((a, b) => {
      const [ah, am] = a.time.split(":").map(Number);
      const [bh, bm] = b.time.split(":").map(Number);
      const aMin = (((a.dayOfWeek - currentDay + 7) % 7) * 1440) + ((ah ?? 0) * 60 + (am ?? 0));
      const bMin = (((b.dayOfWeek - currentDay + 7) % 7) * 1440) + ((bh ?? 0) * 60 + (bm ?? 0));
      return aMin - bMin;
    });

    for (const meal of sortedMeals) {
      const [h, m] = meal.time.split(":").map(Number);
      const mealMinutes = (h ?? 0) * 60 + (m ?? 0);
      if (meal.dayOfWeek === currentDay && mealMinutes > currentMinutes) {
        return meal;
      }
      if (meal.dayOfWeek !== currentDay) {
        return meal;
      }
    }
    return sortedMeals[0] ?? null;
  }, [meals]);

  const isTodayCookDay = useCallback(() => {
    const today = new Date().getDay() as DayOfWeek;
    return meals.some((m) => m.dayOfWeek === today && m.isCookDay);
  }, [meals]);

  const refreshSchedule = useCallback(async () => {
    const notifSettings = await loadNotificationSettings();
    await scheduleNotificationsForMeals(meals, notifSettings);
  }, [meals]);

  return (
    <MealPlanContext.Provider value={{
      meals,
      loading,
      addMeal,
      updateMeal,
      deleteMeal,
      getMealsForDay,
      getMealsForDayAndType,
      getNextMeal,
      isTodayCookDay,
      refreshSchedule,
    }}>
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error("useMealPlan must be used within MealPlanProvider");
  return ctx;
}

export { DEFAULT_MEAL_TIMES };
