import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { MealEntry, NotificationSettings } from "@/types";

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
  const [h, m] = timeStr.split(":").map(Number);
  return { hour: h ?? 0, minute: m ?? 0 };
}

export async function scheduleNotificationsForMeals(
  meals: MealEntry[],
  settings: NotificationSettings
): Promise<void> {
  if (Platform.OS === "web") return;
  if (!settings.enabled) return;

  await cancelAllScheduledNotifications();

  for (const meal of meals) {
    if (!meal.notificationEnabled) continue;

    const { hour, minute } = parseTime(meal.time);
    const dayOfWeek = meal.dayOfWeek + 1;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to eat!`,
        body: `${meal.name} — ${meal.time}`,
        data: { mealId: meal.id, type: "meal" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: dayOfWeek,
        hour,
        minute,
      },
    });

    if (meal.isCookDay) {
      const cookMinutesBeforeMs = settings.cookReminderMinutesBefore * 60 * 1000;
      const mealMs = hour * 60 * 60 * 1000 + minute * 60 * 1000;
      const cookMs = mealMs - cookMinutesBeforeMs;
      if (cookMs < 0) continue;
      const cookHour = Math.floor(cookMs / (60 * 60 * 1000));
      const cookMinute = Math.floor((cookMs % (60 * 60 * 1000)) / 60000);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Cooking reminder`,
          body: `Time to prepare ${meal.name}!`,
          data: { mealId: meal.id, type: "cook" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: dayOfWeek,
          hour: cookHour,
          minute: cookMinute,
        },
      });
    }
  }
}
