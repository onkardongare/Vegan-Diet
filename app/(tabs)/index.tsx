import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ColorPalette } from '../../constants/color';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { filterMeals, mealTypes, type MealRecipe } from '../../data/mealCatalog';
import { useThemeColors } from '../../hooks/useThemeColors';
import { HomeGreeting } from '../../components/ui/HomeGreeting';
import { formatMealDate, isMealDate } from '../../utils/mealDate';

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string | string[]; slot?: string | string[] }>();
  const date = typeof params.date === 'string' ? params.date : '';
  const slot = typeof params.slot === 'string' ? params.slot : '';
  const planLabel = useMemo(
    () => [slot, isMealDate(date) ? formatMealDate(date) : date].filter(Boolean).join(' · '),
    [date, slot],
  );
  const { colors } = useThemeColors();

  const [query, setQuery] = useState('');
  const [mealType, setMealType] = useState('All');
  const results = useMemo(() => filterMeals(query, mealType), [query, mealType]);
  const openRecipe = useCallback((id: string) => {
    Keyboard.dismiss();
    router.push({
      pathname: '/(screens)/RecipeDetail',
      params: { id, ...(date ? { date } : {}), ...(slot ? { slot } : {}) },
    });
  }, [date, router, slot]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <HomeGreeting />
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text.primary }]}>Find a meal</Text>
            {planLabel ? (
              <View style={[styles.planBanner, { backgroundColor: colors.actionSurface }]}>
                <Ionicons name="calendar-outline" size={20} color={colors.onActionSurface} />
                <Text style={[styles.planText, { color: colors.onActionSurface }]}>Choosing for {planLabel}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Exit meal selection for plan"
                  onPress={() => router.setParams({ date: '', slot: '' })}
                  style={styles.iconButton}
                >
                  <Ionicons name="close" size={20} color={colors.onActionSurface} />
                </Pressable>
              </View>
            ) : null}
            <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={20} color={colors.text.secondary} />
              <TextInput
                accessibilityLabel="Search dishes or ingredients"
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={setQuery}
                placeholder="Search dishes or ingredients"
                placeholderTextColor={colors.text.secondary}
                returnKeyType="search"
                style={[styles.input, { color: colors.text.primary }]}
                value={query}
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => setQuery('')}
                  style={styles.iconButton}
                >
                  <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
                </Pressable>
              ) : null}
            </View>
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filters}
            >
              {mealTypes.map((type) => {
                const selected = type === mealType;
                return (
                  <Pressable
                    key={type}
                    accessibilityRole="button"
                    accessibilityLabel={type === 'All' ? 'All meal types' : type}
                    accessibilityState={{ selected }}
                    onPress={() => setMealType(type)}
                    style={({ pressed }) => [
                      styles.filter,
                      { borderColor: selected ? colors.action : colors.border, backgroundColor: selected ? colors.action : colors.surface },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.filterText, { color: selected ? colors.onAction : colors.text.primary }]}>{type}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text accessibilityLiveRegion="polite" style={[styles.count, { color: colors.text.secondary }]}>
              {results.length} {results.length === 1 ? 'recipe' : 'recipes'}
            </Text>
          </View>
        }
        renderItem={({ item }) => <MealRow item={item} onOpen={openRecipe} colors={colors} />}
        ListEmptyComponent={
          <View style={[styles.empty, { borderColor: colors.border }]}>
            <Text style={[styles.recipeTitle, { color: colors.text.primary }]}>No matching recipes</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => { setQuery(''); setMealType('All'); }}
              style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
            >
              <Text style={[styles.filterText, { color: colors.action }]}>Clear search and filters</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const MealRow = memo(function MealRow({ item, onOpen, colors }: {
  item: MealRecipe;
  onOpen: (id: string) => void;
  colors: ColorPalette;
}) {
  const totalMinutes = item.prep_time + item.cook_time;
  const ingredients = item.ingredients.slice(0, 2).map((ingredient) => ingredient.name).join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.meal_type}, ${totalMinutes} minutes. ${ingredients}`}
      onPress={() => onOpen(item.id)}
      style={({ pressed }) => [
        styles.recipe,
        { borderColor: colors.border, backgroundColor: pressed ? colors.actionSurface : colors.background },
      ]}
    >
      <View style={styles.recipeBody}>
        <View style={styles.metadata}>
          <Text style={[styles.mealType, { color: colors.action }]}>{item.meal_type.split('/').join(' / ')}</Text>
          <View style={styles.duration}>
            <Ionicons name="time-outline" size={15} color={colors.text.secondary} />
            <Text style={[styles.detail, { color: colors.text.secondary }]}>{totalMinutes} min</Text>
          </View>
        </View>
        <Text style={[styles.recipeTitle, { color: colors.text.primary }]}>{item.name}</Text>
        <Text style={[styles.detail, { color: colors.text.secondary }]}>{ingredients}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: mealSpace.xl, paddingVertical: mealSpace.xl },
  heading: { fontFamily: mealFonts.bold, fontSize: 38, letterSpacing: -1.3, marginBottom: mealSpace.lg },
  planBanner: { borderRadius: mealRadius.control, flexDirection: 'row', alignItems: 'center', gap: mealSpace.sm, paddingLeft: mealSpace.md, marginBottom: mealSpace.md },
  planText: { flex: 1, fontFamily: mealFonts.semibold, fontSize: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: mealRadius.control, paddingLeft: mealSpace.lg, gap: mealSpace.sm },
  input: { flex: 1, minHeight: 50, paddingVertical: mealSpace.sm, fontFamily: mealFonts.regular, fontSize: 17 },
  iconButton: { minHeight: 48, width: 48, alignItems: 'center', justifyContent: 'center' },
  filters: { paddingVertical: mealSpace.md, paddingRight: mealSpace.xs, gap: mealSpace.sm },
  filter: { borderWidth: 1, borderRadius: 24, paddingHorizontal: mealSpace.lg, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  filterText: { fontFamily: mealFonts.semibold, fontSize: 15 },
  pressed: { opacity: 0.72 },
  count: { fontFamily: mealFonts.semibold, fontSize: 15, marginTop: mealSpace.sm, marginBottom: mealSpace.sm },
  recipe: { borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', gap: mealSpace.md, paddingVertical: mealSpace.lg },
  recipeBody: { flex: 1, gap: 3 },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: mealSpace.md, rowGap: 2 },
  mealType: { fontFamily: mealFonts.semibold, fontSize: 14 },
  duration: { flexDirection: 'row', alignItems: 'center', gap: mealSpace.xs },
  recipeTitle: { fontFamily: mealFonts.bold, fontSize: 23, letterSpacing: -0.4 },
  detail: { fontFamily: mealFonts.regular, fontSize: 15 },
  empty: { alignItems: 'center', paddingVertical: mealSpace.xxl, borderTopWidth: StyleSheet.hairlineWidth, gap: 4 },
  reset: { minHeight: 48, justifyContent: 'center', paddingHorizontal: mealSpace.md },
});
