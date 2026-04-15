import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { MealEntry, DayOfWeek, NotificationSettings } from "@/types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function cancelAllScheduledNotifications(): Promise<void> {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

function parseTime(timeStr: string): { hour: number; minute: number } {
  const parts = timeStr.split(":");
  const hour = parseInt(parts[0] ?? "0", 10);
  const minute = parseInt(parts[1] ?? "0", 10);
  return { hour: isNaN(hour) ? 0 : hour, minute: isNaN(minute) ? 0 : minute };
}

function timeToMinutes(timeStr: string): number {
  const { hour, minute } = parseTime(timeStr);
  return hour * 60 + minute;
}

export async function scheduleNotificationsForMeals(
  meals: MealEntry[],
  settings: NotificationSettings
): Promise<void> {
  if (Platform.OS === "web") return;

  await cancelAllScheduledNotifications();

  if (!settings.enabled) return;

  for (const meal of meals) {
    if (!meal.notificationEnabled) continue;

    const { hour, minute } = parseTime(meal.time);
    const weekday = meal.dayOfWeek + 1;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time to eat!",
        body: `${meal.name} — ${meal.time}`,
        data: { mealId: meal.id, type: "meal" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour,
        minute,
      },
    });
  }

  const days: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];
  for (const day of days) {
    const cookMealsThisDay = meals.filter(
      (m) => m.dayOfWeek === day && m.isCookDay && m.notificationEnabled
    );

    if (cookMealsThisDay.length === 0) continue;

    const earliestMeal = cookMealsThisDay.reduce((best, m) =>
      timeToMinutes(m.time) < timeToMinutes(best.time) ? m : best
    );

    const mealMinutes = timeToMinutes(earliestMeal.time);
    const cookMinutes = mealMinutes - settings.cookReminderMinutesBefore;
    if (cookMinutes < 0) continue;

    const cookHour = Math.floor(cookMinutes / 60);
    const cookMinute = cookMinutes % 60;
    const weekday = day + 1;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Cooking reminder",
        body: `Time to prepare ${earliestMeal.name}!`,
        data: { mealId: earliestMeal.id, type: "cook" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: cookHour,
        minute: cookMinute,
      },
    });
  }
}
