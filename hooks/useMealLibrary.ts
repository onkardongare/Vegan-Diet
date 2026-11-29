import { useEffect, useSyncExternalStore } from 'react';
import {
  getMealLibrarySnapshot,
  retryMealLibrary,
  subscribeMealLibrary,
} from '../store/services/mealLibrary';

export function useMealLibrary() {
  const state = useSyncExternalStore(subscribeMealLibrary, getMealLibrarySnapshot, getMealLibrarySnapshot);
  useEffect(retryMealLibrary, []);
  return { ...state, retry: retryMealLibrary };
}
