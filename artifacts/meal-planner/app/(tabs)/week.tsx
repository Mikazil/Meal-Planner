import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useMealPlan } from "@/context/MealPlanContext";
import { DAY_LABELS, DAY_FULL_LABELS, MEAL_TYPE_ORDER, MEAL_TYPE_LABELS, DayOfWeek, MealType } from "@/types";

export default function WeekScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getMealsForDayAndType, getMealsForDay, loading } = useMealPlan();

  const today = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(today as DayOfWeek);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleDayPress = (day: DayOfWeek) => {
    Haptics.selectionAsync();
    setSelectedDay(day);
  };

  const dayMeals = getMealsForDay(selectedDay);
  const dayIsCookDay = dayMeals.some((m) => m.isCookDay);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Week
          </Text>
          {dayIsCookDay && (
            <View style={[styles.cookBadge, { backgroundColor: colors.cookContainer, borderRadius: 20 }]}>
              <MaterialCommunityIcons name="chef-hat" size={14} color={colors.cook} />
              <Text style={[styles.cookBadgeText, { color: colors.cook, fontFamily: "Inter_600SemiBold" }]}>
                Cook day
              </Text>
            </View>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayPicker} contentContainerStyle={styles.dayPickerContent}>
          {DAY_LABELS.map((label, i) => {
            const day = i as DayOfWeek;
            const isToday = i === today;
            const isSelected = i === selectedDay;
            const dayMealsCount = getMealsForDay(day).length;

            return (
              <Pressable
                key={i}
                onPress={() => handleDayPress(day)}
                style={[
                  styles.dayItem,
                  {
                    backgroundColor: isSelected ? colors.primary : isToday ? colors.primaryContainer : "transparent",
                    borderRadius: 14,
                  },
                ]}
              >
                <Text style={[
                  styles.dayLabel,
                  {
                    color: isSelected ? colors.primaryForeground : isToday ? colors.primary : colors.mutedForeground,
                    fontFamily: isSelected || isToday ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}>
                  {label}
                </Text>
                {dayMealsCount > 0 && (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.primaryForeground : colors.primary }]} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.dayTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {DAY_FULL_LABELS[selectedDay]}
        </Text>

        {MEAL_TYPE_ORDER.map((mealType) => {
          const meals = getMealsForDayAndType(selectedDay, mealType);

          return (
            <View key={mealType} style={styles.mealSection}>
              <View style={styles.mealSectionHeader}>
                <Text style={[styles.mealTypeLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                  {MEAL_TYPE_LABELS[mealType]}
                </Text>
                <Pressable
                  onPress={() => router.push({ pathname: "/meal/new", params: { day: selectedDay, type: mealType } })}
                  style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.7 : 1 }]}
                >
                  <MaterialCommunityIcons name="plus" size={20} color={colors.primary} />
                </Pressable>
              </View>

              {meals.length === 0 ? (
                <Pressable
                  onPress={() => router.push({ pathname: "/meal/new", params: { day: selectedDay, type: mealType } })}
                  style={[styles.emptySlot, { borderColor: colors.border, borderRadius: colors.radius }]}
                >
                  <Text style={[styles.emptySlotText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Add meal
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.mealsList}>
                  {meals.map((meal) => (
                    <Pressable
                      key={meal.id}
                      onPress={() => router.push({ pathname: "/meal/[id]", params: { id: meal.id } })}
                      style={({ pressed }) => [
                        styles.mealRow,
                        {
                          backgroundColor: colors.card,
                          borderRadius: colors.radius,
                          borderWidth: 1,
                          borderColor: colors.border,
                          opacity: pressed ? 0.9 : 1,
                        },
                      ]}
                    >
                      <View style={styles.mealRowLeft}>
                        <Text style={[styles.mealName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                          {meal.name}
                        </Text>
                        <Text style={[styles.mealTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                          {meal.time}
                        </Text>
                      </View>
                      <View style={styles.mealRowRight}>
                        {meal.isCookDay && (
                          <MaterialCommunityIcons name="chef-hat" size={18} color={colors.cook} />
                        )}
                        {meal.notificationEnabled && (
                          <MaterialCommunityIcons name="bell" size={16} color={colors.primary} />
                        )}
                        <MaterialCommunityIcons name="chevron-right" size={18} color={colors.mutedForeground} />
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Pressable
        onPress={() => router.push({ pathname: "/meal/new", params: { day: selectedDay } })}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8, gap: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  screenTitle: { fontSize: 28 },
  cookBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6 },
  cookBadgeText: { fontSize: 13 },
  dayPicker: { marginHorizontal: -16 },
  dayPickerContent: { paddingHorizontal: 16, gap: 6 },
  dayItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
    gap: 4,
    minWidth: 52,
  },
  dayLabel: { fontSize: 14 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 24 },
  dayTitle: { fontSize: 22 },
  mealSection: { gap: 10 },
  mealSectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mealTypeLabel: { fontSize: 13, textTransform: "uppercase", letterSpacing: 0.8 },
  addBtn: { padding: 4 },
  emptySlot: {
    borderWidth: 1,
    borderStyle: "dashed",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  emptySlotText: { fontSize: 14 },
  mealsList: { gap: 8 },
  mealRow: { flexDirection: "row", alignItems: "center", padding: 14 },
  mealRowLeft: { flex: 1, gap: 2 },
  mealName: { fontSize: 15 },
  mealTime: { fontSize: 13 },
  mealRowRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
});
