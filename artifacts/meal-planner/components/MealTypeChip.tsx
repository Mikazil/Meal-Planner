import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MealType } from "@/types";
import { useColors } from "@/hooks/useColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type MCIconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const ICONS: Record<MealType, MCIconName> = {
  breakfast: "weather-sunny",
  lunch: "silverware-fork-knife",
  dinner: "weather-night",
  snack: "food-apple",
};

interface Props {
  type: MealType;
  size?: "sm" | "md";
}

export function MealTypeChip({ type, size = "md" }: Props) {
  const colors = useColors();

  const colorMap: Record<MealType, { bg: string; text: string }> = {
    breakfast: { bg: colors.cookContainer, text: colors.cook },
    lunch: { bg: colors.primaryContainer, text: colors.primary },
    dinner: { bg: "#EDE7F6", text: "#4527A0" },
    snack: { bg: "#FCE4EC", text: "#AD1457" },
  };

  const { bg, text } = colorMap[type];
  const isSmall = size === "sm";

  return (
    <View style={[styles.chip, { backgroundColor: bg, borderRadius: colors.radius / 2 }]}>
      <MaterialCommunityIcons
        name={ICONS[type]}
        size={isSmall ? 12 : 14}
        color={text}
      />
      {!isSmall && (
        <Text style={[styles.label, { color: text }]}>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.2,
  },
});
