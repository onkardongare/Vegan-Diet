import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { type ComponentProps, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlanDatePicker } from '../../components/ui/PlanDatePicker';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { getRecipe, mealSlots } from '../../data/mealCatalog';
import { useMealLibrary } from '../../hooks/useMealLibrary';
import { useThemeColors } from '../../hooks/useThemeColors';
import { setPlannedMeal, toggleSavedRecipe } from '../../store/services/mealLibrary';
import { formatMealDate, isMealDate, localDateKey } from '../../utils/mealDate';

type MealSlot = (typeof mealSlots)[number];
type CatalogRecipe = NonNullable<ReturnType<typeof getRecipe>>;
type ActionProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  expanded?: boolean;
  primary?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

function Action({ label, onPress, disabled = false, selected, expanded, primary = false, icon }: ActionProps) {
  const { colors } = useThemeColors();
  const backgroundColor = primary ? colors.action : selected ? colors.actionSurface : colors.card;
  const color = primary ? colors.onAction : selected ? colors.onActionSurface : colors.text.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected, expanded }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, {
        borderColor: primary || selected ? colors.action : colors.border,
        backgroundColor,
        opacity: disabled ? 0.65 : 1,
      }]}
    >
      {icon && <Ionicons name={icon} size={20} color={color} accessible={false} importantForAccessibility="no" />}
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function RecipeDetailScreen() {
  const { id, date, slot } = useLocalSearchParams<{ id?: string; date?: string; slot?: string }>();
  const router = useRouter();
  const { colors } = useThemeColors();
  const recipe = typeof id === 'string' ? getRecipe(id) : undefined;
  const initialDate = typeof date === 'string' && isMealDate(date) ? date : undefined;
  const initialSlot = mealSlots.find((option) => option === slot);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/plan');
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{
        title: 'Recipe',
        headerShown: true,
        headerBackVisible: false,
        headerLeft: () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={colors.action} accessible={false} />
            <Text style={[styles.backText, { color: colors.action }]}>Back</Text>
          </Pressable>
        ),
      }} />
      {recipe ? (
        <RecipeContent
          key={JSON.stringify([recipe.id, initialDate, initialSlot])}
          recipe={recipe}
          initialDate={initialDate}
          initialSlot={initialSlot}
        />
      ) : (
        <View style={styles.content}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text.primary }]}>Recipe unavailable</Text>
          <Text style={[styles.body, { color: colors.text.secondary }]}>This recipe could not be found in the offline collection.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

function RecipeContent({ recipe, initialDate, initialSlot }: {
  recipe: CatalogRecipe;
  initialDate?: string;
  initialSlot?: MealSlot;
}) {
  const { colors } = useThemeColors();
  const router = useRouter();
  const { savedIds, plan, ready, error, retry } = useMealLibrary();
  const [date, setDate] = useState(() => initialDate ?? localDateKey());
  const [slot, setSlot] = useState<MealSlot>(() =>
    initialSlot ?? mealSlots.find((option) => recipe.meal_type?.split('/').includes(option)) ?? 'Lunch'
  );
  const [plannerOpen, setPlannerOpen] = useState(Boolean(initialDate || initialSlot));
  const [pending, setPending] = useState<'save' | 'plan' | null>(null);
  const [actionError, setActionError] = useState('');
  const writing = useRef(false);

  const saved = savedIds.includes(recipe.id);
  const occupant = plan.find((meal) => meal.date === date && meal.slot === slot);
  const alreadyPlanned = occupant?.recipeId === recipe.id;
  const occupantName = occupant ? getRecipe(occupant.recipeId)?.name ?? 'unavailable recipe' : undefined;
  const canWrite = ready && !pending;
  const details = [
    Number.isFinite(recipe.prep_time) && `Prep ${recipe.prep_time} min`,
    Number.isFinite(recipe.cook_time) && `Cook ${recipe.cook_time} min`,
    Number.isFinite(recipe.servings) && `${recipe.servings} ${recipe.servings === 1 ? 'serving' : 'servings'}`,
  ].filter(Boolean);
  const ingredients = recipe.ingredients?.filter((ingredient) => ingredient.name?.trim()) ?? [];
  const steps = recipe.steps?.filter((step) => step.trim()) ?? [];

  async function update(action: 'save' | 'plan') {
    if (!canWrite || writing.current || (action === 'plan' && alreadyPlanned)) return;
    writing.current = true;
    setPending(action);
    setActionError('');
    try {
      if (action === 'save') await toggleSavedRecipe(recipe.id);
      else await setPlannedMeal(date, slot, recipe.id, occupant?.recipeId ?? null);
    } catch {
      setActionError(action === 'save'
        ? 'Could not update your saved recipes. Try again.'
        : 'Could not update this meal. Check the current selection and try again.');
    } finally {
      writing.current = false;
      setPending(null);
    }
  }

  const heading = [styles.heading, { color: colors.text.primary }];
  const body = [styles.body, { color: colors.text.primary }];
  const card = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text.primary }]}>{recipe.name}</Text>
      {details.length > 0 && <Text style={[styles.body, { color: colors.text.secondary }]}>{details.join('  ·  ')}</Text>}
      <View style={styles.row}>
        <Action
          icon={saved ? 'bookmark' : 'bookmark-outline'}
          label={pending === 'save' ? 'Updating…' : saved ? 'Remove from Saved' : 'Save recipe'}
          onPress={() => { void update('save'); }}
          disabled={!canWrite}
        />
        <Action
          icon="calendar-outline"
          label={plannerOpen ? 'Hide planner' : 'Plan this meal'}
          expanded={plannerOpen}
          onPress={() => setPlannerOpen(!plannerOpen)}
        />
      </View>
      {!ready && (error ? (
        <View style={styles.group}>
          <Text accessibilityRole="alert" style={body}>Could not load your saved recipes and meal plan.</Text>
          <Action icon="refresh-outline" label="Retry" onPress={retry} />
        </View>
      ) : (
        <Text style={body}>Loading your saved recipes and meal plan…</Text>
      ))}
      {plannerOpen && (
        <View style={card}>
          <Text accessibilityRole="header" style={heading}>Add to meal plan</Text>
          <PlanDatePicker date={date} onChange={(next) => { setDate(next); setActionError(''); }} />
          <View style={styles.row}>
            {mealSlots.map((option) => (
              <Action
                key={option}
                label={option}
                selected={option === slot}
                onPress={() => { setSlot(option); setActionError(''); }}
              />
            ))}
          </View>
          {ready && (
            <>
              <Text accessibilityLiveRegion="polite" style={body}>
                {occupantName
                  ? `${slot} on ${formatMealDate(date)} is planned for ${occupantName}.`
                  : `${slot} is open on ${formatMealDate(date)}.`}
              </Text>
              {alreadyPlanned ? (
                <Action icon="calendar-outline" label="View in My Plan" primary onPress={() => router.navigate({ pathname: '/(tabs)/plan', params: { date } })} />
              ) : (
                <Action
                  icon={occupantName ? 'swap-horizontal-outline' : 'add-outline'}
                  label={pending === 'plan' ? 'Updating…' : occupantName ? `Replace ${occupantName}` : `Add to ${slot.toLowerCase()}`}
                  onPress={() => { void update('plan'); }}
                  disabled={!canWrite}
                  primary
                />
              )}
            </>
          )}
        </View>
      )}
      {actionError ? <Text accessibilityRole="alert" style={body}>{actionError}</Text> : null}
      <View style={card}>
        <Text accessibilityRole="header" style={heading}>Ingredients</Text>
        {ingredients.length ? ingredients.map((ingredient, index) => (
          <Text key={index} style={body}>{ingredient.quantity ? `${ingredient.quantity} ` : ''}{ingredient.name}</Text>
        )) : <Text style={body}>Ingredients are unavailable for this recipe.</Text>}
      </View>
      <View style={card}>
        <Text accessibilityRole="header" style={heading}>Method</Text>
        {steps.length ? steps.map((step, index) => (
          <Text key={index} style={body}>{index + 1}. {step}</Text>
        )) : <Text style={body}>Cooking steps are unavailable for this recipe.</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  backButton: { minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', marginEnd: mealSpace.md },
  backText: { fontSize: 16, fontFamily: mealFonts.semibold },
  content: { padding: mealSpace.lg, gap: mealSpace.lg },
  title: { fontSize: 28, fontFamily: mealFonts.bold },
  heading: { fontSize: 20, fontFamily: mealFonts.bold },
  body: { fontSize: 16, lineHeight: 24, fontFamily: mealFonts.regular },
  group: { gap: mealSpace.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: mealSpace.sm },
  card: { padding: mealSpace.lg, gap: mealSpace.md, borderRadius: mealRadius.card, borderWidth: 1 },
  action: {
    minHeight: 48,
    maxWidth: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: mealSpace.sm,
    paddingHorizontal: mealSpace.md,
    paddingVertical: mealSpace.sm,
    borderWidth: 1,
    borderRadius: mealRadius.control,
  },
  actionText: { flexShrink: 1, fontSize: 16, fontFamily: mealFonts.semibold, textAlign: 'center' },
});
