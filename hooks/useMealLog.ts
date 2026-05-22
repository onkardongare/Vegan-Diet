// src/hooks/useMealLog.ts
// Manages today's meal log — reads/writes Realm, computes macro totals

import { useMemo } from 'react';
import { useQuery, useRealm } from '@realm/react';
import { MealLog, MealType } from '../db/schemas/MealLogSchema';
import { Recipe } from '../db/schemas/RecipeSchema';
import { generateId } from '../utils/id';
import { now } from '../utils/date';

/** Returns today's date as 'YYYY-MM-DD' */
function todayKey(): string {
    return new Date().toISOString().slice(0, 10);
}

export function useMealLog() {
    const realm = useRealm();
    const today = todayKey();

    // Live query — only today's entries
    const allLogs = useQuery(MealLog);
    const todayLogs = useMemo(
        () => allLogs.filtered(`date == '${today}'`),
        [allLogs, today]
    );

    // Macro totals for today
    const totals = useMemo(() => {
        let calories = 0;
        let protein = 0;
        todayLogs.forEach((log: MealLog) => {
            calories += log.calories * log.servings;
            protein += log.protein * log.servings;
        });
        return { calories, protein };
    }, [todayLogs]);

    /** Add a recipe to today's log */
    function logMeal(recipe: Recipe, mealType: MealType, servings = 1) {
        realm.write(() => {
            realm.create(MealLog, {
                _id: generateId(),
                date: today,
                recipeId: recipe._id,
                recipeTitle: recipe.title,
                mealType,
                calories: recipe.calories,
                protein: recipe.protein,
                servings,
                createdAt: now(),
                updatedAt: now(),
                isSynced: false,
            });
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
        const nextServings = Math.max(1, Math.round(servings));
        realm.write(() => {
            const log = realm.objectForPrimaryKey(MealLog, id);
            if (log) {
                log.servings = nextServings;
                log.updatedAt = now();
                log.isSynced = false;
            }
        });
    }

    return {
        todayLogs,
        totals,      // { calories: number, protein: number }
        logMeal,
        removeLog,
        updateServings,
    };
}
