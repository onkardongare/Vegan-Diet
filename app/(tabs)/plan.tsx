import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddNutritionModal } from '../../components/ui/AddNutritionModal';
import { DietQuickActions } from '../../components/ui/DietQuickActions';
import { IngredientGenerator, type PantryMealSuggestion } from '../../components/ui/IngredientGenerator';
import { NutritionCard } from '../../components/ui/NutritionCard';
import { ProfileButton } from '../../components/ui/ProfileButton';
import { RecommendedRecipes } from '../../components/ui/RecommendedRecipes';
import { SmartSearchBar } from '../../components/ui/SmartSearchBar';
import { UserProfileForm, type GoalTargetsPayload } from '../../components/ui/UserProfileForm';
import type { GoalType } from '../../db/schemas/UserProfileSchema';
import { getDefaultMealType, useMealLog, useThemeColors, useUserProfile } from '../../hooks';
import type { Recipe as ConverterRecipe } from '../../store/slices/recipeConverterSlice';
import { formatTimeOnly } from '../../utils/date';

const recipesJson: ConverterRecipe[] = require('../../data/recipe_converter/recipes.json');

type QuickAction = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
};

type DietRecipe = {
  id: string;
  title: string;
  time: string;
  calories: string;
  protein: string;
  caloriesNum: number;
  proteinNum: number;
  carbsNum: number;
  fatsNum: number;
  symbol: string;
  tags: string[];
  ingredients: string[];
  description: string;
};

function pickSymbolForRecipe(recipe: ConverterRecipe): string {
  const tags = recipe.tags ?? [];
  const text = `${recipe.name} ${tags.join(' ')}`.toLowerCase();
  if (text.includes('salad')) return '🥗';
  if (text.includes('pasta')) return '🍝';
  if (text.includes('taco')) return '🌮';
  if (text.includes('burger')) return '🍔';
  if (text.includes('oat') || text.includes('breakfast')) return '🌾';
  if (text.includes('dal') || text.includes('soup')) return '🍲';
  return '🍛';
}

function buildRecipeTags(recipe: ConverterRecipe): string[] {
  const recipeTags = recipe.tags ?? [];
  const tags: string[] = [];
  if ((recipe.nutrition?.protein ?? 0) >= 14 || recipeTags.includes('high-protein')) {
    tags.push('High Protein');
  }
  if (recipe.prep_time + recipe.cook_time <= 25) {
    tags.push('Quick');
  }
  if (recipe.cuisine.toLowerCase().includes('indian')) {
    tags.push('Indian');
  }
  if ((recipe.nutrition?.calories ?? 0) <= 350 || recipeTags.includes('budget')) {
    tags.push('Budget');
  }
  return tags.length > 0 ? tags : [recipe.cuisine];
}

const RECOMMENDED_RECIPES: DietRecipe[] = recipesJson.map((recipe) => ({
  id: recipe.id,
  title: recipe.name,
  time: `${recipe.prep_time + recipe.cook_time} min`,
  calories: `${recipe.nutrition?.calories ?? 0} cal`,
  protein: `${recipe.nutrition?.protein ?? 0}g`,
  caloriesNum: recipe.nutrition?.calories ?? 0,
  proteinNum: recipe.nutrition?.protein ?? 0,
  carbsNum: recipe.nutrition?.carbs ?? 0,
  fatsNum: recipe.nutrition?.fat ?? 0,
  symbol: pickSymbolForRecipe(recipe),
  tags: buildRecipeTags(recipe),
  ingredients: recipe.ingredients.map((i) => `${i.quantity} ${i.name}`),
  description: recipe.non_veg_equivalent
    ? `100% plant-based swap for ${recipe.non_veg_equivalent} (${recipe.cuisine}).`
    : `${recipe.cuisine} · ${recipe.meal_type}`,
}));

export default function DietScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBarClearance = insets.bottom + 92;
  const scrollRef = useRef<ScrollView>(null);
  const [pantryY, setPantryY] = useState(0);
  const [recipesY, setRecipesY] = useState(0);

  const {
    todayLogs,
    totals,
    previousDays,
    logNutritionEntry,
    removeLog,
    updateServings,
    clearDayLogs,
  } = useMealLog();
  const { profile, saveProfile } = useUserProfile();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChip, setSelectedChip] = useState('all');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAddNutritionModal, setShowAddNutritionModal] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<DietRecipe | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const targets = {
    calories: profile?.dailyCalorieTarget ?? 2000,
    protein: profile?.dailyProteinTarget ?? 80,
    carbs: profile?.dailyCarbTarget ?? 250,
    fats: profile?.dailyFatTarget ?? 65,
  };

  const showFeedback = (message: string) => {
    setStatusBanner(message);
    setTimeout(() => {
      setStatusBanner((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const quickActions: QuickAction[] = [
    {
      id: 'log-meal',
      icon: 'add-circle-outline',
      title: 'Log a Meal',
      subtitle: 'Add meals, ingredients, or macros',
      color: '#16A34A',
    },
    {
      id: 'ingredients',
      icon: 'basket-outline',
      title: 'Cook With Ingredients',
      subtitle: 'Match what is in your kitchen',
      color: '#3B82F6',
    },
    {
      id: 'protein',
      icon: 'barbell-outline',
      title: 'High Protein',
      subtitle: 'Filter protein-packed dishes',
      color: '#D97706',
    },
    {
      id: 'nutrition',
      icon: 'pie-chart-outline',
      title: 'Goal Targets',
      subtitle: 'Update daily calorie & macro goals',
      color: '#7C3AED',
    },
  ];

  const handleResetToday = () => {
    if (todayLogs.length === 0) {
      showFeedback('Today is already at 0');
      return;
    }

    Alert.alert(
      'Reset Today’s Progress',
      'Clear all meals logged today? Previous days in History will stay saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Today',
          style: 'destructive',
          onPress: () => {
            clearDayLogs();
            showFeedback('Today’s progress reset (history preserved)');
          },
        },
      ]
    );
  };

  const handleSaveGoalTargets = (payload: GoalTargetsPayload) => {
    const goalMap: Record<'lose-weight' | 'maintain' | 'gain-muscle', GoalType> = {
      'lose-weight': 'fat_loss',
      maintain: 'maintain',
      'gain-muscle': 'muscle_gain',
    };

    saveProfile({
      ...(payload.weightKg ? { weightKg: payload.weightKg } : {}),
      ...(payload.heightCm ? { heightCm: payload.heightCm } : {}),
      ...(payload.goal ? { goal: goalMap[payload.goal] } : {}),
      dailyCalorieTarget: payload.calories,
      dailyProteinTarget: payload.protein,
      dailyCarbTarget: payload.carbs,
      dailyFatTarget: payload.fats,
    });

    showFeedback(`Saved daily target: ${payload.calories} cal`);
  };

  const filteredRecipes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return RECOMMENDED_RECIPES.filter((recipe) => {
      const matchesChip =
        selectedChip === 'all' ||
        (selectedChip === 'protein' && recipe.tags.includes('High Protein')) ||
        (selectedChip === 'quick' && recipe.tags.includes('Quick')) ||
        (selectedChip === 'indian' && recipe.tags.includes('Indian')) ||
        (selectedChip === 'budget' && recipe.tags.includes('Budget'));

      if (!matchesChip) return false;
      if (!query) return true;

      return (
        recipe.title.toLowerCase().includes(query) ||
        recipe.tags.some((t) => t.toLowerCase().includes(query)) ||
        recipe.ingredients.some((i) => i.toLowerCase().includes(query))
      );
    });
  }, [searchQuery, selectedChip]);

  const handleQuickActionPress = (actionId: string) => {
    if (actionId === 'log-meal') {
      setShowAddNutritionModal(true);
    } else if (actionId === 'ingredients') {
      scrollRef.current?.scrollTo({ y: Math.max(0, pantryY - 90), animated: true });
    } else if (actionId === 'protein') {
      const nextChip = selectedChip === 'protein' ? 'all' : 'protein';
      setSelectedChip(nextChip);
      scrollRef.current?.scrollTo({ y: Math.max(0, recipesY - 90), animated: true });
    } else if (actionId === 'nutrition') {
      setShowProfileModal(true);
    }
  };

  const handlePantryLog = (meal: PantryMealSuggestion) => {
    logNutritionEntry({
      title: meal.title,
      mealType: getDefaultMealType(),
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fats: meal.fats,
      servings: 1,
      source: 'pantry',
      recipeId: meal.id,
    });
    showFeedback(`Logged ${meal.title} (+${meal.calories} cal)`);
  };

  const caloriesProgress = (totals.calories / Math.max(1, targets.calories)) * 100;
  const cardBg = effectiveMode === 'dark' ? colors.card : '#FFFFFF';
  const subtleBg = effectiveMode === 'dark' ? colors.background : '#F8FAFC';
  const borderColor = effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : '#E5E7EB';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right']}>
      <StatusBar barStyle={effectiveMode === 'dark' ? 'light-content' : 'dark-content'} />

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarClearance },
        ]}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.stickyHeader,
            {
              backgroundColor: colors.background,
              paddingTop: insets.top,
            },
          ]}
        >
          <SmartSearchBar
            onSearch={(query) => setSearchQuery(query)}
            onChipSelect={(chipId) => setSelectedChip(chipId)}
            selectedChip={selectedChip}
          />
        </View>

        {statusBanner ? (
          <View
            style={[
              styles.feedbackBanner,
              {
                backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 163, 74, 0.22)' : '#DCFCE7',
                borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.35)' : '#86EFAC',
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={18} color={colors.primaryText} />
            <Text style={[styles.feedbackText, { color: colors.primaryText }]}>{statusBanner}</Text>
          </View>
        ) : null}

        <View style={styles.nutritionSection}>
          <View style={styles.nutritionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Daily Nutrition Goals</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={[styles.historyPill, { backgroundColor: cardBg, borderColor }]}
                onPress={() => router.push('/(screens)/NutritionHistory')}
                activeOpacity={0.85}
              >
                <Ionicons name="time-outline" size={15} color={colors.primaryText} />
                <Text style={[styles.historyPillText, { color: colors.primaryText }]}>
                  History{previousDays.length > 0 ? ` (${previousDays.length})` : ''}
                </Text>
              </TouchableOpacity>
              <ProfileButton onPress={() => setShowProfileModal(true)} />
            </View>
          </View>
          <NutritionCard
            calories={`${totals.calories} of ${targets.calories} calories`}
            caloriesProgress={caloriesProgress}
            nutritionBars={[
              {
                label: 'Protein',
                value: `${totals.protein}g / ${targets.protein}g`,
                current: totals.protein,
                target: targets.protein,
                color: '#22C55E',
              },
              {
                label: 'Carbs',
                value: `${totals.carbs}g / ${targets.carbs}g`,
                current: totals.carbs,
                target: targets.carbs,
                color: '#3B82F6',
              },
              {
                label: 'Fats',
                value: `${totals.fats}g / ${targets.fats}g`,
                current: totals.fats,
                target: targets.fats,
                color: '#F59E0B',
              },
            ]}
            onOpenAddNutrition={() => setShowAddNutritionModal(true)}
            onOpenHistory={() => router.push('/(screens)/NutritionHistory')}
            onResetToday={handleResetToday}
          />
        </View>

        {/* Today's Logged Meals */}
        <View style={styles.logsSection}>
          <View style={styles.logsHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Today&apos;s Meals</Text>
            <TouchableOpacity onPress={() => router.push('/(screens)/NutritionHistory')} activeOpacity={0.8}>
              <Text style={[styles.viewHistoryLink, { color: colors.primaryText }]}>View History</Text>
            </TouchableOpacity>
          </View>

          {todayLogs.length === 0 ? (
            <TouchableOpacity
              style={[styles.emptyLogCard, { backgroundColor: cardBg, borderColor }]}
              onPress={() => setShowAddNutritionModal(true)}
              activeOpacity={0.88}
            >
              <View style={[styles.emptyLogIcon, { backgroundColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.14)' : '#DCFCE7' }]}>
                <Ionicons name="add-outline" size={20} color={colors.primaryText} />
              </View>
              <View style={styles.emptyLogCopy}>
                <Text style={[styles.emptyLogTitle, { color: colors.text.primary }]}>No meals logged today</Text>
                <Text style={[styles.emptyLogSubtitle, { color: colors.text.secondary }]}>
                  Tap to log breakfast, lunch, snacks, or raw ingredients.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.text.muted} />
            </TouchableOpacity>
          ) : (
            <View style={styles.logsList}>
              {todayLogs.map((log) => {
                const factor = log.servings || 1;
                const cal = Math.round(log.calories * factor);
                const p = Math.round(log.protein * factor * 10) / 10;
                const c = Math.round((log.carbs ?? 0) * factor * 10) / 10;
                const f = Math.round((log.fats ?? 0) * factor * 10) / 10;

                return (
                  <View key={log._id} style={[styles.logCard, { backgroundColor: cardBg, borderColor }]}>
                    <View style={styles.logTop}>
                      <View style={styles.logCopy}>
                        <Text style={[styles.logTitle, { color: colors.text.primary }]} numberOfLines={1}>
                          {log.recipeTitle}
                        </Text>
                        <Text style={[styles.logMeta, { color: colors.text.secondary }]}>
                          {log.mealType} · {formatTimeOnly(log.createdAt)} · {cal} cal
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => removeLog(log._id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="trash-outline" size={17} color="#EF4444" />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.logBottom}>
                      <Text style={[styles.logMacros, { color: colors.text.secondary }]}>
                        P {p}g · C {c}g · F {f}g
                      </Text>

                      <View style={styles.stepperWrap}>
                        <TouchableOpacity
                          style={[styles.stepperSmall, { backgroundColor: subtleBg, borderColor }]}
                          onPress={() => updateServings(log._id, factor - 0.5)}
                        >
                          <Ionicons name="remove" size={14} color={colors.text.primary} />
                        </TouchableOpacity>
                        <Text style={[styles.servingsLabel, { color: colors.text.primary }]}>
                          {factor}x
                        </Text>
                        <TouchableOpacity
                          style={[styles.stepperSmall, { backgroundColor: subtleBg, borderColor }]}
                          onPress={() => updateServings(log._id, factor + 0.5)}
                        >
                          <Ionicons name="add" size={14} color={colors.text.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <UserProfileForm
          visible={showProfileModal}
          initialTargets={targets}
          initialWeightKg={profile?.weightKg}
          initialHeightCm={profile?.heightCm}
          onSaveTargets={handleSaveGoalTargets}
          onClose={() => setShowProfileModal(false)}
        />

        <AddNutritionModal
          visible={showAddNutritionModal}
          onClose={() => setShowAddNutritionModal(false)}
          onLogEntry={(entry) => {
            logNutritionEntry(entry);
            const addedCal = Math.round(entry.calories * (entry.servings || 1));
            showFeedback(`Logged ${entry.title} (+${addedCal} cal)`);
          }}
        />

        <DietQuickActions
          actions={quickActions}
          activeActionId={selectedChip === 'protein' ? 'protein' : undefined}
          onActionPress={handleQuickActionPress}
        />

        <View onLayout={(e) => setPantryY(e.nativeEvent.layout.y)}>
          <IngredientGenerator onLogMeal={handlePantryLog} />
        </View>

        <View onLayout={(e) => setRecipesY(e.nativeEvent.layout.y)}>
          <RecommendedRecipes
            recipes={filteredRecipes}
            onRecipePress={(recipeId) => {
              const found = RECOMMENDED_RECIPES.find((r) => r.id === recipeId);
              if (found) setSelectedRecipe(found);
            }}
            onClearFilters={() => {
              setSelectedChip('all');
              setSearchQuery('');
            }}
          />
        </View>

        <View style={[styles.bottomSpacing, { height: tabBarClearance }]} />
      </ScrollView>

      {/* Recipe Detail Modal */}
      <Modal
        visible={Boolean(selectedRecipe)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedRecipe(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setSelectedRecipe(null)} />
          {selectedRecipe ? (
            <View
              style={[
                styles.recipeModalCard,
                {
                  backgroundColor: cardBg,
                  borderColor,
                  paddingBottom: Math.max(insets.bottom, 18),
                },
              ]}
            >
              <View style={styles.recipeModalHeader}>
                <Text style={[styles.recipeModalTitle, { color: colors.text.primary }]}>
                  {selectedRecipe.title}
                </Text>
                <TouchableOpacity onPress={() => setSelectedRecipe(null)} activeOpacity={0.8}>
                  <Ionicons name="close" size={22} color={colors.text.primary} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.recipeModalDesc, { color: colors.text.secondary }]}>
                {selectedRecipe.description}
              </Text>

              <View style={styles.macroRow}>
                <View style={[styles.macroPill, { backgroundColor: subtleBg }]}>
                  <Text style={[styles.macroValue, { color: colors.text.primary }]}>{selectedRecipe.caloriesNum}</Text>
                  <Text style={[styles.macroLabel, { color: colors.text.secondary }]}>cal</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: subtleBg }]}>
                  <Text style={[styles.macroValue, { color: colors.primaryText }]}>{selectedRecipe.proteinNum}g</Text>
                  <Text style={[styles.macroLabel, { color: colors.text.secondary }]}>protein</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: subtleBg }]}>
                  <Text style={[styles.macroValue, { color: colors.text.primary }]}>{selectedRecipe.carbsNum}g</Text>
                  <Text style={[styles.macroLabel, { color: colors.text.secondary }]}>carbs</Text>
                </View>
                <View style={[styles.macroPill, { backgroundColor: subtleBg }]}>
                  <Text style={[styles.macroValue, { color: colors.text.primary }]}>{selectedRecipe.fatsNum}g</Text>
                  <Text style={[styles.macroLabel, { color: colors.text.secondary }]}>fats</Text>
                </View>
              </View>

              <Text style={[styles.ingredientsHeading, { color: colors.text.primary }]}>Key Ingredients</Text>
              <View style={styles.ingredientsList}>
                {selectedRecipe.ingredients.slice(0, 6).map((ing) => (
                  <View key={ing} style={styles.ingredientItem}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={colors.primaryText} />
                    <Text style={[styles.ingredientText, { color: colors.text.secondary }]}>{ing}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.logRecipeBtn}
                activeOpacity={0.85}
                onPress={() => {
                  logNutritionEntry({
                    title: selectedRecipe.title,
                    mealType: getDefaultMealType(),
                    calories: selectedRecipe.caloriesNum,
                    protein: selectedRecipe.proteinNum,
                    carbs: selectedRecipe.carbsNum,
                    fats: selectedRecipe.fatsNum,
                    servings: 1,
                    source: 'recipe',
                    recipeId: selectedRecipe.id,
                  });
                  showFeedback(`Logged ${selectedRecipe.title} (+${selectedRecipe.caloriesNum} cal)`);
                  setSelectedRecipe(null);
                }}
              >
                <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
                <Text style={styles.logRecipeBtnText}>Log Meal to Today&apos;s Diet</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 88 }]}
        activeOpacity={0.88}
        onPress={() => setShowAddNutritionModal(true)}
        accessibilityLabel="Add nutrition"
      >
        <Ionicons name="add" size={24} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  stickyHeader: {
    zIndex: 10,
  },
  feedbackBanner: {
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  nutritionSection: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  nutritionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  historyPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  logsSection: {
    marginVertical: 8,
    paddingHorizontal: 12,
  },
  logsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  viewHistoryLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyLogCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptyLogIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyLogCopy: {
    flex: 1,
  },
  emptyLogTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  emptyLogSubtitle: {
    fontSize: 12,
    lineHeight: 17,
  },
  logsList: {
    gap: 8,
  },
  logCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  logTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  logCopy: {
    flex: 1,
  },
  logTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  logMeta: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  logBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  logMacros: {
    fontSize: 12,
    fontWeight: '600',
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepperSmall: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsLabel: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  recipeModalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  recipeModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  recipeModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    flex: 1,
  },
  recipeModalDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  macroPill: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  macroLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  ingredientsHeading: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  ingredientsList: {
    gap: 6,
    marginBottom: 18,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ingredientText: {
    fontSize: 13,
    fontWeight: '500',
  },
  logRecipeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    paddingVertical: 13,
    borderRadius: 14,
  },
  logRecipeBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  fab: {
    position: 'absolute',
    right: 12,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomSpacing: {
    height: 0,
  },
});
