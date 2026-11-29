import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { PlanDatePicker } from '../../components/ui/PlanDatePicker';
import { getRecipe, mealSlots, type MealRecipe } from '../../data/mealCatalog';
import { useMealLibrary } from '../../hooks/useMealLibrary';
import { useThemeColors } from '../../hooks/useThemeColors';
import { removePlannedMeal, type MealSlot } from '../../store/services/mealLibrary';
import { formatMealDate, isMealDate, localDateKey } from '../../utils/mealDate';

function DayIngredients({ meals }: { meals: { slot: MealSlot; recipe: MealRecipe }[] }) {
  const [expanded, setExpanded] = useState(false);
  const { colors } = useThemeColors();
  return (
    <View style={[styles.day, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ingredients for this day"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(open => !open)}
        style={styles.ingredientsToggle}
      >
        <Text style={[styles.recipe, { color: colors.action }]}>Ingredients for this day</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.action} />
      </Pressable>
      {expanded && (
        <View style={styles.ingredientsList}>
          <Text style={[styles.body, { color: colors.text.secondary }]}>Quantities are for each recipe as written.</Text>
          {meals.map(({ slot, recipe }) => {
            const ingredients = recipe.ingredients?.filter(ingredient => ingredient.name?.trim()) ?? [];
            return (
              <View key={slot} style={styles.ingredientGroup}>
                <Text accessibilityRole="header" style={[styles.slotName, { color: colors.text.primary }]}>{slot} · {recipe.name}</Text>
                {Number.isFinite(recipe.servings) && recipe.servings > 0 && (
                  <Text style={[styles.body, { color: colors.text.secondary }]}>Serves {recipe.servings}</Text>
                )}
                {ingredients.length > 0 ? ingredients.map((ingredient, index) => (
                  <Text key={index} style={[styles.body, { color: colors.text.primary }]}>
                    {[ingredient.quantity, ingredient.name].filter(Boolean).join(' ')}
                  </Text>
                )) : <Text style={[styles.body, { color: colors.text.secondary }]}>Ingredients are unavailable for this recipe.</Text>}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default function PlanScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();
  const date = typeof params.date === 'string' && isMealDate(params.date) ? params.date : localDateKey();
  const { plan, ready, error, retry } = useMealLibrary();
  const { colors } = useThemeColors();
  const [removing, setRemoving] = useState<string | null>(null);
  const otherDates = [...new Set(plan.map(meal => meal.date))].filter(day => day !== date).sort();

  const daySlots = mealSlots.map(slot => {
    const entry = plan.find(meal => meal.date === date && meal.slot === slot);
    return { slot, entry, recipe: entry && getRecipe(entry.recipeId) };
  });
  const knownMeals = daySlots.flatMap(({ slot, recipe }) => recipe ? [{ slot, recipe }] : []);

  function browse(slot: MealSlot) {
    router.navigate({ pathname: '/(tabs)', params: { date, slot } });
  }

  async function remove(slot: MealSlot, recipeId: string) {
    setRemoving(`${date}/${slot}`);
    try {
      await removePlannedMeal(date, slot, recipeId);
    } catch {
      Alert.alert('Couldn’t remove meal', 'Open this date again and retry.');
    } finally {
      setRemoving(null);
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text.primary }]}>Meal plan</Text>
        <PlanDatePicker date={date} onChange={day => router.setParams({ date: day })} />
        {error ? (
          <View>
            <Text accessibilityRole="alert" style={[styles.body, { color: colors.text.primary }]}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={retry} style={styles.action}>
              <Text style={[styles.actionText, { color: colors.action }]}>Try again</Text>
            </Pressable>
          </View>
        ) : !ready ? (
          <ActivityIndicator accessibilityLabel="Loading meal plan" color={colors.action} />
        ) : (
          <>
            <View style={[styles.day, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {daySlots.map(({ slot, entry, recipe }, index) => {
                const name = recipe?.name ?? 'Unavailable recipe';
                const isRemoving = removing === `${date}/${slot}`;
                return (
                  <View key={slot} style={[styles.slot, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}>
                    <Text accessibilityRole="header" style={[styles.slotName, { color: colors.action }]}>{slot}</Text>
                    {entry ? (
                      <>
                        {recipe ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Open ${name}`}
                            onPress={() => router.push({ pathname: '/(screens)/RecipeDetail', params: { id: recipe.id, date, slot } })}
                            style={styles.mealLink}
                          >
                            <Text style={[styles.recipe, { color: colors.text.primary }]}>{name}</Text>
                            <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
                          </Pressable>
                        ) : (
                          <Text style={[styles.recipe, { color: colors.text.secondary }]}>{name}</Text>
                        )}
                        <View style={styles.actions}>
                          <Pressable accessibilityRole="button" accessibilityLabel={`Change ${slot.toLowerCase()} recipe`} onPress={() => browse(slot)} style={styles.action}>
                            <Text style={[styles.actionText, { color: colors.action }]}>Change</Text>
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${name} from ${slot.toLowerCase()}`}
                            accessibilityState={{ disabled: removing !== null }}
                            disabled={removing !== null}
                            onPress={() => remove(slot, entry.recipeId)}
                            style={styles.action}
                          >
                            <Text style={[styles.actionText, { color: colors.text.secondary }]}>{isRemoving ? 'Removing…' : 'Remove'}</Text>
                          </Pressable>
                        </View>
                      </>
                    ) : (
                      <Pressable accessibilityRole="button" accessibilityLabel={`Find a recipe for ${slot.toLowerCase()}`} onPress={() => browse(slot)} style={styles.add}>
                        <Ionicons name="add" size={20} color={colors.action} />
                        <Text style={[styles.actionText, { color: colors.action }]}>Find a recipe</Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
            {knownMeals.length > 0 && <DayIngredients key={date} meals={knownMeals} />}
            {otherDates.length > 0 && (
              <View>
                <Text accessibilityRole="header" style={[styles.otherTitle, { color: colors.text.primary }]}>Other planned days</Text>
                <FlatList
                  horizontal
                  data={otherDates}
                  keyExtractor={day => day}
                  contentContainerStyle={styles.dates}
                  renderItem={({ item: day }) => (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.setParams({ date: day })}
                      style={[styles.dateChoice, { backgroundColor: colors.actionSurface }]}
                    >
                      <Text style={[styles.actionText, { color: colors.onActionSurface }]}>{formatMealDate(day)}</Text>
                    </Pressable>
                  )}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: mealSpace.xl, paddingTop: mealSpace.lg, paddingBottom: mealSpace.xxl, gap: mealSpace.lg },
  title: { fontFamily: mealFonts.bold, fontSize: 36, letterSpacing: -1 },
  day: { borderRadius: mealRadius.card, borderWidth: 1, paddingHorizontal: mealSpace.lg },
  slot: { paddingTop: mealSpace.md, paddingBottom: mealSpace.xs },
  slotName: { fontFamily: mealFonts.semibold, fontSize: 17 },
  recipe: { flexShrink: 1, fontFamily: mealFonts.semibold, fontSize: 21 },
  mealLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: mealSpace.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: mealSpace.xl },
  action: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  add: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: mealSpace.sm, minHeight: 44 },
  actionText: { fontSize: 16, fontFamily: mealFonts.semibold },
  otherTitle: { fontFamily: mealFonts.semibold, fontSize: 21 },
  dates: { gap: mealSpace.sm, paddingVertical: mealSpace.sm },
  dateChoice: { minHeight: 44, justifyContent: 'center', borderRadius: mealRadius.control, paddingHorizontal: mealSpace.md },
  ingredientsToggle: { minHeight: 52, paddingVertical: mealSpace.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: mealSpace.md },
  ingredientsList: { gap: mealSpace.lg, paddingBottom: mealSpace.lg },
  ingredientGroup: { gap: mealSpace.xs },
  body: { fontFamily: mealFonts.regular, fontSize: 17 },
});
