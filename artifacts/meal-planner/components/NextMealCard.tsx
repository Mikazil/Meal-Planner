import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MealEntry, MEAL_TYPE_LABELS, DAY_FULL_LABELS } from "@/types";
import { useColors } from "@/hooks/useColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { MealTypeChip } from "./MealTypeChip";

interface Props {
  meal: MealEntry | null;
}

export function NextMealCard({ meal }: Props) {
  const colors = useColors();
  const router = useRouter();

  if (!meal) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
        <MaterialCommunityIcons name="silverware-fork-knife" size={32} color={colors.mutedForeground} />
        <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          No meals planned yet
        </Text>
      </View>
    );
  }

  const today = new Date().getDay();
  const dayLabel = meal.dayOfWeek === today
    ? "Today"
    : meal.dayOfWeek === (today + 1) % 7
    ? "Tomorrow"
    : DAY_FULL_LABELS[meal.dayOfWeek];

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/meal/[id]", params: { id: meal.id } })}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.primaryContainer,
          borderRadius: colors.radius,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.label, { color: colors.onPrimaryContainer, fontFamily: "Inter_500Medium" }]}>
            Next meal
          </Text>
          <Text style={[styles.dayLabel, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
            {dayLabel} at {meal.time}
          </Text>
        </View>
        <MealTypeChip type={meal.mealType} />
      </View>

      <Text style={[styles.mealName, { color: colors.onPrimaryContainer, fontFamily: "Inter_700Bold" }]}>
        {meal.name}
      </Text>

      {meal.isCookDay && (
        <View style={[styles.cookBadge, { backgroundColor: colors.cookContainer, borderRadius: colors.radius / 2 }]}>
          <MaterialCommunityIcons name="chef-hat" size={14} color={colors.cook} />
          <Text style={[styles.cookText, { color: colors.cook, fontFamily: "Inter_500Medium" }]}>
            Cook day
          </Text>
        </View>
      )}

      {meal.notes ? (
        <Text style={[styles.notes, { color: colors.onPrimaryContainer, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
          {meal.notes}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  dayLabel: {
    fontSize: 14,
  },
  mealName: {
    fontSize: 24,
    lineHeight: 30,
  },
  cookBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  cookText: {
    fontSize: 13,
  },
  emptyText: {
    fontSize: 15,
  },
  notes: {
    fontSize: 13,
    opacity: 0.8,
  },
});
