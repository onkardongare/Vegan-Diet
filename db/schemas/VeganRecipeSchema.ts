// src/realm/schemas/VeganRecipeSchema.ts
// Domain model: VeganRecipe — richer recipe schema with nested objects

import Realm from 'realm';

export type RecipeDifficulty = 'easy' | 'medium' | 'hard';

export interface Ingredient {
    name: string;
    quantity: number;
    unit?: string;
    notes?: string;
    isOptional?: boolean;
}

export interface Step {
    order: number;
    text: string;
    durationMinutes?: number;
    image?: string;
}

export interface Nutrition {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
    sugar?: number;
    sodiumMg?: number;
}

export interface Sustainability {
    score: number; // 1-10
    carbonKg?: number;
    waterLiters?: number;
    notes?: string;
}

export interface VeganRecipe {
    id: string;
    title: string;
    description: string;
    image: string;
    prepTime: number;
    cookTime: number;
    difficulty: RecipeDifficulty;
    ingredients: Ingredient[];
    steps: Step[];
    nutrition: Nutrition;
    tags: string[];
    sustainability: Sustainability;
}

export class IngredientModel extends Realm.Object<IngredientModel> implements Ingredient {
    name!: string;
    quantity!: number;
    unit?: string;
    notes?: string;
    isOptional?: boolean;

    static schema: Realm.ObjectSchema = {
        name: 'Ingredient',
        embedded: true,
        properties: {
            name: 'string',
            quantity: 'double',
            unit: 'string?',
            notes: 'string?',
            isOptional: 'bool?',
        },
    };
}

export class StepModel extends Realm.Object<StepModel> implements Step {
    order!: number;
    text!: string;
    durationMinutes?: number;
    image?: string;

    static schema: Realm.ObjectSchema = {
        name: 'Step',
        embedded: true,
        properties: {
            order: 'int',
            text: 'string',
            durationMinutes: 'int?',
            image: 'string?',
        },
    };
}

export class NutritionModel extends Realm.Object<NutritionModel> implements Nutrition {
    calories!: number;
    protein!: number;
    carbs!: number;
    fat!: number;
    fiber?: number;
    sugar?: number;
    sodiumMg?: number;

    static schema: Realm.ObjectSchema = {
        name: 'Nutrition',
        embedded: true,
        properties: {
            calories: 'int',
            protein: 'double',
            carbs: 'double',
            fat: 'double',
            fiber: 'double?',
            sugar: 'double?',
            sodiumMg: 'double?',
        },
    };
}

export class SustainabilityModel extends Realm.Object<SustainabilityModel> implements Sustainability {
    score!: number;
    carbonKg?: number;
    waterLiters?: number;
    notes?: string;

    static schema: Realm.ObjectSchema = {
        name: 'Sustainability',
        embedded: true,
        properties: {
            score: 'int',
            carbonKg: 'double?',
            waterLiters: 'double?',
            notes: 'string?',
        },
    };
}

export class VeganRecipeModel extends Realm.Object<VeganRecipeModel> implements VeganRecipe {
    id!: string;
    title!: string;
    description!: string;
    image!: string;
    prepTime!: number;
    cookTime!: number;
    difficulty!: RecipeDifficulty;
    ingredients!: Realm.List<IngredientModel>;
    steps!: Realm.List<StepModel>;
    nutrition!: NutritionModel;
    tags!: Realm.List<string>;
    sustainability!: SustainabilityModel;

    static schema: Realm.ObjectSchema = {
        name: 'VeganRecipe',
        primaryKey: 'id',
        properties: {
            id: 'string',
            title: 'string',
            description: { type: 'string', default: '' },
            image: { type: 'string', default: '' },
            prepTime: { type: 'int', default: 10 },
            cookTime: { type: 'int', default: 20 },
            difficulty: { type: 'string', default: 'easy' },
            ingredients: { type: 'list', objectType: 'Ingredient' },
            steps: { type: 'list', objectType: 'Step' },
            nutrition: 'Nutrition',
            tags: { type: 'list', objectType: 'string' },
            sustainability: 'Sustainability',
        },
    };
}
