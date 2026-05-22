// store/slices/recipeConverterSlice.ts
// Recipe Conversion Engine — powers the Taste Match feature on the Home screen.
// Loads all vegan recipes from the local JSON data file and provides selectors
// for querying by name, cuisine, meal type, and taste profile similarity.

import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RecipeIngredient {
    name: string;
    quantity: string;
    role: string;
}

export interface TasteProfile {
    sweet?: number;
    sour?: number;
    salty?: number;
    bitter?: number;
    umami?: number;
    spicy?: number;
    creamy?: number;
}

export interface Nutrition {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

export interface RecipeConversion {
    original_dish: string;
    replacements: Record<string, string>;
}

export interface Recipe {
    id: string;
    name: string;
    /** Plain-language label of the non-vegan dish this recipe replaces (e.g. "Chicken Biryani") */
    non_veg_equivalent?: string;
    cuisine: string;
    meal_type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Side' | 'Snack' | 'Lunch/Dinner' | 'Snack/Appetizer' | 'Lunch/Snack' | string;
    prep_time: number;
    cook_time: number;
    servings: number;
    ingredients: RecipeIngredient[];
    steps: string[];
    taste_profile?: TasteProfile;
    ingredient_taste_map?: Record<string, string[]>;
    nutrition: Nutrition;
    tags?: string[];
    conversion: RecipeConversion;
}

// ─── State ────────────────────────────────────────────────────────────────────

interface RecipeConverterState {
    /** Full list of vegan recipes loaded from data/recipe_converter/recipes.json */
    recipes: Recipe[];
    /** The current query entered by the user in Taste Match */
    searchQuery: string;
    /** ID of the recipe the user has drilled into (null = list view) */
    selectedRecipeId: string | null;
    /** Filter: only show recipes of this meal type (null = all) */
    activeMealTypeFilter: string | null;
    /** Filter: only show recipes of this cuisine (null = all) */
    activeCuisineFilter: string | null;
    /** Whether the data has been hydrated into the store */
    isLoaded: boolean;
}

const initialState: RecipeConverterState = {
    recipes: [],
    searchQuery: '',
    selectedRecipeId: null,
    activeMealTypeFilter: null,
    activeCuisineFilter: null,
    isLoaded: false,
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const recipeConverterSlice = createSlice({
    name: 'recipeConverter',
    initialState,
    reducers: {
        /** Bulk-load all recipes from the local JSON file */
        loadRecipes(state, action: PayloadAction<Recipe[]>) {
            state.recipes = action.payload;
            state.isLoaded = true;
        },

        /** Update the live search query typed in Taste Match */
        setSearchQuery(state, action: PayloadAction<string>) {
            state.searchQuery = action.payload;
        },

        /** Mark a recipe as the active / detail view */
        selectRecipe(state, action: PayloadAction<string | null>) {
            state.selectedRecipeId = action.payload;
        },

        /** Filter recipes by meal type (e.g. 'Breakfast', 'Lunch', 'Dinner') */
        setMealTypeFilter(state, action: PayloadAction<string | null>) {
            state.activeMealTypeFilter = action.payload;
        },

        /** Filter recipes by cuisine (e.g. 'Indian', 'South Indian') */
        setCuisineFilter(state, action: PayloadAction<string | null>) {
            state.activeCuisineFilter = action.payload;
        },

        /** Reset all active filters */
        clearFilters(state) {
            state.activeMealTypeFilter = null;
            state.activeCuisineFilter = null;
            state.searchQuery = '';
        },

        /** Clear the entire recipe list (e.g. on logout / reset) */
        resetRecipes(state) {
            state.recipes = [];
            state.isLoaded = false;
            state.selectedRecipeId = null;
            state.searchQuery = '';
            state.activeMealTypeFilter = null;
            state.activeCuisineFilter = null;
        },
    },
});

// ─── Actions ──────────────────────────────────────────────────────────────────

export const {
    loadRecipes,
    setSearchQuery,
    selectRecipe,
    setMealTypeFilter,
    setCuisineFilter,
    clearFilters,
    resetRecipes,
} = recipeConverterSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

const selectSlice = (state: RootState) => state.recipeConverter;

export const selectAllRecipes = (state: RootState) => selectSlice(state).recipes;
export const selectSearchQuery = (state: RootState) => selectSlice(state).searchQuery;
export const selectSelectedRecipeId = (state: RootState) => selectSlice(state).selectedRecipeId;
export const selectActiveMealTypeFilter = (state: RootState) => selectSlice(state).activeMealTypeFilter;
export const selectActiveCuisineFilter = (state: RootState) => selectSlice(state).activeCuisineFilter;
export const selectIsRecipesLoaded = (state: RootState) => selectSlice(state).isLoaded;

/** Returns the currently selected recipe object or null */
export const selectSelectedRecipe = createSelector(
    selectAllRecipes,
    selectSelectedRecipeId,
    (recipes, id) => (id ? recipes.find((r) => r.id === id) ?? null : null),
);

/** Returns recipes filtered by the active search query, meal type, and cuisine */
export const selectFilteredRecipes = createSelector(
    selectAllRecipes,
    selectSearchQuery,
    selectActiveMealTypeFilter,
    selectActiveCuisineFilter,
    (recipes, query, mealType, cuisine) => {
        const q = query.trim().toLowerCase();

        return recipes.filter((recipe) => {
            // Text search — matches name, original dish, or cuisine
            if (q) {
                const haystack =
                    `${recipe.name} ${recipe.conversion.original_dish} ${recipe.cuisine}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }

            // Meal type filter
            if (mealType && recipe.meal_type.toLowerCase() !== mealType.toLowerCase()) return false;

            // Cuisine filter
            if (cuisine && recipe.cuisine.toLowerCase() !== cuisine.toLowerCase()) return false;

            return true;
        });
    },
);

/**
 * Taste Match engine: given a non-vegan dish name (e.g. "chicken biryani"),
 * finds the best vegan replacement recipe.
 *
 * Priority order:
 *   1. Exact match on `non_veg_equivalent`
 *   2. Partial match on `non_veg_equivalent`
 *   3. Exact match on `conversion.original_dish`
 *   4. Partial match on `conversion.original_dish`
 *   5. Fuzzy match on recipe name / tags
 *
 * Returns the top match or null when nothing is found.
 */
export const selectTasteMatchForQuery = createSelector(
    selectAllRecipes,
    selectSearchQuery,
    (recipes, query): Recipe | null => {
        if (!query.trim()) return null;

        const q = query.trim().toLowerCase();

        // Priority 1: exact match on non_veg_equivalent
        const exactNVE = recipes.find(
            (r) => (r.non_veg_equivalent ?? '').toLowerCase() === q,
        );
        if (exactNVE) return exactNVE;

        // Priority 2: partial match on non_veg_equivalent
        const partialNVE = recipes.find((r) => {
            const nve = (r.non_veg_equivalent ?? '').toLowerCase();
            return nve.includes(q) || q.includes(nve);
        });
        if (partialNVE) return partialNVE;

        // Priority 3: exact match on conversion.original_dish
        const exactOriginal = recipes.find(
            (r) => r.conversion.original_dish.toLowerCase() === q,
        );
        if (exactOriginal) return exactOriginal;

        // Priority 4: partial match on conversion.original_dish
        const partialOriginal = recipes.find((r) => {
            const od = r.conversion.original_dish.toLowerCase();
            return od.includes(q) || q.includes(od);
        });
        if (partialOriginal) return partialOriginal;

        // Priority 5: name / tag fuzzy match
        const nameFuzzy = recipes.find(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                (r.tags ?? []).some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase())),
        );
        return nameFuzzy ?? null;
    },
);

/** Unique meal types derived from loaded recipes */
export const selectMealTypes = createSelector(selectAllRecipes, (recipes) => [
    ...new Set(recipes.map((r) => r.meal_type)),
]);

/** Unique cuisines derived from loaded recipes */
export const selectCuisines = createSelector(selectAllRecipes, (recipes) => [
    ...new Set(recipes.map((r) => r.cuisine)),
]);

// ─── Export reducer ───────────────────────────────────────────────────────────

export default recipeConverterSlice.reducer;
