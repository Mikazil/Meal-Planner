import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MealEntry } from "@/types";
import { useColors } from "@/hooks/useColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

interface Props {
  meal: MealEntry;
  onDelete?: (id: string) => void;
}

export function MealCard({ meal, onDelete }: Props) {
  const colors = useColors();
  const router = useRouter();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/meal/[id]", params: { id: meal.id } });
  };

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onDelete?.(meal.id);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          opacity: pressed ? 0.9 : 1,
          borderWidth: 1,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]} numberOfLines={1}>
            {meal.name}
          </Text>
          <Text style={[styles.time, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {meal.time}
          </Text>
        </View>
        <View style={styles.badges}>
          {meal.isCookDay && (
            <MaterialCommunityIcons name="chef-hat" size={18} color={colors.cook} />
          )}
          {meal.notificationEnabled && (
            <MaterialCommunityIcons name="bell" size={16} color={colors.primary} />
          )}
          {onDelete && (
            <Pressable onPress={handleDelete} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={18} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>
      {meal.notes ? (
        <Text style={[styles.notes, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
          {meal.notes}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    gap: 6,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
  },
  time: {
    fontSize: 13,
  },
  badges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 8,
  },
  notes: {
    fontSize: 13,
  },
});
