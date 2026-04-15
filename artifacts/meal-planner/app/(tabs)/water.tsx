import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useWater } from "@/context/WaterContext";
import { WaterRing } from "@/components/WaterRing";

const GLASS_ML = 250;
const QUICK_AMOUNTS = [GLASS_ML, 350, 500, 750];

function formatDateLabel(dateStr: string, i: number): string {
  if (i === 0) return "Today";
  if (i === 1) return "Yesterday";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export default function WaterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    todayTotalMl,
    todayProgress,
    settings,
    addWater,
    removeLastEntry,
    updateDailyGoal,
    getTodayEntries,
    getHistory,
  } = useWater();

  const [customAmount, setCustomAmount] = useState("");
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(settings.dailyGoalMl.toString());
  const [showHistory, setShowHistory] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const todayEntries = getTodayEntries();
  const history = getHistory(7);

  const handleAddCustom = async () => {
    const ml = parseInt(customAmount, 10);
    if (!ml || ml <= 0 || ml > 5000) {
      Alert.alert("Invalid amount", "Enter a value between 1 and 5000 ml");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await addWater(ml);
    setCustomAmount("");
  };

  const handleUndo = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await removeLastEntry();
  };

  const handleSaveGoal = async () => {
    const ml = parseInt(goalInput, 10);
    if (!ml || ml < 500 || ml > 10000) {
      Alert.alert("Invalid goal", "Enter a value between 500 and 10000 ml");
      return;
    }
    await updateDailyGoal(ml);
    setEditingGoal(false);
  };

  const remaining = Math.max(settings.dailyGoalMl - todayTotalMl, 0);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: botPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        Water
      </Text>

      <View style={[styles.ringCard, { backgroundColor: colors.waterContainer, borderRadius: colors.radius }]}>
        <WaterRing
          progress={todayProgress}
          totalMl={todayTotalMl}
          goalMl={settings.dailyGoalMl}
          size={180}
          strokeWidth={14}
        />

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.water, fontFamily: "Inter_700Bold" }]}>
              {todayTotalMl}ml
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              drunk today
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.water }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.water, fontFamily: "Inter_700Bold" }]}>
              {remaining}ml
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              remaining
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Quick add
        </Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            addWater(GLASS_ML);
          }}
          style={({ pressed }) => [
            styles.glassBtn,
            {
              backgroundColor: colors.water,
              borderRadius: colors.radius,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <MaterialCommunityIcons name="cup-water" size={26} color="#fff" />
          <Text style={[styles.glassBtnText, { fontFamily: "Inter_700Bold" }]}>
            + 1 glass  ({GLASS_ML}ml)
          </Text>
        </Pressable>
        <View style={styles.quickGrid}>
          {QUICK_AMOUNTS.slice(1).map((ml) => (
            <Pressable
              key={ml}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                addWater(ml);
              }}
              style={({ pressed }) => [
                styles.quickBtn,
                {
                  backgroundColor: colors.waterContainer,
                  borderRadius: colors.radius,
                  borderColor: colors.water,
                  borderWidth: 1.5,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <MaterialCommunityIcons name="water-plus" size={22} color={colors.water} />
              <Text style={[styles.quickBtnText, { color: colors.water, fontFamily: "Inter_600SemiBold" }]}>
                {ml >= 1000 ? `${ml / 1000}L` : `${ml}ml`}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Custom amount
        </Text>
        <View style={styles.customRow}>
          <TextInput
            value={customAmount}
            onChangeText={setCustomAmount}
            placeholder="ml"
            keyboardType="numeric"
            style={[
              styles.customInput,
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
          <Pressable
            onPress={handleAddCustom}
            style={({ pressed }) => [
              styles.customAddBtn,
              {
                backgroundColor: colors.water,
                borderRadius: colors.radius,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons name="plus" size={22} color="#fff" />
            <Text style={[styles.customAddBtnText, { fontFamily: "Inter_600SemiBold" }]}>
              Add
            </Text>
          </Pressable>
        </View>
      </View>

      {todayEntries.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Today's log
            </Text>
            <Pressable onPress={handleUndo} style={styles.undoBtn}>
              <MaterialCommunityIcons name="undo" size={16} color={colors.mutedForeground} />
              <Text style={[styles.undoBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Undo last
              </Text>
            </Pressable>
          </View>
          <View style={[styles.logList, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            {[...todayEntries].reverse().map((entry, i) => (
              <View
                key={entry.id}
                style={[
                  styles.logItem,
                  i < todayEntries.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <MaterialCommunityIcons name="water" size={16} color={colors.water} />
                <Text style={[styles.logAmount, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                  {entry.amount}ml
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Pressable
          onPress={() => setShowHistory(!showHistory)}
          style={styles.sectionHeaderRow}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            7-day history
          </Text>
          <MaterialCommunityIcons
            name={showHistory ? "chevron-up" : "chevron-down"}
            size={20}
            color={colors.mutedForeground}
          />
        </Pressable>

        {showHistory && (
          <View style={[styles.historyList, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            {history.map((day, i) => (
              <View
                key={day.date}
                style={[
                  styles.historyRow,
                  i < history.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <View style={styles.historyLeft}>
                  <Text style={[styles.historyDate, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                    {formatDateLabel(day.date, i)}
                  </Text>
                  <Text style={[styles.historyEntries, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    {day.entryCount} {day.entryCount === 1 ? "entry" : "entries"}
                  </Text>
                </View>
                <View style={styles.historyRight}>
                  <View style={[styles.historyBarBg, { backgroundColor: colors.waterContainer }]}>
                    <View
                      style={[
                        styles.historyBarFill,
                        {
                          backgroundColor: day.progress >= 1 ? colors.primary : colors.water,
                          width: `${Math.round(day.progress * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.historyMl, { color: day.progress >= 1 ? colors.primary : colors.water, fontFamily: "Inter_600SemiBold" }]}>
                    {day.totalMl}ml
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
          Daily goal
        </Text>
        {editingGoal ? (
          <View style={styles.goalEditRow}>
            <TextInput
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="numeric"
              style={[
                styles.goalInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              autoFocus
            />
            <Text style={[styles.mlLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>ml</Text>
            <Pressable
              onPress={handleSaveGoal}
              style={({ pressed }) => [
                styles.saveBtn,
                {
                  backgroundColor: colors.primary,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.saveBtnText, { fontFamily: "Inter_600SemiBold" }]}>Save</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => {
              setGoalInput(settings.dailyGoalMl.toString());
              setEditingGoal(true);
            }}
            style={({ pressed }) => [
              styles.goalRow,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.goalValue, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              {settings.dailyGoalMl}ml / day
            </Text>
            <MaterialCommunityIcons name="pencil" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 20 },
  title: { fontSize: 28 },
  ringCard: { padding: 24, alignItems: "center", gap: 20 },
  statsRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  stat: { alignItems: "center", gap: 4, flex: 1 },
  statValue: { fontSize: 20 },
  statLabel: { fontSize: 13 },
  statDivider: { width: 1, height: 36, opacity: 0.4 },
  section: { gap: 12 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickBtn: {
    flex: 1,
    minWidth: "44%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  quickBtnText: { fontSize: 16 },
  customRow: { flexDirection: "row", gap: 10 },
  customInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  customAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  customAddBtnText: { color: "#fff", fontSize: 15 },
  undoBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  undoBtnText: { fontSize: 13 },
  logList: { overflow: "hidden" },
  logItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  logAmount: { fontSize: 15 },
  historyList: { overflow: "hidden" },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  historyLeft: { gap: 2, flex: 1 },
  historyDate: { fontSize: 14 },
  historyEntries: { fontSize: 12 },
  historyRight: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1, justifyContent: "flex-end" },
  historyBarBg: {
    height: 6,
    borderRadius: 3,
    flex: 1,
    overflow: "hidden",
    maxWidth: 80,
  },
  historyBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  historyMl: { fontSize: 13, minWidth: 50, textAlign: "right" },
  goalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  goalValue: { fontSize: 16 },
  goalEditRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  goalInput: { flex: 1, height: 48, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  mlLabel: { fontSize: 15 },
  saveBtn: { paddingHorizontal: 18, height: 48, justifyContent: "center" },
  saveBtnText: { color: "#fff", fontSize: 15 },
});
