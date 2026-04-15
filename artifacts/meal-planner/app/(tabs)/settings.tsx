import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useMealPlan } from "@/context/MealPlanContext";
import { NotificationSettings } from "@/types";
import {
  loadNotificationSettings,
  saveNotificationSettings,
} from "@/services/storage";
import {
  requestNotificationPermissions,
  cancelAllScheduledNotifications,
} from "@/services/notifications";

const COOK_REMINDER_OPTIONS = [
  { label: "30 min before", value: 30 },
  { label: "1 hour before", value: 60 },
  { label: "2 hours before", value: 120 },
  { label: "3 hours before", value: 180 },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { refreshSchedule } = useMealPlan();

  const [notifSettings, setNotifSettings] = useState<NotificationSettings>({
    cookReminderMinutesBefore: 120,
    enabled: true,
  });

  useEffect(() => {
    loadNotificationSettings().then(setNotifSettings);
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleToggleNotifications = async (value: boolean) => {
    const updated = { ...notifSettings, enabled: value };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);

    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          "Permission required",
          "Please enable notifications in your device settings to receive meal reminders."
        );
        const reverted = { ...updated, enabled: false };
        setNotifSettings(reverted);
        await saveNotificationSettings(reverted);
        return;
      }
      await refreshSchedule();
    } else {
      await cancelAllScheduledNotifications();
    }
  };

  const handleCookReminderChange = async (minutes: number) => {
    const updated = { ...notifSettings, cookReminderMinutesBefore: minutes };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);
    if (updated.enabled) {
      await refreshSchedule();
    }
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        Settings
      </Text>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          NOTIFICATIONS
        </Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons name="bell" size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Meal & cook reminders
              </Text>
            </View>
            <Switch
              value={notifSettings.enabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: colors.border, true: colors.primaryContainer }}
              thumbColor={notifSettings.enabled ? colors.primary : colors.mutedForeground}
            />
          </View>
        </View>
      </View>

      {notifSettings.enabled && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            COOK REMINDER
          </Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            {COOK_REMINDER_OPTIONS.map((opt, i) => (
              <Pressable
                key={opt.value}
                onPress={() => handleCookReminderChange(opt.value)}
                style={({ pressed }) => [
                  styles.optionRow,
                  i < COOK_REMINDER_OPTIONS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                  {opt.label}
                </Text>
                {notifSettings.cookReminderMinutesBefore === opt.value && (
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          HOME SCREEN WIDGETS
        </Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons name="widgets-outline" size={20} color={colors.mutedForeground} />
              <Text style={[styles.rowLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Widgets (next meal & water progress) are available in the production build. Install the app from the Play Store to enable them.
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          ABOUT
        </Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons name="silverware-fork-knife" size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Meal Planner
              </Text>
            </View>
            <Text style={[styles.version, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              v1.0.0
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons name="information-outline" size={20} color={colors.mutedForeground} />
              <Text style={[styles.rowLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Data stored locally on device
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 24 },
  title: { fontSize: 28 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 12, letterSpacing: 0.8 },
  card: { borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  rowLabel: { fontSize: 15, flex: 1 },
  optionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  version: { fontSize: 14 },
  divider: { height: 1 },
});
