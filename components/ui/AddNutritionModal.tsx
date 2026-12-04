import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@realm/react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MealSource, MealType } from '../../db/schemas/MealLogSchema';
import { Recipe as RealmRecipe } from '../../db/schemas/RecipeSchema';
import { useThemeColors } from '../../hooks/useThemeColors';
import { getDefaultMealType, type LogNutritionInput } from '../../hooks/useMealLog';
import type { Recipe as ConverterRecipe } from '../../store/slices/recipeConverterSlice';

const recipesJson: ConverterRecipe[] = require('../../data/recipe_converter/recipes.json');

interface AddNutritionModalProps {
  visible: boolean;
  onClose: () => void;
  onLogEntry?: (entry: LogNutritionInput) => void;
  onAddNutrition?: (type: string, amount: number) => void;
}

interface NutritionRecipeOption {
  id: string;
  name: string;
  protein: number;
  carbs: number;
  fats: number;
  calories: number;
  quantity: string;
  subtitle?: string;
  isCustom?: boolean;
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
const CUSTOM_RECIPES_STORAGE_KEY = 'add-nutrition-custom-recipes-v1';

const MEAL_TYPES: { key: MealType; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'Breakfast', icon: 'sunny-outline' },
  { key: 'Lunch', icon: 'restaurant-outline' },
  { key: 'Snack', icon: 'cafe-outline' },
  { key: 'Dinner', icon: 'moon-outline' },
];

const QUICK_WEIGHTS = ['10', '25', '50', '100', '150'];

const DEFAULT_RAW_MATERIALS: RawMaterial[] = [
  { id: 'raw-peanut', name: 'Peanut', proteinPer100g: 25.8, carbsPer100g: 16.1, fatsPer100g: 49.2, caloriesPer100g: 567 },
  { id: 'raw-tofu', name: 'Tofu', proteinPer100g: 8.1, carbsPer100g: 1.9, fatsPer100g: 4.8, caloriesPer100g: 76 },
  { id: 'raw-oats', name: 'Oats', proteinPer100g: 16.9, carbsPer100g: 66.3, fatsPer100g: 6.9, caloriesPer100g: 389 },
  { id: 'raw-chickpea', name: 'Chickpea', proteinPer100g: 19.3, carbsPer100g: 60.7, fatsPer100g: 6, caloriesPer100g: 364 },
  { id: 'raw-almond', name: 'Almond', proteinPer100g: 21.2, carbsPer100g: 21.6, fatsPer100g: 49.9, caloriesPer100g: 579 },
  { id: 'raw-soy-chunks', name: 'Soy Chunks', proteinPer100g: 52, carbsPer100g: 33, fatsPer100g: 0.5, caloriesPer100g: 345 },
  { id: 'raw-moong-dal', name: 'Moong Dal (Dry)', proteinPer100g: 24, carbsPer100g: 60, fatsPer100g: 1.2, caloriesPer100g: 347 },
  { id: 'raw-chia', name: 'Chia Seeds', proteinPer100g: 16.5, carbsPer100g: 42.1, fatsPer100g: 30.7, caloriesPer100g: 486 },
];

const MACRO_CONFIG = [
  { key: 'protein', label: 'Protein', color: '#22C55E', icon: 'barbell-outline' },
  { key: 'carbs', label: 'Carbs', color: '#3B82F6', icon: 'flash-outline' },
  { key: 'fats', label: 'Fats', color: '#F59E0B', icon: 'water-outline' },
] as const;

type MacroKey = (typeof MACRO_CONFIG)[number]['key'];

function parsePositiveNumber(value: string) {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

function getRecipeUnitLabel(quantity: string) {
  const cleaned = quantity.trim().replace(/^1\s+/i, '');
  if (!cleaned) return 'servings';
  return cleaned.endsWith('s') ? cleaned : `${cleaned}s`;
}

function mergeRawMaterials(savedMaterials: RawMaterial[]) {
  const merged = [...DEFAULT_RAW_MATERIALS];
  const names = new Set(DEFAULT_RAW_MATERIALS.map((item) => normalizeName(item.name)));

  savedMaterials.forEach((item) => {
    const normalized = normalizeName(item.name);
    if (!normalized || names.has(normalized)) return;
    names.add(normalized);
    merged.push(item);
  });

  return merged.sort((a, b) => a.name.localeCompare(b.name));
}

export function AddNutritionModal({
  visible,
  onClose,
  onLogEntry,
  onAddNutrition,
}: AddNutritionModalProps) {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const realmRecipes = useQuery(RealmRecipe);

  const [selectedMode, setSelectedMode] = useState<Mode>('recipe');
  const [mealType, setMealType] = useState<MealType>(() => getDefaultMealType());
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');
  const [rawSearchQuery, setRawSearchQuery] = useState('');

  // Recipe mode state
  const [selectedRecipe, setSelectedRecipe] = useState<NutritionRecipeOption | null>(null);
  const [recipeQuantity, setRecipeQuantity] = useState('1');
  const [customRecipes, setCustomRecipes] = useState<NutritionRecipeOption[]>([]);
  const [showCreateRecipe, setShowCreateRecipe] = useState(false);
  const [newRecipeForm, setNewRecipeForm] = useState({
    name: '',
    quantity: '1 serving',
    calories: '',
    protein: '',
    carbs: '',
    fats: '',
  });

  // Raw material mode state
  const [rawQuantity, setRawQuantity] = useState('25');
  const [selectedRawMaterial, setSelectedRawMaterial] = useState<RawMaterial | null>(null);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>(DEFAULT_RAW_MATERIALS);
  const [customRawInput, setCustomRawInput] = useState({
    protein: '',
    carbs: '',
    fats: '',
    calories: '',
  });

  // Manual mode state
  const [manualLabel, setManualLabel] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [directInput, setDirectInput] = useState<Record<MacroKey, string>>({
    protein: '',
    carbs: '',
    fats: '',
  });

  useEffect(() => {
    const loadSavedItems = async () => {
      try {
        const [storedRaw, storedRecipes] = await Promise.all([
          AsyncStorage.getItem(RAW_MATERIALS_STORAGE_KEY),
          AsyncStorage.getItem(CUSTOM_RECIPES_STORAGE_KEY),
        ]);

        if (storedRaw) {
          const parsedRaw = JSON.parse(storedRaw) as RawMaterial[];
          setRawMaterials(mergeRawMaterials(Array.isArray(parsedRaw) ? parsedRaw : []));
        }
        if (storedRecipes) {
          const parsedRecipes = JSON.parse(storedRecipes) as NutritionRecipeOption[];
          setCustomRecipes(Array.isArray(parsedRecipes) ? parsedRecipes : []);
        }
      } catch {
        setRawMaterials(mergeRawMaterials([]));
      }
    };

    loadSavedItems();
  }, []);

  useEffect(() => {
    if (visible) {
      setMealType(getDefaultMealType());
    } else {
      setSelectedMode('recipe');
      setRecipeSearchQuery('');
      setRawSearchQuery('');
      setSelectedRecipe(null);
      setRecipeQuantity('1');
      setShowCreateRecipe(false);
      setNewRecipeForm({ name: '', quantity: '1 serving', calories: '', protein: '', carbs: '', fats: '' });
      setRawQuantity('25');
      setSelectedRawMaterial(null);
      setManualLabel('');
      setManualCalories('');
      setDirectInput({ protein: '', carbs: '', fats: '' });
      setCustomRawInput({ protein: '', carbs: '', fats: '', calories: '' });
    }
  }, [visible]);

  const cardBackground = effectiveMode === 'dark' ? colors.card : '#FFFFFF';
  const subtleBackground = effectiveMode === 'dark' ? colors.background : '#F8FAFC';
  const borderColor = effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : '#E5E7EB';

  const allRecipeOptions = useMemo<NutritionRecipeOption[]>(() => {
    const fromJson: NutritionRecipeOption[] = recipesJson.map((r) => ({
      id: r.id,
      name: r.name,
      calories: r.nutrition?.calories ?? 0,
      protein: r.nutrition?.protein ?? 0,
      carbs: r.nutrition?.carbs ?? 0,
      fats: r.nutrition?.fat ?? 0,
      quantity: '1 serving',
      subtitle: `${r.cuisine} · ${r.meal_type}`,
    }));

    const fromRealm: NutritionRecipeOption[] = Array.from(realmRecipes).map((r) => ({
      id: `realm-${r._id}`,
      name: r.title,
      calories: r.calories,
      protein: r.protein,
      carbs: Math.max(0, Math.round((r.calories - r.protein * 4) / 6)),
      fats: Math.max(0, Math.round((r.calories - r.protein * 4) / 27)),
      quantity: '1 serving',
      subtitle: r.category,
    }));

    const seen = new Set<string>();
    const combined: NutritionRecipeOption[] = [];
    for (const item of [...customRecipes, ...fromRealm, ...fromJson]) {
      const key = normalizeName(item.name);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    return combined;
  }, [customRecipes, realmRecipes]);

  const quantityNumber = parsePositiveNumber(recipeQuantity);
  const rawQuantityNumber = parsePositiveNumber(rawQuantity);
  const trimmedRawSearch = rawSearchQuery.trim();

  const filteredRecipes = useMemo(() => {
    const query = recipeSearchQuery.trim().toLowerCase();
    if (!query) return allRecipeOptions;
    return allRecipeOptions.filter(
      (recipe) =>
        recipe.name.toLowerCase().includes(query) ||
        recipe.subtitle?.toLowerCase().includes(query)
    );
  }, [allRecipeOptions, recipeSearchQuery]);

  const filteredRawMaterials = useMemo(() => {
    const query = trimmedRawSearch.toLowerCase();
    if (!query) return rawMaterials;
    return rawMaterials.filter((item) => item.name.toLowerCase().includes(query));
  }, [rawMaterials, trimmedRawSearch]);

  const exactRawMatch = useMemo(
    () => rawMaterials.find((item) => normalizeName(item.name) === normalizeName(trimmedRawSearch)) ?? null,
    [rawMaterials, trimmedRawSearch]
  );

  const showCustomRawForm = Boolean(trimmedRawSearch && !exactRawMatch && filteredRawMaterials.length === 0);

  const recipePreview = useMemo(() => {
    if (!selectedRecipe || quantityNumber <= 0) return null;
    return {
      calories: Math.round(selectedRecipe.calories * quantityNumber),
      protein: +(selectedRecipe.protein * quantityNumber).toFixed(1),
      carbs: +(selectedRecipe.carbs * quantityNumber).toFixed(1),
      fats: +(selectedRecipe.fats * quantityNumber).toFixed(1),
    };
  }, [quantityNumber, selectedRecipe]);

  const rawPreview = useMemo(() => {
    if (!selectedRawMaterial || rawQuantityNumber <= 0) return null;
    const multiplier = rawQuantityNumber / 100;
    return {
      calories: Math.round(selectedRawMaterial.caloriesPer100g * multiplier),
      protein: +(selectedRawMaterial.proteinPer100g * multiplier).toFixed(1),
      carbs: +(selectedRawMaterial.carbsPer100g * multiplier).toFixed(1),
      fats: +(selectedRawMaterial.fatsPer100g * multiplier).toFixed(1),
    };
  }, [rawQuantityNumber, selectedRawMaterial]);

  const customPer100g = useMemo(() => {
    const protein = parsePositiveNumber(customRawInput.protein);
    const carbs = parsePositiveNumber(customRawInput.carbs);
    const fats = parsePositiveNumber(customRawInput.fats);
    const enteredCalories = parsePositiveNumber(customRawInput.calories);
    return {
      protein,
      carbs,
      fats,
      calories: enteredCalories > 0 ? enteredCalories : Math.round(protein * 4 + carbs * 4 + fats * 9),
    };
  }, [customRawInput]);

  const customRawPreview = useMemo(() => {
    if (!showCustomRawForm || rawQuantityNumber <= 0) return null;
    const multiplier = rawQuantityNumber / 100;
    return {
      calories: Math.round(customPer100g.calories * multiplier),
      protein: +(customPer100g.protein * multiplier).toFixed(1),
      carbs: +(customPer100g.carbs * multiplier).toFixed(1),
      fats: +(customPer100g.fats * multiplier).toFixed(1),
    };
  }, [customPer100g, rawQuantityNumber, showCustomRawForm]);

  const directTotals = useMemo(() => {
    const protein = parsePositiveNumber(directInput.protein);
    const carbs = parsePositiveNumber(directInput.carbs);
    const fats = parsePositiveNumber(directInput.fats);
    const enteredCal = parsePositiveNumber(manualCalories);
    const estimatedCal = Math.round(protein * 4 + carbs * 4 + fats * 9);
    return {
      protein,
      carbs,
      fats,
      calories: enteredCal > 0 ? Math.round(enteredCal) : estimatedCal,
      isAutoCalories: enteredCal === 0 && estimatedCal > 0,
    };
  }, [directInput, manualCalories]);

  const totalDirectMacros = directTotals.protein + directTotals.carbs + directTotals.fats + directTotals.calories;
  const totalCustomRawMacros = customPer100g.protein + customPer100g.carbs + customPer100g.fats + customPer100g.calories;
  const canAddRecipe = Boolean(selectedRecipe && quantityNumber > 0);
  const canAddRawExisting = Boolean(selectedRawMaterial && rawQuantityNumber > 0 && rawPreview);
  const canAddRawCustom = Boolean(showCustomRawForm && rawQuantityNumber > 0 && totalCustomRawMacros > 0);
  const canAddDirect = totalDirectMacros > 0;

  const dispatchLog = (entry: {
    title: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    servings: number;
    source: MealSource;
    recipeId?: string;
  }) => {
    if (onLogEntry) {
      onLogEntry({
        ...entry,
        mealType,
      });
    } else if (onAddNutrition) {
      if (entry.calories > 0) onAddNutrition('calories', entry.calories * entry.servings);
      if (entry.protein > 0) onAddNutrition('protein', entry.protein * entry.servings);
      if (entry.carbs > 0) onAddNutrition('carbs', entry.carbs * entry.servings);
      if (entry.fats > 0) onAddNutrition('fats', entry.fats * entry.servings);
    }
  };

  const handleRecipeAdd = () => {
    if (!selectedRecipe || !canAddRecipe) return;
    dispatchLog({
      title: selectedRecipe.name,
      recipeId: selectedRecipe.id,
      calories: selectedRecipe.calories,
      protein: selectedRecipe.protein,
      carbs: selectedRecipe.carbs,
      fats: selectedRecipe.fats,
      servings: quantityNumber,
      source: 'recipe',
    });
    onClose();
  };

  const handleCreateCustomRecipe = async () => {
    const name = newRecipeForm.name.trim();
    const protein = parsePositiveNumber(newRecipeForm.protein);
    const carbs = parsePositiveNumber(newRecipeForm.carbs);
    const fats = parsePositiveNumber(newRecipeForm.fats);
    const enteredCal = parsePositiveNumber(newRecipeForm.calories);
    const calories = enteredCal > 0 ? Math.round(enteredCal) : Math.round(protein * 4 + carbs * 4 + fats * 9);
    if (!name || calories + protein + carbs + fats <= 0) return;

    const created: NutritionRecipeOption = {
      id: `custom-recipe-${Date.now()}`,
      name,
      quantity: newRecipeForm.quantity.trim() || '1 serving',
      calories,
      protein,
      carbs,
      fats,
      subtitle: 'Custom saved meal',
      isCustom: true,
    };

    const next = [created, ...customRecipes];
    setCustomRecipes(next);
    setSelectedRecipe(created);
    setShowCreateRecipe(false);
    setNewRecipeForm({ name: '', quantity: '1 serving', calories: '', protein: '', carbs: '', fats: '' });
    try {
      await AsyncStorage.setItem(CUSTOM_RECIPES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleDeleteCustomRecipe = async (id: string) => {
    const next = customRecipes.filter((item) => item.id !== id);
    setCustomRecipes(next);
    if (selectedRecipe?.id === id) setSelectedRecipe(null);
    try {
      await AsyncStorage.setItem(CUSTOM_RECIPES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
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

  const handleDeleteCustomRaw = async (id: string) => {
    const nextRawMaterials = rawMaterials.filter((item) => item.id !== id);
    setRawMaterials(nextRawMaterials);
    if (selectedRawMaterial?.id === id) setSelectedRawMaterial(null);
    try {
      const customOnly = nextRawMaterials.filter((item) => item.isCustom);
      await AsyncStorage.setItem(RAW_MATERIALS_STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore
    }
  };

  const handleRawMaterialAdd = async () => {
    if (canAddRawExisting && rawPreview && selectedRawMaterial) {
      dispatchLog({
        title: `${selectedRawMaterial.name} (${rawQuantityNumber}g)`,
        recipeId: selectedRawMaterial.id,
        calories: rawPreview.calories,
        protein: rawPreview.protein,
        carbs: rawPreview.carbs,
        fats: rawPreview.fats,
        servings: 1,
        source: 'raw',
      });
      onClose();
      return;
    }

    if (!canAddRawCustom || !customRawPreview) return;

    dispatchLog({
      title: `${trimmedRawSearch} (${rawQuantityNumber}g)`,
      calories: customRawPreview.calories,
      protein: customRawPreview.protein,
      carbs: customRawPreview.carbs,
      fats: customRawPreview.fats,
      servings: 1,
      source: 'raw',
    });

    try {
      await saveCustomRawMaterial();
    } catch {
      // keep user entry
    }

    onClose();
  };

  const handleDirectAdd = () => {
    if (!canAddDirect) return;
    dispatchLog({
      title: manualLabel.trim() || `${mealType} Manual Entry`,
      calories: directTotals.calories,
      protein: directTotals.protein,
      carbs: directTotals.carbs,
      fats: directTotals.fats,
      servings: 1,
      source: 'manual',
    });
    onClose();
  };

  const adjustRecipeQuantity = (delta: number) => {
    const next = Math.max(0.5, Math.round((quantityNumber + delta) * 2) / 2);
    setRecipeQuantity(String(next));
  };

  const adjustDirectMacro = (key: MacroKey, delta: number) => {
    const next = Math.max(0, parsePositiveNumber(directInput[key]) + delta);
    setDirectInput((prev) => ({ ...prev, [key]: String(next) }));
  };

  const primaryButtonDisabled =
    selectedMode === 'recipe'
      ? !canAddRecipe
      : selectedMode === 'raw'
        ? !(canAddRawExisting || canAddRawCustom)
        : !canAddDirect;

  const primaryButtonLabel =
    selectedMode === 'recipe'
      ? 'Log Selected Meal'
      : selectedMode === 'raw'
        ? canAddRawCustom
          ? 'Save & Log Ingredient'
          : 'Log Ingredient'
        : 'Log Nutrition';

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
              Saved locally to Today&apos;s Progress &amp; Nutrition History.
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.modalContent}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 20) + 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Meal Type Selector */}
          <View style={[styles.modeSection, { backgroundColor: cardBackground, borderColor }]}>
            <Text style={[styles.sectionLabel, { color: colors.text.secondary }]}>Meal slot</Text>
            <View style={styles.mealTypeRow}>
              {MEAL_TYPES.map((slot) => {
                const active = mealType === slot.key;
                return (
                  <TouchableOpacity
                    key={slot.key}
                    style={[
                      styles.mealTypePill,
                      {
                        backgroundColor: active ? '#16A34A' : subtleBackground,
                        borderColor: active ? '#16A34A' : borderColor,
                      },
                    ]}
                    onPress={() => setMealType(slot.key)}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name={slot.icon}
                      size={15}
                      color={active ? '#FFFFFF' : colors.text.secondary}
                    />
                    <Text
                      style={[
                        styles.mealTypeText,
                        { color: active ? '#FFFFFF' : colors.text.primary },
                      ]}
                    >
                      {slot.key}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text.secondary, marginTop: 14 }]}>
              Input method
            </Text>
            <View style={styles.modeButtons}>
              {[
                { key: 'recipe', label: 'Meals', icon: 'restaurant-outline' },
                { key: 'raw', label: 'Raw Items', icon: 'leaf-outline' },
                { key: 'direct', label: 'Manual', icon: 'create-outline' },
              ].map((mode) => {
                const active = selectedMode === mode.key;
                return (
                  <TouchableOpacity
                    key={mode.key}
                    style={[
                      styles.modeButton,
                      {
                        backgroundColor: active
                          ? effectiveMode === 'dark'
                            ? 'rgba(22, 163, 74, 0.2)'
                            : 'rgba(22, 163, 74, 0.12)'
                          : 'transparent',
                        borderColor: active ? '#16A34A' : borderColor,
                      },
                    ]}
                    onPress={() => setSelectedMode(mode.key as Mode)}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name={mode.icon as never}
                      size={18}
                      color={active ? colors.primaryText : colors.text.primary}
                    />
                    <Text
                      style={[
                        styles.modeButtonText,
                        { color: active ? colors.primaryText : colors.text.primary },
                      ]}
                    >
                      {mode.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {selectedMode === 'recipe' ? (
            <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionHeaderTextWrap}>
                  <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Select a meal</Text>
                  <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                    {filteredRecipes.length} vegan recipes available offline.
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.createCustomBtn, { borderColor: '#16A34A' }]}
                  onPress={() => setShowCreateRecipe((prev) => !prev)}
                  activeOpacity={0.85}
                >
                  <Ionicons name={showCreateRecipe ? 'close' : 'add'} size={16} color={colors.primaryText} />
                  <Text style={[styles.createCustomBtnText, { color: colors.primaryText }]}>
                    {showCreateRecipe ? 'Close' : 'Custom'}
                  </Text>
                </TouchableOpacity>
              </View>

              {showCreateRecipe ? (
                <View style={[styles.customRawCard, { backgroundColor: subtleBackground, borderColor, marginBottom: 14, marginTop: 0 }]}>
                  <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Save custom meal</Text>
                  <TextInput
                    style={[
                      styles.searchBar,
                      styles.customNameInput,
                      { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                    ]}
                    value={newRecipeForm.name}
                    onChangeText={(text) => setNewRecipeForm((prev) => ({ ...prev, name: text }))}
                    placeholder="Meal name (e.g., Besan Chilla)"
                    placeholderTextColor={colors.text.muted}
                  />
                  <View style={styles.directGrid}>
                    {[
                      { key: 'calories', label: 'Calories (optional)' },
                      { key: 'protein', label: 'Protein (g)' },
                      { key: 'carbs', label: 'Carbs (g)' },
                      { key: 'fats', label: 'Fats (g)' },
                    ].map((field) => (
                      <View key={field.key} style={styles.customField}>
                        <Text style={[styles.inputLabel, { color: colors.text.primary }]}>{field.label}</Text>
                        <TextInput
                          style={[
                            styles.directInput,
                            styles.fullWidthInput,
                            { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                          ]}
                          value={newRecipeForm[field.key as keyof typeof newRecipeForm]}
                          onChangeText={(text) =>
                            setNewRecipeForm((prev) => ({ ...prev, [field.key]: text }))
                          }
                          placeholder="0"
                          placeholderTextColor={colors.text.muted}
                          keyboardType="decimal-pad"
                        />
                      </View>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={styles.saveCustomMealBtn}
                    onPress={handleCreateCustomRecipe}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="bookmark-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.saveCustomMealBtnText}>Save Meal to List</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={[styles.searchBar, { backgroundColor: subtleBackground, borderColor }]}>
                <Ionicons name="search-outline" size={18} color={colors.text.secondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text.primary }]}
                  value={recipeSearchQuery}
                  onChangeText={setRecipeSearchQuery}
                  placeholder="Search meal, cuisine, or tag..."
                  placeholderTextColor={colors.text.muted}
                />
                {recipeSearchQuery ? (
                  <TouchableOpacity onPress={() => setRecipeSearchQuery('')}>
                    <Ionicons name="close-circle" size={18} color={colors.text.muted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {selectedRecipe ? (
                <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor: '#16A34A', marginBottom: 14 }]}>
                  <View style={styles.selectedHeaderRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.previewTitle, { color: colors.text.primary }]}>{selectedRecipe.name}</Text>
                      <Text style={[styles.previewHint, { color: colors.text.secondary, marginBottom: 8 }]}>
                        Adjust {getRecipeUnitLabel(selectedRecipe.quantity)} eaten:
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setSelectedRecipe(null)}>
                      <Text style={[styles.changeLink, { color: colors.primaryText }]}>Change</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.quantityRow}>
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: cardBackground, borderColor }]}
                      onPress={() => adjustRecipeQuantity(-0.5)}
                    >
                      <Ionicons name="remove" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                    <TextInput
                      style={[
                        styles.quantityInput,
                        { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                      ]}
                      value={recipeQuantity}
                      onChangeText={setRecipeQuantity}
                      placeholder="1"
                      placeholderTextColor={colors.text.muted}
                      keyboardType="decimal-pad"
                    />
                    <TouchableOpacity
                      style={[styles.stepperBtn, { backgroundColor: cardBackground, borderColor }]}
                      onPress={() => adjustRecipeQuantity(0.5)}
                    >
                      <Ionicons name="add" size={18} color={colors.text.primary} />
                    </TouchableOpacity>
                    <Text style={[styles.quantityUnit, { color: colors.text.secondary }]}>
                      {selectedRecipe.quantity}
                    </Text>
                  </View>

                  {recipePreview ? (
                    <View style={styles.previewMetrics}>
                      <View style={styles.metricBlock}>
                        <Text style={[styles.metricValue, { color: colors.text.primary }]}>{recipePreview.calories}</Text>
                        <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>Calories</Text>
                      </View>
                      {MACRO_CONFIG.map((macro) => (
                        <View key={macro.key} style={styles.metricBlock}>
                          <Text style={[styles.metricValue, { color: macro.color }]}>{recipePreview[macro.key]}g</Text>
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
                          borderColor: selected ? '#16A34A' : borderColor,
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
                            {recipe.subtitle ? ` · ${recipe.subtitle}` : ''}
                          </Text>
                        </View>
                        <View style={styles.recipeTopActions}>
                          {recipe.isCustom ? (
                            <TouchableOpacity
                              onPress={() => handleDeleteCustomRecipe(recipe.id)}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                              <Ionicons name="trash-outline" size={18} color={colors.text.muted} />
                            </TouchableOpacity>
                          ) : null}
                          {selected ? <Ionicons name="checkmark-circle" size={20} color="#16A34A" /> : null}
                        </View>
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
                    Tap &quot;Custom&quot; above to save this meal or switch to Raw Items / Manual.
                  </Text>
                </View>
              )}
            </View>
          ) : null}

          {selectedMode === 'raw' ? (
            <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Raw materials</Text>
                <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                  Search ingredients like peanut or tofu. Type a new name to save it once and reuse anytime.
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
                  placeholderTextColor={colors.text.muted}
                />
                {rawSearchQuery ? (
                  <TouchableOpacity
                    onPress={() => {
                      setRawSearchQuery('');
                      setSelectedRawMaterial(null);
                    }}
                  >
                    <Ionicons name="close-circle" size={18} color={colors.text.muted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor, marginBottom: 14 }]}>
                <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Weight (grams)</Text>
                <View style={styles.quickPresetRow}>
                  {QUICK_WEIGHTS.map((preset) => {
                    const active = rawQuantity === preset;
                    return (
                      <TouchableOpacity
                        key={preset}
                        onPress={() => setRawQuantity(preset)}
                        style={[
                          styles.presetPill,
                          {
                            backgroundColor: active ? '#16A34A' : cardBackground,
                            borderColor: active ? '#16A34A' : borderColor,
                          },
                        ]}
                      >
                        <Text style={[styles.presetPillText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                          {preset}g
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <View style={styles.quantityRow}>
                  <TextInput
                    style={[
                      styles.quantityInput,
                      { backgroundColor: cardBackground, borderColor, color: colors.text.primary },
                    ]}
                    value={rawQuantity}
                    onChangeText={setRawQuantity}
                    placeholder="25"
                    placeholderTextColor={colors.text.muted}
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
                        <Text style={[styles.metricValue, { color: macro.color }]}>{rawPreview[macro.key]}g</Text>
                        <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                      </View>
                    ))}
                  </View>
                ) : selectedRawMaterial ? (
                  <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                    Enter a valid weight greater than zero.
                  </Text>
                ) : (
                  <Text style={[styles.helperText, { color: colors.text.secondary }]}>
                    Select an ingredient below to preview its nutrition.
                  </Text>
                )}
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
                            borderColor: selected ? '#16A34A' : borderColor,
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
                          <View style={styles.recipeTopActions}>
                            {item.isCustom ? (
                              <TouchableOpacity
                                onPress={() => handleDeleteCustomRaw(item.id)}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                              >
                                <Ionicons name="trash-outline" size={18} color={colors.text.muted} />
                              </TouchableOpacity>
                            ) : null}
                            {selected ? <Ionicons name="checkmark-circle" size={20} color="#16A34A" /> : null}
                          </View>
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

              {showCustomRawForm ? (
                <View style={[styles.customRawCard, { backgroundColor: subtleBackground, borderColor }]}>
                  <Text style={[styles.previewTitle, { color: colors.text.primary }]}>
                    Add &quot;{trimmedRawSearch}&quot;
                  </Text>
                  <Text style={[styles.sectionHint, { color: colors.text.secondary }]}>
                    Enter values per 100g. Calories auto-calculate if left blank.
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
                          placeholderTextColor={colors.text.muted}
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
                          <Text style={[styles.metricValue, { color: macro.color }]}>{customRawPreview[macro.key]}g</Text>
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
                  Name your entry and enter macros. Calories auto-calculate if left blank.
                </Text>
              </View>

              <TextInput
                style={[
                  styles.searchBar,
                  styles.customNameInput,
                  { backgroundColor: subtleBackground, borderColor, color: colors.text.primary },
                ]}
                value={manualLabel}
                onChangeText={setManualLabel}
                placeholder="Item name (e.g., Soy Protein Shake)"
                placeholderTextColor={colors.text.muted}
              />

              <View style={[styles.directRow, { borderColor }]}>
                <View style={styles.directCopy}>
                  <View style={[styles.directIcon, { backgroundColor: subtleBackground }]}>
                    <Ionicons name="flame-outline" size={16} color={colors.primaryText} />
                  </View>
                  <View>
                    <Text style={[styles.directLabel, { color: colors.text.primary }]}>Calories</Text>
                    <Text style={[styles.directHint, { color: colors.text.secondary }]}>
                      {directTotals.isAutoCalories ? 'auto-calculated' : 'kcal'}
                    </Text>
                  </View>
                </View>
                <TextInput
                  style={[
                    styles.directInput,
                    { backgroundColor: subtleBackground, borderColor, color: colors.text.primary },
                  ]}
                  value={manualCalories}
                  onChangeText={setManualCalories}
                  placeholder={directTotals.isAutoCalories ? String(directTotals.calories) : '0'}
                  placeholderTextColor={colors.text.muted}
                  keyboardType="decimal-pad"
                />
              </View>

              {MACRO_CONFIG.map((item) => (
                <View key={item.key} style={[styles.directBlock, { borderColor }]}>
                  <View style={styles.directRowTop}>
                    <View style={styles.directCopy}>
                      <View style={[styles.directIcon, { backgroundColor: `${item.color}1A` }]}>
                        <Ionicons name={item.icon as never} size={16} color={item.color} />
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
                      placeholderTextColor={colors.text.muted}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  <View style={styles.quickMacroRow}>
                    {[5, 10, 25].map((delta) => (
                      <TouchableOpacity
                        key={delta}
                        onPress={() => adjustDirectMacro(item.key, delta)}
                        style={[styles.macroQuickPill, { backgroundColor: subtleBackground, borderColor }]}
                      >
                        <Text style={[styles.macroQuickPillText, { color: colors.text.primary }]}>
                          +{delta}g
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}

              <View style={[styles.previewCard, { backgroundColor: subtleBackground, borderColor }]}>
                <Text style={[styles.previewTitle, { color: colors.text.primary }]}>Ready to log ({mealType})</Text>
                <View style={styles.previewMetrics}>
                  <View style={styles.metricBlock}>
                    <Text style={[styles.metricValue, { color: colors.text.primary }]}>{directTotals.calories}</Text>
                    <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>Calories</Text>
                  </View>
                  {MACRO_CONFIG.map((macro) => (
                    <View key={macro.key} style={styles.metricBlock}>
                      <Text style={[styles.metricValue, { color: macro.color }]}>{directTotals[macro.key]}g</Text>
                      <Text style={[styles.metricLabel, { color: colors.text.secondary }]}>{macro.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              borderTopColor: borderColor,
              backgroundColor: colors.background,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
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
                backgroundColor: '#16A34A',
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
            <Text style={styles.primaryButtonText}>{primaryButtonLabel}</Text>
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
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  mealTypeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mealTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  mealTypeText: {
    fontSize: 13,
    fontWeight: '700',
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
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 10,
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  sectionHeaderTextWrap: {
    flex: 1,
  },
  createCustomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  createCustomBtnText: {
    fontSize: 12,
    fontWeight: '700',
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
  customNameInput: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  saveCustomMealBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    paddingVertical: 12,
    borderRadius: 12,
  },
  saveCustomMealBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  selectedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  changeLink: {
    fontSize: 13,
    fontWeight: '700',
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
  recipeTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  quickPresetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  presetPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperBtn: {
    width: 42,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityInput: {
    width: 78,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  quantityUnit: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  previewMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  metricBlock: {
    minWidth: 66,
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
    marginTop: 8,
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
  directBlock: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  directRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickMacroRow: {
    flexDirection: 'row',
    gap: 8,
  },
  macroQuickPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  macroQuickPillText: {
    fontSize: 12,
    fontWeight: '700',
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
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
