import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useMealPlan } from "@/context/MealPlanContext";
import {
  MealType,
  DayOfWeek,
  MEAL_TYPE_ORDER,
  MEAL_TYPE_LABELS,
  DAY_FULL_LABELS,
  DEFAULT_MEAL_TIMES,
} from "@/types";

export default function NewMealScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ day?: string; type?: string }>();
  const { addMeal } = useMealPlan();

  const initialDay = params.day != null ? (parseInt(params.day, 10) as DayOfWeek) : (new Date().getDay() as DayOfWeek);
  const initialType = (params.type as MealType) || "breakfast";

  const [name, setName] = useState("");
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(initialDay);
  const [selectedType, setSelectedType] = useState<MealType>(initialType);
  const [time, setTime] = useState(DEFAULT_MEAL_TIMES[initialType]);
  const [isCookDay, setIsCookDay] = useState(false);
  const [notes, setNotes] = useState("");
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleTypeChange = (type: MealType) => {
    setSelectedType(type);
    setTime(DEFAULT_MEAL_TIMES[type]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a meal name");
      return;
    }

    if (!/^\d{2}:\d{2}$/.test(time)) {
      Alert.alert("Invalid time", "Enter time as HH:MM (e.g. 08:30)");
      return;
    }

    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    await addMeal({
      dayOfWeek: selectedDay,
      mealType: selectedType,
      name: name.trim(),
      time,
      isCookDay,
      notes: notes.trim(),
      notificationEnabled,
    });

    router.back();
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 60 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          New meal
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius,
              opacity: pressed || saving ? 0.7 : 1,
            },
          ]}
        >
          <Text style={[styles.saveBtnText, { fontFamily: "Inter_600SemiBold" }]}>
            Save
          </Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Meal name
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Oatmeal with berries"
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
              borderRadius: colors.radius,
              fontFamily: "Inter_400Regular",
            },
          ]}
          placeholderTextColor={colors.mutedForeground}
          autoFocus
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Day
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {DAY_FULL_LABELS.map((label, i) => {
            const day = i as DayOfWeek;
            const isSelected = day === selectedDay;
            return (
              <Pressable
                key={i}
                onPress={() => setSelectedDay(day)}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderRadius: colors.radius / 2,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: 1,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[
                  styles.chipText,
                  {
                    color: isSelected ? colors.primaryForeground : colors.foreground,
                    fontFamily: isSelected ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}>
                  {label.substring(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Meal type
        </Text>
        <View style={styles.chipRow}>
          {MEAL_TYPE_ORDER.map((type) => {
            const isSelected = type === selectedType;
            return (
              <Pressable
                key={type}
                onPress={() => handleTypeChange(type)}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderRadius: colors.radius / 2,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: 1,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[
                  styles.chipText,
                  {
                    color: isSelected ? colors.primaryForeground : colors.foreground,
                    fontFamily: isSelected ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}>
                  {MEAL_TYPE_LABELS[type]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Time (HH:MM)
        </Text>
        <TextInput
          value={time}
          onChangeText={setTime}
          placeholder="08:00"
          keyboardType="numeric"
          maxLength={5}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
              borderRadius: colors.radius,
              fontFamily: "Inter_400Regular",
            },
          ]}
          placeholderTextColor={colors.mutedForeground}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Notes (optional)
        </Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Recipe link, prep notes..."
          multiline
          numberOfLines={3}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
              borderRadius: colors.radius,
              fontFamily: "Inter_400Regular",
            },
          ]}
          placeholderTextColor={colors.mutedForeground}
        />
      </View>

      <View style={[styles.toggleCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <MaterialCommunityIcons name="chef-hat" size={20} color={colors.cook} />
            <View>
              <Text style={[styles.toggleLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Cook day
              </Text>
              <Text style={[styles.toggleSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Mark this as a meal prep day
              </Text>
            </View>
          </View>
          <Switch
            value={isCookDay}
            onValueChange={setIsCookDay}
            trackColor={{ false: colors.border, true: colors.cookContainer }}
            thumbColor={isCookDay ? colors.cook : colors.mutedForeground}
          />
        </View>

        <View style={[styles.toggleDivider, { backgroundColor: colors.border }]} />

        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <MaterialCommunityIcons name="bell" size={20} color={colors.primary} />
            <View>
              <Text style={[styles.toggleLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Reminder
              </Text>
              <Text style={[styles.toggleSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Notify me at meal time
              </Text>
            </View>
          </View>
          <Switch
            value={notificationEnabled}
            onValueChange={setNotificationEnabled}
            trackColor={{ false: colors.border, true: colors.primaryContainer }}
            thumbColor={notificationEnabled ? colors.primary : colors.mutedForeground}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { padding: 4 },
  title: { fontSize: 22 },
  saveBtn: { paddingHorizontal: 18, paddingVertical: 10 },
  saveBtnText: { color: "#fff", fontSize: 15 },
  section: { gap: 10 },
  label: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  input: { height: 50, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  textArea: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, minHeight: 80, textAlignVertical: "top" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 14 },
  toggleCard: { borderWidth: 1, overflow: "hidden" },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, gap: 12 },
  toggleLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  toggleLabel: { fontSize: 15 },
  toggleSub: { fontSize: 12, marginTop: 2 },
  toggleDivider: { height: 1 },
});
