import React, { useState, useEffect } from "react";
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
} from "@/types";

export default function MealDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meals, updateMeal, deleteMeal } = useMealPlan();

  const meal = meals.find((m) => m.id === id);

  const [name, setName] = useState(meal?.name ?? "");
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(meal?.dayOfWeek ?? 0);
  const [selectedType, setSelectedType] = useState<MealType>(meal?.mealType ?? "breakfast");
  const [time, setTime] = useState(meal?.time ?? "08:00");
  const [isCookDay, setIsCookDay] = useState(meal?.isCookDay ?? false);
  const [notes, setNotes] = useState(meal?.notes ?? "");
  const [notificationEnabled, setNotificationEnabled] = useState(meal?.notificationEnabled ?? true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (meal) {
      setName(meal.name);
      setSelectedDay(meal.dayOfWeek);
      setSelectedType(meal.mealType);
      setTime(meal.time);
      setIsCookDay(meal.isCookDay);
      setNotes(meal.notes);
      setNotificationEnabled(meal.notificationEnabled);
    }
  }, [meal?.id]);

  if (!meal) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Meal not found</Text>
      </View>
    );
  }

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a meal name");
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(time)) {
      Alert.alert("Invalid time", "Enter time as HH:MM");
      return;
    }
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateMeal(id, {
      dayOfWeek: selectedDay,
      mealType: selectedType,
      name: name.trim(),
      time,
      isCookDay,
      notes: notes.trim(),
      notificationEnabled,
    });
    setEditing(false);
    setSaving(false);
  };

  const handleDelete = () => {
    Alert.alert("Delete meal", `Remove "${meal.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteMeal(id);
          router.back();
        },
      },
    ]);
  };

  if (!editing) {
    return (
      <ScrollView
        style={[styles.root, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 60 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable onPress={() => setEditing(true)} style={styles.iconBtn}>
              <MaterialCommunityIcons name="pencil" size={22} color={colors.primary} />
            </Pressable>
            <Pressable onPress={handleDelete} style={styles.iconBtn}>
              <MaterialCommunityIcons name="trash-can-outline" size={22} color={colors.destructive} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.detailCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.mealName, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {meal.name}
          </Text>

          <View style={styles.metaRow}>
            <View style={[styles.metaBadge, { backgroundColor: colors.primaryContainer, borderRadius: colors.radius / 2 }]}>
              <MaterialCommunityIcons name="calendar" size={14} color={colors.primary} />
              <Text style={[styles.metaText, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                {DAY_FULL_LABELS[meal.dayOfWeek]}
              </Text>
            </View>
            <View style={[styles.metaBadge, { backgroundColor: colors.secondaryContainer, borderRadius: colors.radius / 2 }]}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={colors.secondary} />
              <Text style={[styles.metaText, { color: colors.secondary, fontFamily: "Inter_500Medium" }]}>
                {meal.time}
              </Text>
            </View>
            <View style={[styles.metaBadge, { backgroundColor: colors.muted, borderRadius: colors.radius / 2 }]}>
              <Text style={[styles.metaText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                {MEAL_TYPE_LABELS[meal.mealType]}
              </Text>
            </View>
          </View>

          {meal.isCookDay && (
            <View style={[styles.cookRow, { backgroundColor: colors.cookContainer, borderRadius: colors.radius / 2 }]}>
              <MaterialCommunityIcons name="chef-hat" size={18} color={colors.cook} />
              <Text style={[styles.cookText, { color: colors.cook, fontFamily: "Inter_600SemiBold" }]}>
                Cook day — prepare this meal in advance
              </Text>
            </View>
          )}

          {meal.notificationEnabled && (
            <View style={styles.notifRow}>
              <MaterialCommunityIcons name="bell-check" size={16} color={colors.primary} />
              <Text style={[styles.notifText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Reminder set for {meal.time}
              </Text>
            </View>
          )}

          {meal.notes ? (
            <View style={styles.notesSection}>
              <Text style={[styles.notesLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                Notes
              </Text>
              <Text style={[styles.notesText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                {meal.notes}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    );
  }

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
        <Pressable onPress={() => setEditing(false)} style={styles.backBtn}>
          <MaterialCommunityIcons name="close" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.editTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>Edit meal</Text>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: pressed || saving ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.saveBtnText, { fontFamily: "Inter_600SemiBold" }]}>Save</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius, fontFamily: "Inter_400Regular" }]}
          placeholderTextColor={colors.mutedForeground}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Day</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {DAY_FULL_LABELS.map((label, i) => {
            const day = i as DayOfWeek;
            const isSelected = day === selectedDay;
            return (
              <Pressable
                key={i}
                onPress={() => setSelectedDay(day)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderRadius: colors.radius / 2,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: isSelected ? colors.primaryForeground : colors.foreground, fontFamily: isSelected ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
                  {label.substring(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Meal type</Text>
        <View style={styles.chipRow}>
          {MEAL_TYPE_ORDER.map((type) => {
            const isSelected = type === selectedType;
            return (
              <Pressable
                key={type}
                onPress={() => setSelectedType(type)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderRadius: colors.radius / 2,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: isSelected ? colors.primaryForeground : colors.foreground, fontFamily: isSelected ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
                  {MEAL_TYPE_LABELS[type]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Time (HH:MM)</Text>
        <TextInput
          value={time}
          onChangeText={setTime}
          keyboardType="numeric"
          maxLength={5}
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius, fontFamily: "Inter_400Regular" }]}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius, fontFamily: "Inter_400Regular" }]}
          placeholderTextColor={colors.mutedForeground}
        />
      </View>

      <View style={[styles.toggleCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <MaterialCommunityIcons name="chef-hat" size={20} color={colors.cook} />
            <Text style={[styles.toggleLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Cook day</Text>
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
            <Text style={[styles.toggleLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Reminder</Text>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 16, gap: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { padding: 4 },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: { padding: 8 },
  detailCard: { borderWidth: 1, padding: 20, gap: 14 },
  mealName: { fontSize: 26 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metaBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  metaText: { fontSize: 13 },
  cookRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12 },
  cookText: { fontSize: 14, flex: 1 },
  notifRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  notifText: { fontSize: 13 },
  notesSection: { gap: 6 },
  notesLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  notesText: { fontSize: 15, lineHeight: 22 },
  editTitle: { fontSize: 20 },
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
  toggleDivider: { height: 1 },
});
