// src/realm/schemas/MealLogSchema.ts
// Domain model: MealLog — records what user ate on a given day

import Realm from 'realm';
import { IBaseSchema } from './BaseSchema';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface IMealLog extends IBaseSchema {
    date: string;         // 'YYYY-MM-DD' — used as group key for daily views
    recipeId: string;     // references Recipe._id
    recipeTitle: string;  // denormalized for offline display without join
    mealType: MealType;
    calories: number;
    protein: number;
    servings: number;
}

export class MealLog extends Realm.Object<MealLog> implements IMealLog {
    _id!: string;
    date!: string;
    recipeId!: string;
    recipeTitle!: string;
    mealType!: MealType;
    calories!: number;
    protein!: number;
    servings!: number;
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
            calories: { type: 'int', default: 0 },
            protein: { type: 'int', default: 0 },
            servings: { type: 'int', default: 1 },
            createdAt: 'date',
            updatedAt: 'date',
            isSynced: { type: 'bool', default: false },
        },
    };
}
