import AsyncStorage from '@react-native-async-storage/async-storage';
import { isMealDate, MEAL_SLOTS, type MealSlot } from '../../utils/mealDate';

export { MEAL_SLOTS, type MealSlot } from '../../utils/mealDate';

const SAVED_KEY = 'recipe-bookmarks';
const PLAN_KEY = 'meal-plan-v1';

export type PlannedMeal = { date: string; slot: MealSlot; recipeId: string };

type LibraryState = {
  savedIds: string[];
  plan: PlannedMeal[];
  ready: boolean;
  error: string | null;
};

let state: LibraryState = { savedIds: [], plan: [], ready: false, error: null };
const listeners = new Set<() => void>();

export function getMealLibrarySnapshot() {
  return state;
}

export function subscribeMealLibrary(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(changes: Partial<LibraryState>) {
  state = { ...state, ...changes };
  listeners.forEach(listener => listener());
}

function readList(raw: string | null): unknown[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error('Invalid stored meal library.');
  return value;
}

function recipeId(value: unknown): string {
  if (typeof value === 'string' && value.length > 0) return value;
  // Older saved selections can contain numeric recipe IDs.
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  throw new Error('Invalid recipe ID.');
}

function validSlot(value: unknown): value is MealSlot {
  return MEAL_SLOTS.some(slot => slot === value);
}

function readPlan(raw: string | null): PlannedMeal[] {
  const meals = new Map<string, PlannedMeal>();
  for (const value of readList(raw)) {
    if (!value || typeof value !== 'object' ||
        !('date' in value) || typeof value.date !== 'string' || !isMealDate(value.date) ||
        !('slot' in value) || !validSlot(value.slot) || !('recipeId' in value)) {
      throw new Error('Invalid stored meal plan.');
    }
    const { date, slot } = value;
    meals.set(`${date}/${slot}`, { date, slot, recipeId: recipeId(value.recipeId) });
  }
  return Array.from(meals.values());
}

let loading: Promise<void> | undefined;
function loadMealLibrary(): Promise<void> {
  if (state.ready) return Promise.resolve();
  if (!loading) {
    if (state.error) publish({ error: null });
    loading = Promise.all([AsyncStorage.getItem(SAVED_KEY), AsyncStorage.getItem(PLAN_KEY)])
      .then(([saved, plan]) => {
        const savedIds = Array.from(new Set(readList(saved).map(recipeId)));
        publish({ savedIds, plan: readPlan(plan), ready: true, error: null });
      })
      .catch((error: unknown) => {
        publish({ error: 'Couldn’t read saved recipes and meals from this device. Try again.' });
        throw error;
      })
      .finally(() => { loading = undefined; });
  }
  return loading;
}

export function retryMealLibrary() {
  // The hook exposes read failures in its snapshot. Mutation callers receive their own rejection.
  void loadMealLibrary().catch(() => {});
}

// Each edit reads the last confirmed snapshot and publishes only after AsyncStorage succeeds.
let pendingEdit = Promise.resolve();
function editLibrary(edit: () => Promise<void>): Promise<void> {
  const result = pendingEdit.then(loadMealLibrary).then(edit);
  pendingEdit = result.catch(() => {});
  return result;
}

function editSavedRecipe(id: string, removeOnly: boolean): Promise<void> {
  return editLibrary(async () => {
    const key = recipeId(id);
    const saved = state.savedIds.includes(key);
    if (removeOnly && !saved) return;
    const savedIds = saved ? state.savedIds.filter(value => value !== key) : [...state.savedIds, key];
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    publish({ savedIds });
  });
}

export function toggleSavedRecipe(id: string) {
  return editSavedRecipe(id, false);
}

export function removeSavedRecipe(id: string) {
  return editSavedRecipe(id, true);
}

function editPlan(date: string, slot: MealSlot, nextId: string | null, expectedId?: string | null) {
  return editLibrary(async () => {
    if (!isMealDate(date) || !validSlot(slot)) throw new Error('Choose a valid date and meal.');
    const current = state.plan.find(meal => meal.date === date && meal.slot === slot);
    if (expectedId !== undefined && (current?.recipeId ?? null) !== expectedId) {
      throw new Error('This meal changed. Review the updated plan and try again.');
    }
    if ((current?.recipeId ?? null) === nextId) return;
    const plan = state.plan.filter(meal => meal !== current);
    if (nextId !== null) plan.push({ date, slot, recipeId: recipeId(nextId) });
    await AsyncStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    publish({ plan });
  });
}

export function setPlannedMeal(date: string, slot: MealSlot, id: string, expectedRecipeId?: string | null) {
  return editPlan(date, slot, id, expectedRecipeId);
}

export function removePlannedMeal(date: string, slot: MealSlot, expectedRecipeId?: string | null) {
  return editPlan(date, slot, null, expectedRecipeId);
}
