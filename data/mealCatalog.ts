import bundledRecipes from './recipe_converter/recipes.json';
import type { Recipe } from '../store/slices/recipeConverterSlice';
import { MEAL_SLOTS } from '../utils/mealDate';

export const mealSlots = MEAL_SLOTS;
export type MealRecipe = Pick<Recipe,
  'id' | 'name' | 'meal_type' | 'ingredients' | 'steps' | 'prep_time' | 'cook_time' | 'servings'
>;
export const recipes: MealRecipe[] = bundledRecipes;
const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
const searchIndex = recipes.map(recipe => ({
  recipe,
  types: recipe.meal_type.split('/').map(type => type.trim()),
  text: [recipe.name, ...recipe.ingredients.map(item => item.name)].join(' ').toLowerCase(),
}));

const typesInCatalog = new Set(searchIndex.flatMap(entry => entry.types));
export const mealTypes = ['All', ...[...mealSlots, 'Appetizer'].filter(type => typesInCatalog.has(type))];

export function getRecipe(id: string) {
  return byId.get(id);
}

export function filterMeals(query: string, mealType: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return searchIndex
    .filter(entry => (mealType === 'All' || entry.types.includes(mealType)) &&
      words.every(word => entry.text.includes(word)))
    .map(entry => entry.recipe);
}

// Earlier Saved cards used unrelated numeric IDs and had no bundled cooking instructions.
export const legacyBookmarkNames: Readonly<Record<string, string>> = {
  '1': 'Creamy Herbed Pasta',
  '2': 'Buddha Bowl',
  '3': 'Smoky Bean Tacos',
  '4': 'Green Smoothie Bowl',
  '5': 'Chickpea Curry',
  '6': 'Overnight Oats',
  '7': 'Plant Protein Burger',
  '8': 'Energy Balls',
};
