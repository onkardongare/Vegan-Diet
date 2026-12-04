import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { useMealLog, useThemeColors, useUserProfile } from '../../hooks';
import { formatTimeOnly } from '../../utils/date';

type HistoryFilter = 'all' | 'previous';

export default function NutritionHistoryScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  const isDark = effectiveMode === 'dark';

  const { historyDays, previousDays, removeLog, logNutritionEntry, clearDayLogs } = useMealLog();
  const { profile } = useUserProfile();
  const calorieTarget = profile?.dailyCalorieTarget ?? 2000;

  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [expandedDate, setExpandedDate] = useState<string | null>(() => historyDays[0]?.date ?? null);
  const [banner, setBanner] = useState<string | null>(null);

  const visibleDays = filter === 'previous' ? previousDays : historyDays;

  const summary = useMemo(() => {
    const daysCount = historyDays.length;
    const totalMeals = historyDays.reduce((acc, day) => acc + day.mealCount, 0);
    const avgCalories =
      daysCount > 0
        ? Math.round(historyDays.reduce((acc, day) => acc + day.totals.calories, 0) / daysCount)
        : 0;
    return { daysCount, totalMeals, avgCalories };
  }, [historyDays]);

  const cardBg = isDark ? colors.card : '#FFFFFF';
  const subtleBg = isDark ? colors.background : '#F8FAFC';
  const borderColor = isDark ? 'rgba(74, 222, 128, 0.18)' : '#E5E7EB';

  const showBanner = (message: string) => {
    setBanner(message);
    setTimeout(() => {
      setBanner((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const handleDeleteEntry = (id: string, title: string) => {
    Alert.alert('Delete entry', `Remove "${title}" from nutrition history?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => removeLog(id),
      },
    ]);
  };

  const handleClearDay = (dateKey: string, label: string) => {
    Alert.alert('Clear day', `Remove all logged entries for ${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => clearDayLogs(dateKey),
      },
    ]);
  };

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <Navbar
        title="Nutrition History"
        subtitle="Daily progress resets each day while past days stay saved."
        variant="screen"
        leadingAction="back"
        onLeadingPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 20) + 24 }]}
      >
        {/* Summary Row */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor }]}>
            <Ionicons name="calendar-outline" size={18} color={colors.primaryText} />
            <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{summary.daysCount}</Text>
            <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Days Logged</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor }]}>
            <Ionicons name="flame-outline" size={18} color="#F59E0B" />
            <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{summary.avgCalories}</Text>
            <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Avg kcal/day</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: cardBg, borderColor }]}>
            <Ionicons name="restaurant-outline" size={18} color="#3B82F6" />
            <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{summary.totalMeals}</Text>
            <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Total Entries</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterRow}>
          {[
            { key: 'all' as const, label: `All Days (${historyDays.length})` },
            { key: 'previous' as const, label: `Previous Days (${previousDays.length})` },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.85}
                onPress={() => setFilter(tab.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? '#16A34A' : cardBg,
                    borderColor: active ? '#16A34A' : borderColor,
                  },
                ]}
              >
                <Text style={[styles.filterText, { color: active ? '#FFFFFF' : colors.text.secondary }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {banner ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: isDark ? 'rgba(22, 163, 74, 0.2)' : '#DCFCE7',
                borderColor: isDark ? 'rgba(74, 222, 128, 0.32)' : '#86EFAC',
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={16} color={colors.primaryText} />
            <Text style={[styles.bannerText, { color: colors.primaryText }]}>{banner}</Text>
          </View>
        ) : null}

        {visibleDays.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor }]}>
            <Ionicons name="nutrition-outline" size={34} color={colors.primaryText} />
            <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
              {filter === 'previous' ? 'No previous days yet' : 'No nutrition entries logged yet'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.text.secondary }]}>
              {filter === 'previous'
                ? 'Meals you log today will appear here automatically starting tomorrow.'
                : 'Log a meal or ingredient on the My Diet screen to start tracking your daily history.'}
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              activeOpacity={0.85}
              onPress={() => router.back()}
            >
              <Text style={styles.emptyBtnText}>Back to My Diet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          visibleDays.map((day) => {
            const isExpanded = expandedDate === day.date;
            const pct = Math.min(100, Math.round((day.totals.calories / Math.max(1, calorieTarget)) * 100));

            return (
              <View key={day.date} style={[styles.dayCard, { backgroundColor: cardBg, borderColor }]}>
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => setExpandedDate(isExpanded ? null : day.date)}
                >
                  <View style={styles.dayHeader}>
                    <View style={styles.dayTitleWrap}>
                      <View style={styles.dayLabelRow}>
                        <Text style={[styles.dayTitle, { color: colors.text.primary }]}>{day.label}</Text>
                        {day.isToday ? (
                          <View
                            style={[
                              styles.todayBadge,
                              {
                                backgroundColor: isDark
                                  ? 'rgba(74, 222, 128, 0.16)'
                                  : 'rgba(22, 163, 74, 0.12)',
                              },
                            ]}
                          >
                            <Text style={[styles.todayBadgeText, { color: colors.primaryText }]}>Active</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={[styles.dayMeta, { color: colors.text.secondary }]}>
                        {day.date} · {day.mealCount} {day.mealCount === 1 ? 'entry' : 'entries'}
                      </Text>
                    </View>

                    <View style={styles.dayCalWrap}>
                      <Text style={[styles.dayCalories, { color: colors.text.primary }]}>
                        {day.totals.calories} cal
                      </Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={colors.text.secondary}
                      />
                    </View>
                  </View>

                  <View style={[styles.progressTrack, { backgroundColor: subtleBg }]}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>

                  <View style={styles.macroSummaryRow}>
                    <Text style={[styles.macroChipText, { color: '#22C55E' }]}>
                      P: {day.totals.protein}g
                    </Text>
                    <Text style={[styles.macroChipText, { color: '#3B82F6' }]}>
                      C: {day.totals.carbs}g
                    </Text>
                    <Text style={[styles.macroChipText, { color: '#F59E0B' }]}>
                      F: {day.totals.fats}g
                    </Text>
                    <Text style={[styles.macroPctText, { color: colors.text.secondary }]}>
                      {pct}% of {calorieTarget} cal goal
                    </Text>
                  </View>
                </TouchableOpacity>

                {isExpanded ? (
                  <View style={[styles.entriesWrap, { borderTopColor: borderColor }]}>
                    {day.logs.map((entry) => {
                      const factor = entry.servings || 1;
                      const entryCal = Math.round(entry.calories * factor);
                      const entryP = Math.round(entry.protein * factor * 10) / 10;
                      const entryC = Math.round((entry.carbs ?? 0) * factor * 10) / 10;
                      const entryF = Math.round((entry.fats ?? 0) * factor * 10) / 10;

                      return (
                        <View
                          key={entry._id}
                          style={[styles.entryRow, { backgroundColor: subtleBg, borderColor }]}
                        >
                          <View style={styles.entryInfo}>
                            <View style={styles.entryTopRow}>
                              <Text style={[styles.entryTitle, { color: colors.text.primary }]} numberOfLines={1}>
                                {entry.recipeTitle}
                              </Text>
                              <Text style={[styles.entryTime, { color: colors.text.muted }]}>
                                {formatTimeOnly(entry.createdAt)}
                              </Text>
                            </View>
                            <Text style={[styles.entryMeta, { color: colors.text.secondary }]}>
                              {entry.mealType}
                              {factor !== 1 ? ` · ${factor}x` : ''} · {entryCal} cal · P {entryP}g · C {entryC}g · F {entryF}g
                            </Text>
                          </View>

                          <View style={styles.entryActions}>
                            {!day.isToday ? (
                              <TouchableOpacity
                                style={[styles.relogBtn, { borderColor: '#16A34A' }]}
                                onPress={() => {
                                  logNutritionEntry({
                                    title: entry.recipeTitle,
                                    mealType: entry.mealType,
                                    calories: entry.calories,
                                    protein: entry.protein,
                                    carbs: entry.carbs ?? 0,
                                    fats: entry.fats ?? 0,
                                    servings: entry.servings,
                                    source: entry.source,
                                    recipeId: entry.recipeId,
                                  });
                                  showBanner(`Logged "${entry.recipeTitle}" to Today`);
                                }}
                              >
                                <Ionicons name="repeat-outline" size={14} color={colors.primaryText} />
                              </TouchableOpacity>
                            ) : null}

                            <TouchableOpacity
                              style={styles.deleteBtn}
                              onPress={() => handleDeleteEntry(entry._id, entry.recipeTitle)}
                            >
                              <Ionicons name="trash-outline" size={16} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      );
                    })}

                    <TouchableOpacity
                      style={styles.clearDayBtn}
                      onPress={() => handleClearDay(day.date, day.label)}
                    >
                      <Ionicons name="trash-outline" size={14} color="#EF4444" />
                      <Text style={styles.clearDayText}>Clear {day.label}</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  banner: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: '#16A34A',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  dayCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  dayTitleWrap: {
    flex: 1,
  },
  dayLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  todayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  todayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dayMeta: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  dayCalWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dayCalories: {
    fontSize: 16,
    fontWeight: '800',
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 4,
  },
  macroSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  macroChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  macroPctText: {
    marginLeft: 'auto',
    fontSize: 11,
    fontWeight: '600',
  },
  entriesWrap: {
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
    gap: 8,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  entryInfo: {
    flex: 1,
  },
  entryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  entryTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  entryTime: {
    fontSize: 11,
    fontWeight: '500',
  },
  entryMeta: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '500',
  },
  entryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  relogBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    marginTop: 4,
  },
  clearDayText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
});
