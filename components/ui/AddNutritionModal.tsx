import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useThemeColors';

interface AddNutritionModalProps {
  visible: boolean;
  onClose: () => void;
  onAddNutrition: (type: string, amount: number) => void;
}

interface Recipe {
  id: string;
  name: string;
  protein: number;
  carbs: number;
  fats: number;
  calories: number;
  quantity: string;
}

interface RawMaterial {
  id: string;
  name: string;
  proteinPer100g: number;
  carbsPer100g: number;
  fatsPer100g: number;
  caloriesPer100g: number;
  isCustom?: boolean;
}

type Mode = 'recipe' | 'raw' | 'direct';

const RAW_MATERIALS_STORAGE_KEY = 'add-nutrition-raw-materials-v1';

const MOCK_RECIPES: Recipe[] = [
  {
    id: '1',
    name: 'Protein-Rich Dal Tadka',
    protein: 18,
    carbs: 24,
    fats: 8,
    calories: 320,
    quantity: '1 bowl',
  },
  {
    id: '2',
    name: 'Quick Chickpea Salad',
    protein: 12,
    carbs: 32,
    fats: 6,
    calories: 280,
    quantity: '1 serving',
  },
  {
    id: '3',
    name: 'Tofu Stir Fry',
    protein: 15,
    carbs: 18,
    fats: 12,
    calories: 290,
    quantity: '1 plate',
  },
  {
    id: '4',
    name: 'Lentil Soup',
    protein: 14,
    carbs: 28,
    fats: 4,
    calories: 220,
    quantity: '1 bowl',
  },
];

const DEFAULT_RAW_MATERIALS: RawMaterial[] = [
  { id: 'raw-peanut', name: 'Peanut', proteinPer100g: 25.8, carbsPer100g: 16.1, fatsPer100g: 49.2, caloriesPer100g: 567 },
  { id: 'raw-tofu', name: 'Tofu', proteinPer100g: 8.1, carbsPer100g: 1.9, fatsPer100g: 4.8, caloriesPer100g: 76 },
  { id: 'raw-oats', name: 'Oats', proteinPer100g: 16.9, carbsPer100g: 66.3, fatsPer100g: 6.9, caloriesPer100g: 389 },
  { id: 'raw-chickpea', name: 'Chickpea', proteinPer100g: 19.3, carbsPer100g: 60.7, fatsPer100g: 6, caloriesPer100g: 364 },
  { id: 'raw-almond', name: 'Almond', proteinPer100g: 21.2, carbsPer100g: 21.6, fatsPer100g: 49.9, caloriesPer100g: 579 },
  { id: 'raw-soy-chunks', name: 'Soy Chunks', proteinPer100g: 52, carbsPer100g: 33, fatsPer100g: 0.5, caloriesPer100g: 345 },
];

const MACRO_CONFIG = [
  { key: 'protein', label: 'Protein', color: '#22C55E', icon: 'barbell-outline' },
  { key: 'carbs', label: 'Carbs', color: '#3B82F6', icon: 'flash-outline' },
  { key: 'fats', label: 'Fats', color: '#F59E0B', icon: 'water-outline' },
] as const;

type MacroKey = (typeof MACRO_CONFIG)[number]['key'];

function parsePositiveNumber(value: string) {
  const parsed = parseFloat(value);
  return parsed > 0 ? parsed : 0;
}

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

function getRecipeUnitLabel(quantity: string) {
  const cleaned = quantity.trim().replace(/^1\s+/i, '');
  if (!cleaned) {
    return 'servings';
  }

  if (cleaned.endsWith('s')) {
    return cleaned;
  }

  return `${cleaned}s`;
}

function mergeRawMaterials(savedMaterials: RawMaterial[]) {
  const merged = [...DEFAULT_RAW_MATERIALS];
  const names = new Set(DEFAULT_RAW_MATERIALS.map((item) => normalizeName(item.name)));

  savedMaterials.forEach((item) => {
    const normalized = normalizeName(item.name);
    if (!normalized || names.has(normalized)) {
      return;
    }

    names.add(normalized);
    merged.push(item);
  });

  return merged.sort((a, b) => a.name.localeCompare(b.name));
}

export function AddNutritionModal({ visible, onClose, onAddNutrition }: AddNutritionModalProps) {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const [selectedMode, setSelectedMode] = useState<Mode>('recipe');
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');
  const [rawSearchQuery, setRawSearchQuery] = useState('');
  const [directInput, setDirectInput] = useState<Record<MacroKey, string>>({
    protein: '',
    carbs: '',
    fats: '',
  });
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeQuantity, setRecipeQuantity] = useState('1');
  const [rawQuantity, setRawQuantity] = useState('10');
  const [selectedRawMaterial, setSelectedRawMaterial] = useState<RawMaterial | null>(null);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>(DEFAULT_RAW_MATERIALS);
  const [customRawInput, setCustomRawInput] = useState({
    protein: '',
    carbs: '',
    fats: '',
    calories: '',
  });

  useEffect(() => {
    const loadRawMaterials = async () => {
      try {
        const stored = await AsyncStorage.getItem(RAW_MATERIALS_STORAGE_KEY);
        if (!stored) {
          setRawMaterials(mergeRawMaterials([]));
          return;
        }

        const parsed = JSON.parse(stored) as RawMaterial[];
        setRawMaterials(mergeRawMaterials(Array.isArray(parsed) ? parsed : []));
      } catch {
        setRawMaterials(mergeRawMaterials([]));
      }
    };

    loadRawMaterials();
  }, []);

  useEffect(() => {
    if (!visible) {
      setSelectedMode('recipe');
      setRecipeSearchQuery('');
      setRawSearchQuery('');
      setSelectedRecipe(null);
      setRecipeQuantity('1');
      setRawQuantity('10');
      setSelectedRawMaterial(null);
      setDirectInput({ protein: '', carbs: '', fats: '' });
      setCustomRawInput({ protein: '', carbs: '', fats: '', calories: '' });
    }
  }, [visible]);

  const cardBackground = effectiveMode === 'dark' ? colors.card : '#FFFFFF';
  const subtleBackground = effectiveMode === 'dark' ? colors.background : '#F8FAFC';
  const borderColor = effectiveMode === 'dark' ? 'rgba(255,255,255,0.08)' : '#E5E7EB';

  const quantityNumber = parsePositiveNumber(recipeQuantity);
  const rawQuantityNumber = parsePositiveNumber(rawQuantity);
  const trimmedRawSearch = rawSearchQuery.trim();

  const filteredRecipes = useMemo(() => {
    const query = recipeSearchQuery.trim().toLowerCase();
    if (!query) {
      return MOCK_RECIPES;
    }

    return MOCK_RECIPES.filter((recipe) => recipe.name.toLowerCase().includes(query));
  }, [recipeSearchQuery]);

  const filteredRawMaterials = useMemo(() => {
    const query = trimmedRawSearch.toLowerCase();
    if (!query) {
      return rawMaterials;
    }

    return rawMaterials.filter((item) => item.name.toLowerCase().includes(query));
  }, [rawMaterials, trimmedRawSearch]);

  const exactRawMatch = useMemo(
    () => rawMaterials.find((item) => normalizeName(item.name) === normalizeName(trimmedRawSearch)) ?? null,
    [rawMaterials, trimmedRawSearch]
  );

  const showCustomRawForm = Boolean(trimmedRawSearch && !exactRawMatch && filteredRawMaterials.length === 0);

  const recipePreview = useMemo(() => {
    if (!selectedRecipe || quantityNumber <= 0) {
      return null;
    }

    return {
      calories: Math.round(selectedRecipe.calories * quantityNumber),
      protein: +(selectedRecipe.protein * quantityNumber).toFixed(1),
      carbs: +(selectedRecipe.carbs * quantityNumber).toFixed(1),
      fats: +(selectedRecipe.fats * quantityNumber).toFixed(1),
    };
  }, [quantityNumber, selectedRecipe]);

  const rawPreview = useMemo(() => {
    if (!selectedRawMaterial || rawQuantityNumber <= 0) {
      return null;
    }

    const multiplier = rawQuantityNumber / 100;
    return {
      calories: +(selectedRawMaterial.caloriesPer100g * multiplier).toFixed(1),
      protein: +(selectedRawMaterial.proteinPer100g * multiplier).toFixed(1),
      carbs: +(selectedRawMaterial.carbsPer100g * multiplier).toFixed(1),
      fats: +(selectedRawMaterial.fatsPer100g * multiplier).toFixed(1),
    };
  }, [rawQuantityNumber, selectedRawMaterial]);

  const customPer100g = useMemo(
    () => ({
      protein: parsePositiveNumber(customRawInput.protein),
      carbs: parsePositiveNumber(customRawInput.carbs),
      fats: parsePositiveNumber(customRawInput.fats),
      calories: parsePositiveNumber(customRawInput.calories),
    }),
    [customRawInput]
  );

  const customRawPreview = useMemo(() => {
    if (!showCustomRawForm || rawQuantityNumber <= 0) {
      return null;
    }

    const multiplier = rawQuantityNumber / 100;
    return {
      calories: +(customPer100g.calories * multiplier).toFixed(1),
      protein: +(customPer100g.protein * multiplier).toFixed(1),
      carbs: +(customPer100g.carbs * multiplier).toFixed(1),
      fats: +(customPer100g.fats * multiplier).toFixed(1),
    };
  }, [customPer100g, rawQuantityNumber, showCustomRawForm]);

  const directTotals = useMemo(
    () =>
      MACRO_CONFIG.reduce(
        (acc, item) => {
          acc[item.key] = parsePositiveNumber(directInput[item.key]);
          return acc;
        },
        { protein: 0, carbs: 0, fats: 0 } as Record<MacroKey, number>
      ),
    [directInput]
  );

  const totalDirectMacros = directTotals.protein + directTotals.carbs + directTotals.fats;
  const totalCustomRawMacros = customPer100g.protein + customPer100g.carbs + customPer100g.fats;
  const canAddRecipe = Boolean(selectedRecipe && quantityNumber > 0);
  const canAddRawExisting = Boolean(selectedRawMaterial && rawQuantityNumber > 0 && rawPreview);
  const canAddRawCustom = Boolean(showCustomRawForm && rawQuantityNumber > 0 && totalCustomRawMacros > 0);
  const canAddDirect = totalDirectMacros > 0;

  const applyMacroTotals = (totals: { protein: number; carbs: number; fats: number }) => {
    onAddNutrition('protein', totals.protein);
    onAddNutrition('carbs', totals.carbs);
    onAddNutrition('fats', totals.fats);
  };

  const handleRecipeAdd = () => {
    if (!canAddRecipe || !recipePreview) {
      return;
    }

    applyMacroTotals(recipePreview);
    onClose();
  };

  const saveCustomRawMaterial = async () => {
    const savedItem: RawMaterial = {
      id: `raw-custom-${Date.now()}`,
      name: trimmedRawSearch,
      proteinPer100g: customPer100g.protein,
      carbsPer100g: customPer100g.carbs,
      fatsPer100g: customPer100g.fats,
      caloriesPer100g: customPer100g.calories,
      isCustom: true,
    };

    const nextRawMaterials = mergeRawMaterials([...rawMaterials, savedItem]);
    setRawMaterials(nextRawMaterials);
    setSelectedRawMaterial(savedItem);

    const customOnly = nextRawMaterials.filter((item) => item.isCustom);
    await AsyncStorage.setItem(RAW_MATERIALS_STORAGE_KEY, JSON.stringify(customOnly));

    return savedItem;
  };

  const handleRawMaterialAdd = async () => {
    if (canAddRawExisting && rawPreview) {
      applyMacroTotals(rawPreview);
      onClose();
      return;
    }

    if (!canAddRawCustom || !customRawPreview) {
      return;
    }

    applyMacroTotals(customRawPreview);

    try {
      await saveCustomRawMaterial();
    } catch {
      // Keep the user's nutrition entry even if persistence fails.
    }

    onClose();
  };

  const handleDirectAdd = () => {
    if (!canAddDirect) {
      return;
    }

    MACRO_CONFIG.forEach((item) => {
      const amount = directTotals[item.key];
      if (amount > 0) {
        onAddNutrition(item.key, amount);
      }
    });

    onClose();
  };

  const primaryButtonDisabled =
    selectedMode === 'recipe'
      ? !canAddRecipe
      : selectedMode === 'raw'
        ? !(canAddRawExisting || canAddRawCustom)
        : !canAddDirect;

  const primaryButtonLabel =
    selectedMode === 'recipe'
      ? 'Add Selected Meal'
      : selectedMode === 'raw'
        ? canAddRawCustom
          ? 'Save & Add Ingredient'
          : 'Add Raw Material'
        : 'Add Nutrition';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <View style={[styles.modalHeader, { paddingTop: 8, borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onClose} style={[styles.iconButton, { backgroundColor: subtleBackground, borderColor }]}>
            <Ionicons name="close" size={20} color={colors.text.primary} />
          </TouchableOpacity>

          <View style={styles.headerCopy}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Add Nutrition</Text>
            <Text style={[styles.modalSubtitle, { color: colors.text.secondary }]}>
              Add macros from meals, raw materials, or manual entry.
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.modalContent}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 20) + 120 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.modeSection, { backgroundColor: cardBackground, borderColor }]}>
            <Text style={[styles.sectionLabel, { color: colors.text.secondary }]}>Choose input method</Text>
            <View style={styles.modeButtons}>
              {[
                { key: 'recipe', label: 'Recipe', icon: 'restaurant-outline' },
                { key: 'raw', label: 'Raw Materials', icon: 'leaf-outline' },
                { key: 'direct', label: 'Manual', icon: 'create-outline' },
              ].map((mode) => {
                const active = selectedMode === mode.key;
                return (
                  <TouchableOpacity
                    key={mode.key}
                    style={[
                      styles.modeButton,
                      {
                        backgroundColor: active ? subtleBackground : 'transparent',
                        borderColor: active ? colors.text.primary : borderColor,
                      },
                    ]}
                    onPress={() => setSelectedMode(mode.key as Mode)}
                    activeOpacity={0.85}
                  >
                    <Ionicons name={mode.icon as never} size={18} color={colors.text.primary} />
                    <Text style={[styles.modeButtonText, { color: colors.text.primary }]}>{mode.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {selectedMode === 'recipe' ? (
            <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Select a meal</Text>
                <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                  Search your recipe list and preview the macros before adding.
                </Text>
              </View>

              <View style={[styles.searchBar, { backgroundColor: subtleBackground, borderColor }]}>
                <Ionicons name="search-outline" size={18} color={colors.text.secondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text.primary }]}
                  value={recipeSearchQuery}
                  onChangeText={setRecipeSearchQuery}
                  placeholder="Search recipe"
                  placeholderTextColor={colors.text.secondary}
                />
              </View>

              {filteredRecipes.length ? (
                filteredRecipes.map((recipe) => {
                  const selected = selectedRecipe?.id === recipe.id;
                  return (
                    <TouchableOpacity
                      key={recipe.id}
                      style={[
                        styles.recipeCard,
                        {
                          backgroundColor: selected ? subtleBackground : 'transparent',
                          borderColor: selected ? colors.text.primary : borderColor,
                        },
                      ]}
                      onPress={() => setSelectedRecipe(recipe)}
                      activeOpacity={0.9}
                    >
                      <View style={styles.recipeTopRow}>
                        <View style={styles.recipeCopy}>
                          <Text style={[styles.recipeName, { color: colors.text.primary }]}>{recipe.name}</Text>
                          <Text style={[styles.recipeMeta, { color: colors.text.secondary }]}>
                            {recipe.calories} cal per {recipe.quantity}
                          </Text>
                        </View>
                        {selected ? <Ionicons name="checkmark-circle" size={20} color={colors.text.primary} /> : null}
                      </View>

                      <View style={styles.recipeMacros}>
                        {MACRO_CONFIG.map((macro) => (
                          <View key={macro.key} style={[styles.macroPill, { backgroundColor: subtleBackground }]}>
                            <Text style={[styles.macroPillLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                            <Text style={[styles.macroPillValue, { color: colors.text.primary }]}>
                              {recipe[macro.key]}g
                            </Text>
                          </View>
                        ))}
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={[styles.emptyState, { backgroundColor: subtleBackground, borderColor }]}>
                  <Text style={[styles.emptyStateTitle, { color: colors.text.primary }]}>No recipe found</Text>
                  <Text style={[styles.emptyStateText, { color: colors.text.secondary }]}>
                    Try another name or switch to raw materials for ingredient-level nutrition.
                  </Text>
                </View>
              )}

              {selectedRecipe ? (
                <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor }]}>
                  <Text style={[styles.previewTitle, { color: colors.text.primary }]}>How much did you eat?</Text>
                  <Text style={[styles.previewHint, { color: colors.text.secondary }]}>
                    Enter how many {getRecipeUnitLabel(selectedRecipe.quantity)} you had.
                  </Text>
                  <View style={styles.quantityRow}>
                    <TextInput
                      style={[
                        styles.quantityInput,
                        { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                      ]}
                      value={recipeQuantity}
                      onChangeText={setRecipeQuantity}
                      placeholder="1"
                      placeholderTextColor={colors.text.secondary}
                      keyboardType="decimal-pad"
                    />
                    <Text style={[styles.quantityUnit, { color: colors.text.secondary }]}>{selectedRecipe.quantity}</Text>
                  </View>

                  {recipePreview ? (
                    <View style={styles.previewMetrics}>
                      <View style={styles.metricBlock}>
                        <Text style={[styles.metricValue, { color: colors.text.primary }]}>{recipePreview.calories}</Text>
                        <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>Calories</Text>
                      </View>
                      {MACRO_CONFIG.map((macro) => (
                        <View key={macro.key} style={styles.metricBlock}>
                          <Text style={[styles.metricValue, { color: colors.text.primary }]}>{recipePreview[macro.key]}g</Text>
                          <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                      Enter a valid quantity greater than zero.
                    </Text>
                  )}
                </View>
              ) : null}
            </View>
          ) : null}

          {selectedMode === 'raw' ? (
            <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Raw materials</Text>
                <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                  Search ingredients like peanut or tofu. If we do not have it, save it once and reuse it later.
                </Text>
              </View>

              <View style={[styles.searchBar, { backgroundColor: subtleBackground, borderColor }]}>
                <Ionicons name="search-outline" size={18} color={colors.text.secondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text.primary }]}
                  value={rawSearchQuery}
                  onChangeText={(text) => {
                    setRawSearchQuery(text);
                    setSelectedRawMaterial(null);
                  }}
                  placeholder="Search raw material"
                  placeholderTextColor={colors.text.secondary}
                />
              </View>

              {!!filteredRawMaterials.length && (
                <View style={styles.rawList}>
                  {filteredRawMaterials.map((item) => {
                    const selected = selectedRawMaterial?.id === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.recipeCard,
                          {
                            backgroundColor: selected ? subtleBackground : 'transparent',
                            borderColor: selected ? colors.text.primary : borderColor,
                          },
                        ]}
                        onPress={() => {
                          setSelectedRawMaterial(item);
                          setRawSearchQuery(item.name);
                        }}
                        activeOpacity={0.9}
                      >
                        <View style={styles.recipeTopRow}>
                          <View style={styles.recipeCopy}>
                            <Text style={[styles.recipeName, { color: colors.text.primary }]}>{item.name}</Text>
                            <Text style={[styles.recipeMeta, { color: colors.text.secondary }]}>
                              {item.caloriesPer100g} cal per 100g
                            </Text>
                          </View>
                          {selected ? <Ionicons name="checkmark-circle" size={20} color={colors.text.primary} /> : null}
                        </View>

                        <View style={styles.recipeMacros}>
                          {MACRO_CONFIG.map((macro) => (
                            <View key={macro.key} style={[styles.macroPill, { backgroundColor: subtleBackground }]}>
                              <Text style={[styles.macroPillLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                              <Text style={[styles.macroPillValue, { color: colors.text.primary }]}>
                                {item[`${macro.key}Per100g` as const]}g
                              </Text>
                            </View>
                          ))}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor }]}>
                <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Weight</Text>
                <Text style={[styles.previewHint, { color: colors.text.secondary }]}>
                  Enter the ingredient weight in grams, like 10g almond or 25g peanut.
                </Text>
                <View style={styles.quantityRow}>
                  <TextInput
                    style={[
                      styles.quantityInput,
                      { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                    ]}
                    value={rawQuantity}
                    onChangeText={setRawQuantity}
                    placeholder="10"
                    placeholderTextColor={colors.text.secondary}
                    keyboardType="decimal-pad"
                  />
                  <Text style={[styles.quantityUnit, { color: colors.text.secondary }]}>grams</Text>
                </View>

                {rawPreview ? (
                  <View style={styles.previewMetrics}>
                    <View style={styles.metricBlock}>
                      <Text style={[styles.metricValue, { color: colors.text.primary }]}>{rawPreview.calories}</Text>
                      <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>Calories</Text>
                    </View>
                    {MACRO_CONFIG.map((macro) => (
                      <View key={macro.key} style={styles.metricBlock}>
                        <Text style={[styles.metricValue, { color: colors.text.primary }]}>{rawPreview[macro.key]}g</Text>
                        <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : selectedRawMaterial ? (
                  <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                    Enter a valid quantity greater than zero.
                  </Text>
                ) : (
                  <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                    Select an ingredient above to preview its nutrition for the entered grams.
                  </Text>
                )}
              </View>

              {showCustomRawForm ? (
                <View style={[styles.customRawCard, { backgroundColor: subtleBackground, borderColor }]}>
                  <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Add "{trimmedRawSearch}"</Text>
                  <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                    Enter values per 100g. We will save this raw material for future use.
                  </Text>

                  <View style={styles.directGrid}>
                    {[
                      { key: 'protein', label: 'Protein / 100g' },
                      { key: 'carbs', label: 'Carbs / 100g' },
                      { key: 'fats', label: 'Fats / 100g' },
                      { key: 'calories', label: 'Calories / 100g' },
                    ].map((field) => (
                      <View key={field.key} style={styles.customField}>
                        <Text style={[styles.inputLabel, { color: colors.text.primary }]}>{field.label}</Text>
                        <TextInput
                          style={[
                            styles.directInput,
                            styles.fullWidthInput,
                            { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                          ]}
                          value={customRawInput[field.key as keyof typeof customRawInput]}
                          onChangeText={(text) =>
                            setCustomRawInput((prev) => ({ ...prev, [field.key]: text }))
                          }
                          placeholder="0"
                          placeholderTextColor={colors.text.secondary}
                          keyboardType="decimal-pad"
                        />
                      </View>
                    ))}
                  </View>

                  {customRawPreview ? (
                    <View style={styles.previewMetrics}>
                      <View style={styles.metricBlock}>
                        <Text style={[styles.metricValue, { color: colors.text.primary }]}>{customRawPreview.calories}</Text>
                        <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>Calories</Text>
                      </View>
                      {MACRO_CONFIG.map((macro) => (
                        <View key={macro.key} style={styles.metricBlock}>
                          <Text style={[styles.metricValue, { color: colors.text.primary }]}>{customRawPreview[macro.key]}g</Text>
                          <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                      Add at least one macro value to save this raw material.
                    </Text>
                  )}
                </View>
              ) : null}
            </View>
          ) : null}

          {selectedMode === 'direct' ? (
            <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Manual entry</Text>
                <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                  Add only the macros you want to count right now.
                </Text>
              </View>

              {MACRO_CONFIG.map((item) => (
                <View key={item.key} style={[styles.directRow, { borderColor }]}>
                  <View style={styles.directCopy}>
                    <View style={[styles.directIcon, { backgroundColor: subtleBackground }]}>
                      <Ionicons name={item.icon as never} size={16} color={colors.text.primary} />
                    </View>
                    <View>
                      <Text style={[styles.directLabel, { color: colors.text.primary }]}>{item.label}</Text>
                      <Text style={[styles.directHint, { color: colors.text.secondary }]}>grams</Text>
                    </View>
                  </View>
                  <TextInput
                    style={[
                      styles.directInput,
                      { backgroundColor: subtleBackground, borderColor, color: colors.text.primary },
                    ]}
                    value={directInput[item.key]}
                    onChangeText={(text) => setDirectInput((prev) => ({ ...prev, [item.key]: text }))}
                    placeholder="0"
                    placeholderTextColor={colors.text.secondary}
                    keyboardType="decimal-pad"
                  />
                </View>
              ))}

              <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor }]}>
                <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Ready to add</Text>
                <Text style={[styles.previewHint, { color: colors.text.secondary }]}>
                  Or enter macros directly if you already know the exact values.
                </Text>
                <View style={styles.previewMetrics}>
                  {MACRO_CONFIG.map((macro) => (
                    <View key={macro.key} style={styles.metricBlock}>
                      <Text style={[styles.metricValue, { color: colors.text.primary }]}>{directTotals[macro.key]}g</Text>
                      <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: borderColor, backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: subtleBackground, borderColor }]}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.primaryButton,
              {
                backgroundColor: colors.text.primary,
                opacity: primaryButtonDisabled ? 0.45 : 1,
              },
            ]}
            onPress={
              selectedMode === 'recipe'
                ? handleRecipeAdd
                : selectedMode === 'raw'
                  ? handleRawMaterialAdd
                  : handleDirectAdd
            }
            disabled={primaryButtonDisabled}
            activeOpacity={0.88}
          >
            <Text style={[styles.primaryButtonText, { color: colors.background }]}>{primaryButtonLabel}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    paddingTop: 1,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  modalSubtitle: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
  },
  modalContent: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 16,
  },
  modeSection: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  modeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  modeButton: {
    minWidth: '30%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHint: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  recipeCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  recipeTopRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  recipeCopy: {
    flex: 1,
  },
  recipeName: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  recipeMeta: {
    marginTop: 4,
    fontSize: 13,
  },
  recipeMacros: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  macroPill: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  macroPillLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  macroPillValue: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '800',
  },
  previewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 4,
  },
  previewTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  previewHint: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quantityInput: {
    width: 88,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 18,
    fontWeight: '700',
  },
  quantityUnit: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  previewMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  metricBlock: {
    minWidth: 68,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  metricLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 13,
    lineHeight: 18,
  },
  rawList: {
    marginBottom: 2,
  },
  customRawCard: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  directGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  customField: {
    width: '47%',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  fullWidthInput: {
    width: '100%',
    textAlign: 'left',
  },
  emptyState: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 4,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyStateText: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  directRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  directCopy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  directIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  directHint: {
    marginTop: 2,
    fontSize: 12,
  },
  directInput: {
    width: 84,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1.4,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
  },
});
