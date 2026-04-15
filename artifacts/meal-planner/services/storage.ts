import AsyncStorage from "@react-native-async-storage/async-storage";
import { MealEntry, WaterEntry, WaterSettings, NotificationSettings } from "@/types";

const KEYS = {
  MEAL_PLAN: "@meal_planner/meal_plan",
  WATER_ENTRIES: "@meal_planner/water_entries",
  WATER_SETTINGS: "@meal_planner/water_settings",
  NOTIFICATION_SETTINGS: "@meal_planner/notification_settings",
};

export async function loadMealPlan(): Promise<MealEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.MEAL_PLAN);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveMealPlan(plan: MealEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.MEAL_PLAN, JSON.stringify(plan));
}

export async function loadWaterEntries(): Promise<WaterEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WATER_ENTRIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveWaterEntries(entries: WaterEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.WATER_ENTRIES, JSON.stringify(entries));
}

export async function loadWaterSettings(): Promise<WaterSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WATER_SETTINGS);
    return raw ? JSON.parse(raw) : { dailyGoalMl: 2000 };
  } catch {
    return { dailyGoalMl: 2000 };
  }
}

export async function saveWaterSettings(settings: WaterSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.WATER_SETTINGS, JSON.stringify(settings));
}

export async function loadNotificationSettings(): Promise<NotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTIFICATION_SETTINGS);
    return raw ? JSON.parse(raw) : { cookReminderMinutesBefore: 120, enabled: true };
  } catch {
    return { cookReminderMinutesBefore: 120, enabled: true };
  }
}

export async function saveNotificationSettings(settings: NotificationSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIFICATION_SETTINGS, JSON.stringify(settings));
}

export function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function todayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
