import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

export interface PantryMealSuggestion {
  id: string;
  title: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
}

interface IngredientGeneratorProps {
  onLogMeal?: (meal: PantryMealSuggestion) => void;
}

const DEFAULT_PANTRY = ['Chickpeas', 'Tofu', 'Lentils', 'Spinach', 'Oats', 'Quinoa', 'Avocado', 'Tomatoes'];

const PANTRY_MEALS: PantryMealSuggestion[] = [
  {
    id: 'pantry-1',
    title: 'Spiced Chickpea Spinach Bowl',
    time: '15 min',
    calories: 360,
    protein: 16,
    carbs: 48,
    fats: 10,
    ingredients: ['Chickpeas', 'Spinach', 'Tomatoes'],
  },
  {
    id: 'pantry-2',
    title: 'Crispy Garlic Tofu & Quinoa',
    time: '20 min',
    calories: 420,
    protein: 24,
    carbs: 44,
    fats: 14,
    ingredients: ['Tofu', 'Quinoa', 'Spinach'],
  },
  {
    id: 'pantry-3',
    title: 'Hearty Masoor Dal Bowl',
    time: '22 min',
    calories: 340,
    protein: 18,
    carbs: 50,
    fats: 6,
    ingredients: ['Lentils', 'Tomatoes', 'Spinach'],
  },
  {
    id: 'pantry-4',
    title: 'Savory Avocado Oats Toast Bowl',
    time: '10 min',
    calories: 310,
    protein: 11,
    carbs: 38,
    fats: 13,
    ingredients: ['Oats', 'Avocado', 'Tomatoes'],
  },
];

export function IngredientGenerator({ onLogMeal }: IngredientGeneratorProps) {
  const { colors, effectiveMode } = useThemeColors();
  const isDark = effectiveMode === 'dark';
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(['Chickpeas', 'Spinach']);
  const [customInput, setCustomInput] = useState('');
  const [customIngredients, setCustomIngredients] = useState<string[]>([]);

  const allChips = useMemo(
    () => [...DEFAULT_PANTRY, ...customIngredients],
    [customIngredients]
  );

  const toggleIngredient = (item: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!allChips.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCustomIngredients((prev) => [...prev, trimmed]);
    }
    if (!selectedIngredients.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedIngredients((prev) => [...prev, trimmed]);
    }
    setCustomInput('');
  };

  const matchingMeals = useMemo(() => {
    if (selectedIngredients.length === 0) return PANTRY_MEALS.slice(0, 2);
    const normalized = selectedIngredients.map((i) => i.toLowerCase());
    return PANTRY_MEALS.map((meal) => ({
      meal,
      matches: meal.ingredients.filter((ing) =>
        normalized.some((sel) => ing.toLowerCase().includes(sel) || sel.includes(ing.toLowerCase()))
      ).length,
    }))
      .sort((a, b) => b.matches - a.matches)
      .slice(0, 2);
  }, [selectedIngredients]);

  const cardBorder = isDark ? 'rgba(74, 222, 128, 0.2)' : '#E5E7EB';

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Pantry Matcher</Text>
      <View
        style={[
          styles.ingredientCard,
          {
            backgroundColor: isDark ? colors.card : '#FFFFFF',
            borderColor: cardBorder,
          },
        ]}
      >
        <View style={styles.ingredientHeader}>
          <View style={[styles.iconBadge, { backgroundColor: isDark ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.12)' }]}>
            <Ionicons name="leaf-outline" size={20} color={colors.primaryText} />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={[styles.ingredientTitle, { color: colors.text.primary }]}>
              Cook With What You Have
            </Text>
            <Text style={[styles.ingredientSubtitle, { color: colors.text.secondary }]}>
              Tap ingredients in your kitchen to match quick vegan meals.
            </Text>
          </View>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={customInput}
            onChangeText={setCustomInput}
            onSubmitEditing={handleAddCustom}
            placeholder="Add an ingredient (e.g., Peas)"
            placeholderTextColor={colors.text.muted}
            style={[
              styles.input,
              {
                color: colors.text.primary,
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
                borderColor: cardBorder,
              },
            ]}
          />
          <TouchableOpacity style={styles.addChipBtn} onPress={handleAddCustom} activeOpacity={0.85}>
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.chipsWrap}>
          {allChips.map((item) => {
            const active = selectedIngredients.includes(item);
            return (
              <TouchableOpacity
                key={item}
                onPress={() => toggleIngredient(item)}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? '#16A34A'
                      : isDark
                        ? 'rgba(255,255,255,0.06)'
                        : '#F3F4F6',
                    borderColor: active ? '#16A34A' : cardBorder,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.secondary }]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.matchesWrap, { borderTopColor: cardBorder }]}>
          {matchingMeals.map((entry) => {
            const meal = 'meal' in entry ? entry.meal : entry;
            const matches = 'matches' in entry ? entry.matches : 0;
            return (
              <View
                key={meal.id}
                style={[
                  styles.matchRow,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F8FAFC',
                    borderColor: cardBorder,
                  },
                ]}
              >
                <View style={styles.matchInfo}>
                  <Text style={[styles.matchTitle, { color: colors.text.primary }]}>{meal.title}</Text>
                  <Text style={[styles.matchMeta, { color: colors.text.secondary }]}>
                    {meal.time} · {meal.calories} cal · {meal.protein}g protein
                    {matches > 0 ? ` · ${matches} match${matches > 1 ? 'es' : ''}` : ''}
                  </Text>
                </View>
                {onLogMeal ? (
                  <TouchableOpacity
                    style={styles.logBtn}
                    onPress={() => onLogMeal(meal)}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="add-circle-outline" size={15} color="#FFFFFF" />
                    <Text style={styles.logBtnText}>Log</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
    lineHeight: 26,
  },
  ingredientCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  ingredientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  ingredientTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  ingredientSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
    fontWeight: '500',
  },
  addChipBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  matchesWrap: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  matchInfo: {
    flex: 1,
  },
  matchTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  matchMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#16A34A',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  logBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
