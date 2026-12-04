// src/realm/index.ts
// Barrel export for everything Realm-related

export { RealmProvider } from './RealmProvider';

// Schemas
export { Recipe } from './schemas/RecipeSchema';
export { MealLog } from './schemas/MealLogSchema';
export { UserProfile } from './schemas/UserProfileSchema';
export {
    VeganRecipeModel,
    IngredientModel,
    StepModel,
    NutritionModel,
    SustainabilityModel,
} from './schemas/VeganRecipeSchema';

// Types
export type { IRecipe, RecipeCategory } from './schemas/RecipeSchema';
export type { IMealLog, MealType, MealSource } from './schemas/MealLogSchema';
export type { IUserProfile, GoalType, DietaryPreference } from './schemas/UserProfileSchema';
export type { IBaseSchema } from './schemas/BaseSchema';
export type {
    VeganRecipe,
    Ingredient,
    Step,
    Nutrition,
    Sustainability,
    RecipeDifficulty,
} from './schemas/VeganRecipeSchema';
