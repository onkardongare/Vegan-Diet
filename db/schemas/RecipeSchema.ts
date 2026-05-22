// src/realm/schemas/RecipeSchema.ts
// Domain model: Recipe — the core entity of the food app

import Realm from 'realm';
import { IBaseSchema } from './BaseSchema';

export type RecipeCategory =
    | 'Dal'
    | 'Sabzi'
    | 'High Protein'
    | 'Budget'
    | 'Breakfast'
    | 'Snack'
    | 'Dessert'
    | 'Rice';

export interface IRecipe extends IBaseSchema {
    title: string;
    description: string;
    category: RecipeCategory;
    calories: number;       // kcal per serving
    protein: number;        // grams per serving
    cookTimeMinutes: number;
    servings: number;
    ingredients: string;    // JSON string of string[] — Realm doesn't support nested arrays directly
    steps: string;          // JSON string of string[]
    imageUrl: string;
    isFavorite: boolean;
    sustainabilityScore: number; // 1-10, optional eco score
    tags: string;           // JSON string of string[] for search
}

export class Recipe extends Realm.Object<Recipe> implements IRecipe {
    _id!: string;
    title!: string;
    description!: string;
    category!: RecipeCategory;
    calories!: number;
    protein!: number;
    cookTimeMinutes!: number;
    servings!: number;
    ingredients!: string;
    steps!: string;
    imageUrl!: string;
    isFavorite!: boolean;
    sustainabilityScore!: number;
    tags!: string;
    createdAt!: Date;
    updatedAt!: Date;
    isSynced!: boolean;

    static schema: Realm.ObjectSchema = {
        name: 'Recipe',
        primaryKey: '_id',
        properties: {
            _id: 'string',
            title: 'string',
            description: { type: 'string', default: '' },
            category: { type: 'string', default: 'Sabzi' },
            calories: { type: 'int', default: 0 },
            protein: { type: 'int', default: 0 },
            cookTimeMinutes: { type: 'int', default: 15 },
            servings: { type: 'int', default: 2 },
            ingredients: { type: 'string', default: '[]' },
            steps: { type: 'string', default: '[]' },
            imageUrl: { type: 'string', default: '' },
            isFavorite: { type: 'bool', default: false },
            sustainabilityScore: { type: 'int', default: 7 },
            tags: { type: 'string', default: '[]' },
            createdAt: 'date',
            updatedAt: 'date',
            isSynced: { type: 'bool', default: false },
        },
    };
}
