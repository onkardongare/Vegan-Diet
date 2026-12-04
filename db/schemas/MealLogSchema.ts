// src/realm/schemas/MealLogSchema.ts
// Domain model: MealLog — records what user ate on a given day

import Realm from 'realm';
import { IBaseSchema } from './BaseSchema';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
export type MealSource = 'recipe' | 'raw' | 'manual' | 'pantry';

export interface IMealLog extends IBaseSchema {
    date: string;         // 'YYYY-MM-DD' (local date) — used as group key for daily views
    recipeId: string;     // references Recipe._id or 'manual' / 'raw'
    recipeTitle: string;  // denormalized for offline display without join
    mealType: MealType;
    calories: number;     // per serving
    protein: number;      // grams per serving
    carbs: number;        // grams per serving
    fats: number;         // grams per serving
    servings: number;
    source: MealSource;
}

export class MealLog extends Realm.Object<MealLog> implements IMealLog {
    _id!: string;
    date!: string;
    recipeId!: string;
    recipeTitle!: string;
    mealType!: MealType;
    calories!: number;
    protein!: number;
    carbs!: number;
    fats!: number;
    servings!: number;
    source!: MealSource;
    createdAt!: Date;
    updatedAt!: Date;
    isSynced!: boolean;

    static schema: Realm.ObjectSchema = {
        name: 'MealLog',
        primaryKey: '_id',
        properties: {
            _id: 'string',
            date: 'string',           // indexed for fast day-based filtering
            recipeId: 'string',
            recipeTitle: 'string',
            mealType: { type: 'string', default: 'Lunch' },
            calories: { type: 'double', default: 0 },
            protein: { type: 'double', default: 0 },
            carbs: { type: 'double', default: 0 },
            fats: { type: 'double', default: 0 },
            servings: { type: 'double', default: 1 },
            source: { type: 'string', default: 'recipe' },
            createdAt: 'date',
            updatedAt: 'date',
            isSynced: { type: 'bool', default: false },
        },
    };
}
