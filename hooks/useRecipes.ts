// src/hooks/useRecipes.ts
// Realm live query hook for Recipe — handles search, category filter, favorites

import { useState, useMemo } from 'react';
import { useQuery, useRealm } from '@realm/react';
import { Recipe, RecipeCategory } from '../db/schemas/RecipeSchema';
import { generateId } from '../utils/id';
import { now } from '../utils/date';

export function useRecipes() {
    const realm = useRealm();
    const allRecipes = useQuery(Recipe);

    const [searchText, setSearchText] = useState('');
    const [activeCategory, setActiveCategory] = useState<RecipeCategory | 'All'>('All');

    // Client-side filter — works fully offline
    const filteredRecipes = useMemo(() => {
        let results = [...allRecipes];

        if (activeCategory !== 'All') {
            results = results.filter((r) => r.category === activeCategory);
        }

        if (searchText.trim()) {
            const q = searchText.toLowerCase();
            results = results.filter(
                (r) =>
                    r.title.toLowerCase().includes(q) ||
                    r.category.toLowerCase().includes(q) ||
                    r.tags.toLowerCase().includes(q)
            );
        }

        return results;
    }, [allRecipes, searchText, activeCategory]);

    const favorites = useMemo(() => allRecipes.filtered('isFavorite == true'), [allRecipes]);

    // Today's suggestion — a random non-favorite recipe
    const todaySuggestion = useMemo(() => {
        const nonFavs = allRecipes.filtered('isFavorite == false');
        if (nonFavs.length === 0) return allRecipes[0] ?? null;
        const idx = new Date().getDate() % nonFavs.length; // deterministic per day
        return nonFavs[idx];
    }, [allRecipes]);

    function toggleFavorite(id: string) {
        realm.write(() => {
            const recipe = realm.objectForPrimaryKey(Recipe, id);
            if (recipe) {
                recipe.isFavorite = !recipe.isFavorite;
                recipe.updatedAt = now();
                recipe.isSynced = false;
            }
        });
    }

    function seedSampleRecipes() {
        if (allRecipes.length > 0) return; // Only seed once
        realm.write(() => {
            const samples = [
                { title: 'Chana Dal', category: 'Dal', calories: 320, protein: 18, cookTimeMinutes: 30, tags: '["protein","dal","budget"]' },
                { title: 'Palak Paneer', category: 'Sabzi', calories: 380, protein: 22, cookTimeMinutes: 25, tags: '["sabzi","iron","calcium"]' },
                { title: 'Rajma', category: 'High Protein', calories: 350, protein: 24, cookTimeMinutes: 45, tags: '["protein","rajma","kidney beans"]' },
                { title: 'Aloo Sabzi', category: 'Budget', calories: 220, protein: 5, cookTimeMinutes: 20, tags: '["budget","aloo","quick"]' },
                { title: 'Moong Dal Chilla', category: 'Breakfast', calories: 180, protein: 14, cookTimeMinutes: 15, tags: '["breakfast","protein","quick"]' },
            ] as const;

            for (const s of samples) {
                realm.create(Recipe, {
                    _id: generateId(),
                    title: s.title,
                    description: '',
                    category: s.category as RecipeCategory,
                    calories: s.calories,
                    protein: s.protein,
                    cookTimeMinutes: s.cookTimeMinutes,
                    servings: 2,
                    ingredients: '[]',
                    steps: '[]',
                    imageUrl: '',
                    isFavorite: false,
                    sustainabilityScore: 8,
                    tags: s.tags,
                    createdAt: now(),
                    updatedAt: now(),
                    isSynced: false,
                });
            }
        });
    }

    return {
        allRecipes,
        filteredRecipes,
        favorites,
        todaySuggestion,
        searchText,
        setSearchText,
        activeCategory,
        setActiveCategory,
        toggleFavorite,
        seedSampleRecipes,
    };
}
