// hooks/useMealLog.ts
// Manages daily meal logs in Realm — automatic local-midnight reset + multi-day history

import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useQuery, useRealm } from '@realm/react';
import { MealLog, MealSource, MealType } from '../db/schemas/MealLogSchema';
import { Recipe } from '../db/schemas/RecipeSchema';
import { formatDayLabel, getLocalDateKey, now } from '../utils/date';
import { generateId } from '../utils/id';

export interface NutritionTotals {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
}

export interface DayNutritionSummary {
    date: string;
    label: string;
    isToday: boolean;
    mealCount: number;
    totals: NutritionTotals;
    logs: MealLog[];
}

export interface LogNutritionInput {
    title: string;
    mealType: MealType;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    servings?: number;
    source?: MealSource;
    recipeId?: string;
    date?: string;
}

function roundMacro(value: number): number {
    return Math.round(value * 10) / 10;
}

function computeTotals(logs: Iterable<MealLog>): NutritionTotals {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fats = 0;

    for (const log of logs) {
        const factor = log.servings || 1;
        calories += log.calories * factor;
        protein += log.protein * factor;
        carbs += (log.carbs ?? 0) * factor;
        fats += (log.fats ?? 0) * factor;
    }

    return {
        calories: Math.round(calories),
        protein: roundMacro(protein),
        carbs: roundMacro(carbs),
        fats: roundMacro(fats),
    };
}

export function getDefaultMealType(date: Date = new Date()): MealType {
    const hour = date.getHours();
    if (hour < 11) return 'Breakfast';
    if (hour < 16) return 'Lunch';
    if (hour < 19) return 'Snack';
    return 'Dinner';
}

export function useMealLog() {
    const realm = useRealm();
    const [today, setToday] = useState<string>(() => getLocalDateKey());

    // Refresh today's key when app comes to foreground and at local midnight
    useEffect(() => {
        const syncDateKey = () => {
            const nextKey = getLocalDateKey();
            setToday((prev) => (prev === nextKey ? prev : nextKey));
        };

        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                syncDateKey();
            }
        });

        const current = new Date();
        const nextMidnight = new Date(
            current.getFullYear(),
            current.getMonth(),
            current.getDate() + 1,
            0,
            0,
            1
        );
        const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - current.getTime());
        const midnightTimer = setTimeout(syncDateKey, msUntilMidnight);

        return () => {
            subscription.remove();
            clearTimeout(midnightTimer);
        };
    }, [today]);

    const allLogs = useQuery(MealLog);

    const todayLogs = useMemo(() => {
        return Array.from(allLogs.filtered(`date == '${today}'`)).sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        );
    }, [allLogs, today]);

    const totals = useMemo(() => computeTotals(todayLogs), [todayLogs]);

    const historyDays = useMemo<DayNutritionSummary[]>(() => {
        const grouped = new Map<string, MealLog[]>();

        for (const log of allLogs) {
            const list = grouped.get(log.date);
            if (list) {
                list.push(log);
            } else {
                grouped.set(log.date, [log]);
            }
        }

        return Array.from(grouped.entries())
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([dateKey, entries]) => {
                const sortedEntries = [...entries].sort(
                    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
                );
                return {
                    date: dateKey,
                    label: formatDayLabel(dateKey, today),
                    isToday: dateKey === today,
                    mealCount: sortedEntries.length,
                    totals: computeTotals(sortedEntries),
                    logs: sortedEntries,
                };
            });
    }, [allLogs, today]);

    const previousDays = useMemo(
        () => historyDays.filter((day) => !day.isToday),
        [historyDays]
    );

    /** Log any meal, raw material, pantry item, or manual macro entry */
    function logNutritionEntry(input: LogNutritionInput) {
        const targetDate = input.date ?? getLocalDateKey();
        const servings = Math.max(0.25, input.servings ?? 1);

        realm.write(() => {
            realm.create(MealLog, {
                _id: generateId(),
                date: targetDate,
                recipeId: input.recipeId ?? input.source ?? 'manual',
                recipeTitle: input.title.trim() || 'Logged Meal',
                mealType: input.mealType,
                calories: Math.max(0, input.calories),
                protein: Math.max(0, input.protein),
                carbs: Math.max(0, input.carbs),
                fats: Math.max(0, input.fats),
                servings,
                source: input.source ?? 'manual',
                createdAt: now(),
                updatedAt: now(),
                isSynced: false,
            });
        });
    }

    /** Add a Realm Recipe to today's log */
    function logMeal(recipe: Recipe, mealType: MealType, servings = 1) {
        logNutritionEntry({
            title: recipe.title,
            recipeId: recipe._id,
            mealType,
            calories: recipe.calories,
            protein: recipe.protein,
            carbs: 0,
            fats: 0,
            servings,
            source: 'recipe',
        });
    }

    /** Remove a meal log entry */
    function removeLog(id: string) {
        realm.write(() => {
            const log = realm.objectForPrimaryKey(MealLog, id);
            if (log) realm.delete(log);
        });
    }

    /** Update servings for a log entry */
    function updateServings(id: string, servings: number) {
        const nextServings = Math.max(0.5, Math.round(servings * 2) / 2);
        realm.write(() => {
            const log = realm.objectForPrimaryKey(MealLog, id);
            if (log) {
                log.servings = nextServings;
                log.updatedAt = now();
                log.isSynced = false;
            }
        });
    }

    /** Clear all entries for a single day (defaults to today) without affecting other days */
    function clearDayLogs(dateKey: string = today) {
        realm.write(() => {
            const entries = realm.objects(MealLog).filtered(`date == '${dateKey}'`);
            realm.delete(entries);
        });
    }

    return {
        todayKey: today,
        todayLogs,
        totals,
        historyDays,
        previousDays,
        logNutritionEntry,
        logMeal,
        removeLog,
        updateServings,
        clearDayLogs,
    };
}
