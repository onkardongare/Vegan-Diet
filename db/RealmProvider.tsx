// src/realm/RealmProvider.tsx
// Wraps the app with Realm. All schemas registered here.

import React from 'react';
import { RealmProvider as BaseRealmProvider } from '@realm/react';
import { Recipe } from './schemas/RecipeSchema';
import { MealLog } from './schemas/MealLogSchema';
import { UserProfile } from './schemas/UserProfileSchema';
import {
    VeganRecipeModel,
    IngredientModel,
    StepModel,
    NutritionModel,
    SustainabilityModel,
} from './schemas/VeganRecipeSchema';

// Add every new schema class here when you create one
const REALM_SCHEMAS = [
    Recipe,
    MealLog,
    UserProfile,
    VeganRecipeModel,
    IngredientModel,
    StepModel,
    NutritionModel,
    SustainabilityModel,
];

interface Props {
    children: React.ReactNode;
}

export function RealmProvider({ children }: Props) {
    return (
        <BaseRealmProvider
            schema={REALM_SCHEMAS}
            schemaVersion={4}
            onMigration={(oldRealm, newRealm) => {
                if (oldRealm.schemaVersion < 4) {
                    const oldLogs = oldRealm.objects('MealLog');
                    const newLogs = newRealm.objects('MealLog');
                    for (let i = 0; i < oldLogs.length; i++) {
                        newLogs[i].calories = Number(oldLogs[i].calories ?? 0);
                        newLogs[i].protein = Number(oldLogs[i].protein ?? 0);
                        newLogs[i].servings = Number(oldLogs[i].servings ?? 1);
                        newLogs[i].carbs = 0;
                        newLogs[i].fats = 0;
                        newLogs[i].source = 'recipe';
                    }

                    const newProfiles = newRealm.objects('UserProfile');
                    for (let i = 0; i < newProfiles.length; i++) {
                        newProfiles[i].dailyCarbTarget = 250;
                        newProfiles[i].dailyFatTarget = 65;
                    }
                }
            }}
        >
            {children}
        </BaseRealmProvider>
    );
}
