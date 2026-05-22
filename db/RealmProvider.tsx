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
            schemaVersion={3}
        // Increment schemaVersion + add onMigration when schemas change
        >
            {children}
        </BaseRealmProvider>
    );
}
