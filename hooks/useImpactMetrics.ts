// hooks/useImpactMetrics.ts
// Computes live vegan impact metrics and momentum streak from local Realm meal logs

import { useMemo } from 'react';
import { MealLog } from '../db/schemas/MealLogSchema';
import { getLocalDateKey } from '../utils/date';
import { useMealLog } from './useMealLog';

export interface ImpactMetrics {
  streakDays: number;
  animalsSaved: number;
  animalsToday: number;
  gallonsSaved: number;
  gallonsToday: number;
  gallonsFormatted: string;
  gallonsTodayFormatted: string;
  co2LbsReduced: number;
  co2TodayLbs: number;
  plantMeals: number;
  plantMealsToday: number;
}

const GALLONS_PER_MEAL = 1100;
const CO2_LBS_PER_MEAL = 4.5;
const ANIMALS_PER_MEAL = 0.5;

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(Math.round(value));
}

function getMealUnitForLog(log: MealLog): number {
  const servings = log.servings || 1;
  if (log.source === 'recipe' || log.source === 'pantry') {
    return servings;
  }
  const totalCalories = log.calories * servings;
  if (totalCalories <= 0) {
    return 0.5;
  }
  return Math.max(0.25, Math.round((totalCalories / 350) * 4) / 4);
}

function computeStreakDays(loggedDates: Set<string>, todayKey: string): number {
  if (loggedDates.size === 0) return 0;

  const [y, m, d] = todayKey.split('-').map(Number);
  let cursor = new Date(y, m - 1, d);

  if (!loggedDates.has(todayKey)) {
    cursor = new Date(y, m - 1, d - 1);
    if (!loggedDates.has(getLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (loggedDates.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}

export function useImpactMetrics(): ImpactMetrics {
  const { todayKey, todayLogs, historyDays } = useMealLog();

  return useMemo(() => {
    let totalUnits = 0;
    let todayUnits = 0;
    const loggedDates = new Set<string>();

    for (const day of historyDays) {
      if (day.mealCount > 0) {
        loggedDates.add(day.date);
      }
      for (const log of day.logs) {
        totalUnits += getMealUnitForLog(log);
      }
    }

    for (const log of todayLogs) {
      todayUnits += getMealUnitForLog(log);
    }

    const gallonsSaved = Math.round(totalUnits * GALLONS_PER_MEAL);
    const gallonsToday = Math.round(todayUnits * GALLONS_PER_MEAL);

    return {
      streakDays: computeStreakDays(loggedDates, todayKey),
      animalsSaved: roundOneDecimal(totalUnits * ANIMALS_PER_MEAL),
      animalsToday: roundOneDecimal(todayUnits * ANIMALS_PER_MEAL),
      gallonsSaved,
      gallonsToday,
      gallonsFormatted: formatCompactNumber(gallonsSaved),
      gallonsTodayFormatted: formatCompactNumber(gallonsToday),
      co2LbsReduced: Math.round(totalUnits * CO2_LBS_PER_MEAL),
      co2TodayLbs: Math.round(todayUnits * CO2_LBS_PER_MEAL),
      plantMeals: roundOneDecimal(totalUnits),
      plantMealsToday: roundOneDecimal(todayUnits),
    };
  }, [historyDays, todayKey, todayLogs]);
}
