export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface MealEntry {
  id: string;
  dayOfWeek: DayOfWeek;
  mealType: MealType;
  name: string;
  time: string;
  isCookDay: boolean;
  notes: string;
  notificationEnabled: boolean;
}

export type WeeklyPlan = MealEntry[];

export interface WaterEntry {
  id: string;
  date: string;
  amount: number;
}

export interface WaterSettings {
  dailyGoalMl: number;
}

export interface NotificationSettings {
  cookReminderMinutesBefore: number;
  enabled: boolean;
}

export const MEAL_TYPE_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_FULL_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const DEFAULT_MEAL_TIMES: Record<MealType, string> = {
  breakfast: "08:00",
  lunch: "13:00",
  dinner: "19:00",
  snack: "16:00",
};
