import React from "react";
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
import { useWater } from "@/context/WaterContext";
import { NextMealCard } from "@/components/NextMealCard";
import { WaterRing } from "@/components/WaterRing";
import { DAY_FULL_LABELS, DayOfWeek, MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from "@/types";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getNextMeal, getMealsForDay, isTodayCookDay, loading } = useMealPlan();
  const { todayTotalMl, todayProgress, settings, addWater } = useWater();

  const today = new Date().getDay() as DayOfWeek;
  const todayMeals = getMealsForDay(today);
  const todayIsCookDay = isTodayCookDay();
  const nextMeal = getNextMeal();
  const todayLabel = DAY_FULL_LABELS[today];

  const quickAddWater = async (ml: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await addWater(ml);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: botPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Good {getTimeOfDay()}
          </Text>
          <Text style={[styles.dateLabel, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            {todayLabel}
          </Text>
        </View>
        {todayIsCookDay && (
          <View style={[styles.cookBanner, { backgroundColor: colors.cookContainer, borderRadius: colors.radius }]}>
            <MaterialCommunityIcons name="chef-hat" size={18} color={colors.cook} />
            <Text style={[styles.cookBannerText, { color: colors.cook, fontFamily: "Inter_600SemiBold" }]}>
              Cook day!
            </Text>
          </View>
        )}
      </View>

      <NextMealCard meal={nextMeal} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Today's meals
          </Text>
          <Pressable onPress={() => router.push("/week")}>
            <Text style={[styles.seeAll, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
              Week view
            </Text>
          </Pressable>
        </View>

        {MEAL_TYPE_ORDER.map((mealType) => {
          const meals = todayMeals.filter((m) => m.mealType === mealType);
          return (
            <View key={mealType} style={[styles.mealSlot, { borderColor: colors.border }]}>
              <Text style={[styles.mealSlotLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                {MEAL_TYPE_LABELS[mealType]}
              </Text>
              {meals.length === 0 ? (
                <Pressable
                  onPress={() => router.push({ pathname: "/meal/new", params: { day: today, type: mealType } })}
                  style={[styles.addSlot, { borderColor: colors.border, borderRadius: colors.radius / 2 }]}
                >
                  <MaterialCommunityIcons name="plus" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.addSlotText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Add {mealType}
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.mealsColumn}>
                  {meals.map((meal) => (
                    <Pressable
                      key={meal.id}
                      onPress={() => router.push({ pathname: "/meal/[id]", params: { id: meal.id } })}
                      style={({ pressed }) => [
                        styles.mealItem,
                        {
                          backgroundColor: colors.surface,
                          borderRadius: colors.radius / 2,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <View style={styles.mealItemRow}>
                        <Text style={[styles.mealItemName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]} numberOfLines={1}>
                          {meal.name}
                        </Text>
                        <Text style={[styles.mealItemTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                          {meal.time}
                        </Text>
                      </View>
                      {meal.isCookDay && (
                        <View style={styles.mealItemCook}>
                          <MaterialCommunityIcons name="chef-hat" size={12} color={colors.cook} />
                          <Text style={[styles.mealItemCookText, { color: colors.cook, fontFamily: "Inter_400Regular" }]}>
                            Cook
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Water today
        </Text>

        <View style={[styles.waterCard, { backgroundColor: colors.waterContainer, borderRadius: colors.radius }]}>
          <WaterRing
            progress={todayProgress}
            totalMl={todayTotalMl}
            goalMl={settings.dailyGoalMl}
            size={150}
          />
          <View style={styles.waterButtons}>
            {[250, 500, 750].map((ml) => (
              <Pressable
                key={ml}
                onPress={() => quickAddWater(ml)}
                style={({ pressed }) => [
                  styles.waterBtn,
                  {
                    backgroundColor: colors.water,
                    borderRadius: colors.radius / 2,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons name="water-plus" size={16} color="#fff" />
                <Text style={[styles.waterBtnText, { fontFamily: "Inter_600SemiBold" }]}>
                  +{ml}ml
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: { fontSize: 14 },
  dateLabel: { fontSize: 26 },
  cookBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cookBannerText: { fontSize: 14 },
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 18 },
  seeAll: { fontSize: 14 },
  mealSlot: {
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  mealSlotLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8 },
  addSlot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    alignSelf: "flex-start",
  },
  addSlotText: { fontSize: 13 },
  mealsColumn: { gap: 6 },
  mealItem: { padding: 10, gap: 4 },
  mealItemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mealItemName: { fontSize: 14, flex: 1 },
  mealItemTime: { fontSize: 13 },
  mealItemCook: { flexDirection: "row", alignItems: "center", gap: 4 },
  mealItemCookText: { fontSize: 12 },
  waterCard: {
    padding: 20,
    alignItems: "center",
    gap: 20,
  },
  waterButtons: {
    flexDirection: "row",
    gap: 10,
  },
  waterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  waterBtnText: {
    color: "#fff",
    fontSize: 14,
  },
});
