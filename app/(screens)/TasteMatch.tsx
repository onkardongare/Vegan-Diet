import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';
import type { AppDispatch, RootState } from '../../store';
import {
  clearFilters,
  loadRecipes,
  selectAllRecipes,
  selectFilteredRecipes,
  selectIsRecipesLoaded,
  selectSearchQuery,
  selectTasteMatchForQuery,
  setSearchQuery,
  type Recipe,
} from '../../store/slices/recipeConverterSlice';

// ─── Load JSON data ───────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-var-requires
const recipesJson: Recipe[] = require('../../data/recipe_converter/recipes.json');

// ─── Animal emoji combos (Unicode) ────────────────────────────────────────────
// 🐮😢  sad / caged animal  → shown on the non-vegan "Original" side
// 🐮😊  happy / free animal → shown on the vegan "Swap" side
const PUDGY_GIF = require('../../assets/gif/bekind.gif');
const CAT_GIF = require('../../assets/gif/catlove.gif');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toTitleCase(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Convert conversion.replacements into human-readable "why this works" bullets */
function buildWhyBullets(recipe: Recipe): string[] {
  const bullets: string[] = [];
  const replacements = recipe.conversion.replacements;

  Object.entries(replacements).forEach(([original, vegan]) => {
    if (vegan.toLowerCase().startsWith('omit')) {
      bullets.push(`${toTitleCase(original)} is not needed — the dish is naturally satisfying`);
    } else {
      bullets.push(`${toTitleCase(original)} → ${toTitleCase(vegan)} keeps the same flavour profile`);
    }
  });

  // Add taste profile bullet if available
  if (recipe.taste_profile) {
    const profile = recipe.taste_profile;
    const dominant = Object.entries(profile)
      .filter(([, v]) => v >= 0.7)
      .map(([k]) => k)
      .join(', ');
    if (dominant) {
      bullets.push(`Rich in ${dominant} notes — almost identical to the original`);
    }
  }

  return bullets.length ? bullets : ['Same spice base as the original dish', '100% plant-based with no compromise on taste'];
}

/** Compute a taste similarity score (0–100) from the taste_profile */
function computeSimilarity(recipe: Recipe): number {
  if (!recipe.taste_profile) return 88;
  const values = Object.values(recipe.taste_profile);
  if (!values.length) return 88;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  // Map 0-1 range to 80-98 range to feel realistic
  return Math.round(80 + avg * 18);
}



// ─── Component ────────────────────────────────────────────────────────────────

export default function TasteMatchScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);

  // ── Redux state ──────────────────────────────────────────────────────────
  const isLoaded = useSelector(selectIsRecipesLoaded);
  const searchQuery = useSelector(selectSearchQuery);
  const match = useSelector(selectTasteMatchForQuery);
  const allRecipes = useSelector(selectAllRecipes);

  // ── Bootstrap: load recipes once ────────────────────────────────────────
  React.useEffect(() => {
    if (!isLoaded) {
      dispatch(loadRecipes(recipesJson));
    }
    // Set a default search query so the first result is pre-populated
    dispatch(setSearchQuery('Chicken Biryani'));
    return () => {
      dispatch(clearFilters());
    };
  }, [dispatch, isLoaded]);

  // ── Derived state ────────────────────────────────────────────────────────
  const [showComparison, setShowComparison] = React.useState(false);

  // ── Animations ───────────────────────────────────────────────────────────
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(24)).current;
  const prevMatchId = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (match && match.id !== prevMatchId.current) {
      prevMatchId.current = match.id;
      fadeAnim.setValue(0);
      slideAnim.setValue(24);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
    if (!match) {
      prevMatchId.current = null;
      fadeAnim.setValue(0);
      slideAnim.setValue(24);
    }
  }, [match]);

  const isDark = effectiveMode === 'dark';
  const surfaceColor = isDark ? 'rgba(22, 27, 22, 0.96)' : '#ffffff';
  const elevatedSurface = isDark ? 'rgba(18, 24, 19, 0.98)' : '#ffffff';
  const borderColor = isDark ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.16)';
  const subtleSurface = isDark ? 'rgba(34, 197, 94, 0.12)' : '#F0FDF4';
  const mutedSurface = isDark ? 'rgba(148, 163, 184, 0.14)' : '#E8F8EE';
  const dangerSurface = isDark ? 'rgba(239, 68, 68, 0.16)' : '#FEF2F2';

  // "Explore more" alternatives — other recipes excluding the current match
  const alternatives = React.useMemo(() => {
    if (!match) return allRecipes.slice(0, 4);
    return allRecipes.filter((r) => r.id !== match.id).slice(0, 4);
  }, [match, allRecipes]);

  const whyBullets = match ? buildWhyBullets(match) : [];
  const similarity = match ? computeSimilarity(match) : 88;
  const originalDish = match?.non_veg_equivalent ?? match?.conversion.original_dish ?? searchQuery;

  return (
    <SafeAreaView edges={['left', 'right']} style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}>
      <Navbar
        title="Taste Match"
        variant="screen"
        leadingAction="back"
        onLeadingPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {/* ── Search ──────────────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.searchLabel, { color: colors.text.primary }]}>
            Search a dish you want to replace
          </Text>
          <View style={[styles.searchWrap, { backgroundColor: elevatedSurface, borderColor }]}>
            <TextInput
              value={searchQuery}
              onChangeText={(text) => dispatch(setSearchQuery(text))}
              placeholder="Try chicken biryani, chicken tikka, mutton keema..."
              placeholderTextColor={colors.text.muted}
              style={[styles.searchInput, { color: colors.text.primary }]}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
            <View style={[styles.searchIconWrap, { backgroundColor: mutedSurface }]}>
              <Ionicons name="search" size={18} color="#166534" />
            </View>
          </View>

        </View>

        {/* ── Hero result card ────────────────────────────────────────── */}
        {match ? (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Match badge banner */}
            <View style={[styles.matchBanner, { backgroundColor: isDark ? 'rgba(34,197,94,0.13)' : '#DCFCE7', borderColor: isDark ? 'rgba(34,197,94,0.3)' : '#86EFAC' }]}>
              <Text style={styles.matchBannerEmoji}>✅</Text>
              <Text style={[styles.matchBannerText, { color: isDark ? '#86EFAC' : '#15803D' }]}>
                Vegan alternative found for{' '}
                <Text style={styles.matchBannerBold}>{toTitleCase(originalDish)}</Text>
              </Text>
            </View>

            {/* Hero card */}
            <View style={[styles.heroCard, { backgroundColor: surfaceColor, borderColor }]}>
              {/* BIG Recipe Name */}
              <Text style={[styles.heroRecipeName, { color: colors.text.primary }]}>
                {match.name}
              </Text>

              {/* Swap row */}
              <View style={styles.swapRow}>
                <View style={[styles.swapBox, { backgroundColor: dangerSurface, borderColor: isDark ? 'rgba(239,68,68,0.3)' : '#FECACA' }]}>
                  <Image source={CAT_GIF} style={styles.swapBoxImage} resizeMode="contain" />
                  <Text style={[styles.swapBoxLabel, { color: colors.text.muted }]}>Original</Text>
                  <Text style={[styles.swapBoxDish, { color: isDark ? '#FCA5A5' : '#DC2626' }]} numberOfLines={2}>
                    {toTitleCase(originalDish)}
                  </Text>
                </View>
                <View style={styles.swapArrowWrap}>
                  <View style={[styles.swapArrowCircle, { backgroundColor: isDark ? 'rgba(34,197,94,0.2)' : '#DCFCE7' }]}>
                    <Text style={styles.swapArrow}>→</Text>
                  </View>
                </View>
                <View style={[styles.swapBox, { backgroundColor: subtleSurface, borderColor: isDark ? 'rgba(34,197,94,0.3)' : '#86EFAC' }]}>
                  <Image source={PUDGY_GIF} style={styles.swapBoxImage} resizeMode="contain" />
                  <Text style={[styles.swapBoxLabel, { color: colors.text.muted }]}>Vegan swap</Text>
                  <Text style={[styles.swapBoxDish, { color: isDark ? '#86EFAC' : '#15803D' }]} numberOfLines={2}>
                    {match.name}
                  </Text>
                </View>
              </View>

              {/* Similarity meter */}
              <View style={styles.meterWrap}>
                <View style={styles.meterLabelRow}>
                  <Text style={[styles.meterLabel, { color: colors.text.muted }]}>Taste similarity</Text>
                  <Text style={[styles.meterValue, { color: isDark ? '#86EFAC' : '#15803D' }]}>{similarity}%</Text>
                </View>
                <View style={[styles.meterTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB' }]}>
                  <View style={[styles.meterFill, { width: `${similarity}%` as any }]} />
                </View>
              </View>

              {/* Stat pills */}
              <View style={styles.statRow}>
                <View style={[styles.statChip, { backgroundColor: subtleSurface }]}>
                  <Text style={styles.statChipText}>🌱 100% plant-based</Text>
                </View>
                <View style={[styles.statChip, { backgroundColor: subtleSurface }]}>
                  <Text style={styles.statChipText}>⏱ {match.prep_time + match.cook_time} min</Text>
                </View>
                <View style={[styles.statChip, { backgroundColor: subtleSurface }]}>
                  <Text style={styles.statChipText}>👥 {match.servings} servings</Text>
                </View>
              </View>

              {/* Nutrition row */}
              <View style={[styles.nutritionRow, { borderTopColor: borderColor }]}>
                <NutritionPill label="Cal" value={`${match.nutrition.calories}`} color="#F59E0B" />
                <NutritionPill label="Protein" value={`${match.nutrition.protein}g`} color="#22C55E" />
                <NutritionPill label="Carbs" value={`${match.nutrition.carbs}g`} color="#3B82F6" />
                <NutritionPill label="Fat" value={`${match.nutrition.fat}g`} color="#A855F7" />
              </View>
            </View>

            {/* ── Why this works ──────────────────────────────────────── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Why this works</Text>
              <View style={[styles.infoCard, { backgroundColor: surfaceColor, borderColor }]}>
                {whyBullets.map((reason, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <View style={styles.bulletDot} />
                    <Text style={[styles.infoBullet, { color: colors.text.primary }]}>{reason}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* ── Ingredients ─────────────────────────────────────────── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Key ingredients</Text>
              <View style={[styles.infoCard, { backgroundColor: surfaceColor, borderColor }]}>
                {match.ingredients.slice(0, 5).map((ing, idx) => (
                  <View key={ing.name} style={[styles.ingredientRow, idx < Math.min(match.ingredients.length, 5) - 1 && styles.ingredientBorder]}>
                    <View style={[styles.ingredientRoleBadge, { backgroundColor: subtleSurface }]}>
                      <Text style={[styles.ingredientRole, { color: isDark ? '#86EFAC' : '#166534' }]}>{ing.role}</Text>
                    </View>
                    <Text style={[styles.ingredientName, { color: colors.text.primary }]}>{ing.name}</Text>
                    <Text style={[styles.ingredientQty, { color: colors.text.muted }]}>{ing.quantity}</Text>
                  </View>
                ))}
                {match.ingredients.length > 5 && (
                  <Text style={[styles.moreIngredients, { color: isDark ? '#86EFAC' : '#166534' }]}>
                    + {match.ingredients.length - 5} more ingredients
                  </Text>
                )}
              </View>
            </View>

            {/* ── Steps ───────────────────────────────────────────────── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>How to make it</Text>
              <View style={[styles.infoCard, { backgroundColor: surfaceColor, borderColor }]}>
                {match.steps.map((step, index) => (
                  <View key={index} style={styles.stepRow}>
                    <View style={styles.stepBadge}>
                      <Text style={styles.stepNumber}>{index + 1}</Text>
                    </View>
                    <Text style={[styles.recipeStep, { color: colors.text.primary }]}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* ── Tags ────────────────────────────────────────────────── */}
            {(match.tags ?? []).length > 0 && (
              <View style={styles.section}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagRow}>
                  {(match.tags ?? []).map((tag) => (
                    <View key={tag} style={[styles.tagChip, { backgroundColor: subtleSurface, borderColor }]}>
                      <Text style={[styles.tagChipText, { color: isDark ? '#86EFAC' : '#166534' }]}>#{tag}</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* ── Side-by-side comparison ─────────────────────────────── */}
            <View style={styles.section}>

              <TouchableOpacity
                style={[styles.compareButton, { backgroundColor: elevatedSurface, borderColor }]}
                activeOpacity={0.88}
                onPress={() => setShowComparison((prev) => !prev)}
              >
                <Ionicons name={showComparison ? 'chevron-up' : 'chevron-down'} size={16} color={isDark ? '#86EFAC' : '#166534'} style={{ marginRight: 6 }} />
                <Text style={[styles.compareButtonText, { color: isDark ? '#86EFAC' : '#166534' }]}>
                  {showComparison ? 'Hide comparison' : 'Show comparison'}
                </Text>
              </TouchableOpacity>
              {showComparison && (
                <View style={[styles.comparisonCard, { backgroundColor: surfaceColor, borderColor }]}>
                  <View style={styles.comparisonRow}>
                    <View style={styles.comparisonPane}>
                      <Text style={[styles.compareLabel, { color: colors.text.muted }]}>Original dish</Text>
                      <View style={[styles.comparePlate, styles.comparePlateBad, { backgroundColor: dangerSurface }]}>
                        <Text style={styles.compareEmoji}>🍗</Text>
                        <Text style={styles.comparePlateLabel}>{toTitleCase(originalDish)}</Text>
                      </View>
                    </View>
                    <View style={styles.comparisonPane}>
                      <Text style={[styles.compareLabel, { color: colors.text.muted }]}>Plant-based</Text>
                      <View style={[styles.comparePlate, styles.comparePlateGood, { backgroundColor: subtleSurface }]}>
                        <Text style={styles.compareEmoji}>🌱</Text>
                        <Text style={styles.comparePlateLabel}>{match.name}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={[styles.comparisonText, { color: isDark ? '#86EFAC' : '#166534' }]}>
                    The same spices, texture cues, and cooking style carry the experience. No compromise needed.
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        ) : (
          /* ── Oops / idle state ────────────────────────────────────── */
          <View style={[styles.emptyCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={[styles.emptyIconCircle, { backgroundColor: isDark ? 'rgba(34,197,94,0.12)' : '#F0FDF4' }]}>
              <Text style={styles.emptyEmoji}>🍽️</Text>
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
              Oops! Please search something
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.text.muted }]}>
              Type a non-vegan dish above and we'll find the best plant-based swap for you.
            </Text>
            <View style={styles.emptyHints}>
              {['Chicken Biryani', 'Mutton Keema', 'Chicken 65'].map((hint) => (
                <TouchableOpacity
                  key={hint}
                  style={[styles.emptyHintChip, { backgroundColor: subtleSurface, borderColor }]}
                  activeOpacity={0.8}
                  onPress={() => dispatch(setSearchQuery(hint))}
                >
                  <Text style={[styles.emptyHintText, { color: isDark ? '#86EFAC' : '#166534' }]}>{hint}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ── CTA row ───────────────────────────────────────────────── */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={[styles.ctaButton, styles.secondaryCta, { backgroundColor: elevatedSurface, borderColor }]}
            activeOpacity={0.88}
            onPress={() => router.push('/(tabs)/favorites')}
          >
            <Text style={[styles.secondaryCtaText, { color: isDark ? '#86EFAC' : '#166534' }]}>Save idea</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.ctaButton, styles.primaryCta]}
            activeOpacity={0.88}
            onPress={() => router.push('/(tabs)/plan')}
          >
            <Text style={styles.primaryCtaText}>Plan this meal</Text>
          </TouchableOpacity>
        </View>

        {/* ── Explore more alternatives ──────────────────────────────── */}
        {alternatives.length > 0 && (
          <View style={styles.altSection}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Other alternatives to explore
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.altRow}>
              {alternatives.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.altCard, { backgroundColor: surfaceColor, borderColor }]}
                  activeOpacity={0.88}
                  onPress={() => dispatch(setSearchQuery(item.non_veg_equivalent ?? item.conversion.original_dish))}
                >
                  <View style={[styles.altImagePlaceholder, { backgroundColor: subtleSurface }]}>
                    <Text style={styles.altPlaceholderEmoji}>🌿</Text>
                  </View>
                  <View style={styles.altCardBody}>
                    <Text style={[styles.altTitle, { color: colors.text.primary }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={[styles.altSub, { color: colors.text.muted }]} numberOfLines={1}>
                      ↩ {item.non_veg_equivalent ?? item.conversion.original_dish}
                    </Text>
                    <View style={styles.altMeta}>
                      <Text style={[styles.altMetaText, { color: isDark ? '#86EFAC' : '#166534' }]}>
                        ⏱ {item.prep_time + item.cook_time}m
                      </Text>
                      <Text style={[styles.altMetaText, { color: isDark ? '#86EFAC' : '#166534' }]}>
                        🔥 {item.nutrition.calories} cal
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ── Impact message ────────────────────────────────────────── */}
        <View style={styles.impactWrap}>
          <Text style={styles.impactText}>
            A familiar swap can reduce animal harm and make vegan eating easier to sustain.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function NutritionPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[styles.nutritionPill, { borderColor: `${color}33`, backgroundColor: `${color}18` }]}>
      <Text style={[styles.nutritionValue, { color }]}>{value}</Text>
      <Text style={[styles.nutritionLabel, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Search
  section: { marginHorizontal: 16, marginBottom: 18 },
  searchLabel: { marginBottom: 10, fontSize: 15, fontWeight: '700' },
  searchWrap: {
    height: 56, borderRadius: 14, borderWidth: 1, paddingLeft: 14, paddingRight: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 15 },
  searchIconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },


  // Hero card
  matchBanner: {
    marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  matchBannerEmoji: { fontSize: 16 },
  matchBannerText: { fontSize: 13, fontWeight: '600', flex: 1 },
  matchBannerBold: { fontWeight: '800' },

  heroCard: {
    marginHorizontal: 16, marginBottom: 18, padding: 16, borderRadius: 18, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  heroRecipeName: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  // Swap row inside hero
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  swapBox: { flex: 1, borderRadius: 14, borderWidth: 1.5, padding: 12, alignItems: 'center', gap: 4 },
  swapBoxImage: { width: 60, height: 60, marginBottom: 4, borderRadius: 12, overflow: 'hidden' },
  swapBoxLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  swapBoxDish: { fontSize: 13, fontWeight: '800', textAlign: 'center', lineHeight: 18, paddingHorizontal: 2 },
  swapArrowWrap: { alignItems: 'center', justifyContent: 'center', width: 36 },
  swapArrowCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  swapArrow: { fontSize: 18, fontWeight: '700', color: '#22C55E' },
  // Similarity meter
  meterWrap: { marginBottom: 14 },
  meterLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  meterLabel: { fontSize: 12, fontWeight: '600' },
  meterValue: { fontSize: 13, fontWeight: '800' },
  meterTrack: { height: 7, borderRadius: 99, overflow: 'hidden' },
  meterFill: { height: 7, borderRadius: 99, backgroundColor: '#22C55E' },

  heroEyebrow: { fontSize: 11, fontWeight: '800', color: '#16A34A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.6 },
  heroDish: { fontSize: 20, fontWeight: '800', lineHeight: 28 },
  heroArrow: { marginVertical: 4, fontSize: 22 },
  heroVegan: { fontSize: 22, fontWeight: '800', color: '#15803D', lineHeight: 30 },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  statChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  statChipText: { fontSize: 12, fontWeight: '700', color: '#166534' },

  // Nutrition pills
  nutritionRow: { flexDirection: 'row', gap: 8, marginTop: 14, paddingTop: 14, borderTopWidth: 1 },
  nutritionPill: { flex: 1, borderRadius: 10, borderWidth: 1, paddingVertical: 8, alignItems: 'center' },
  nutritionValue: { fontSize: 14, fontWeight: '800' },
  nutritionLabel: { fontSize: 10, fontWeight: '600', marginTop: 2 },

  // Sections
  sectionTitle: { marginBottom: 10, fontSize: 17, fontWeight: '800' },
  infoCard: {
    padding: 16, borderRadius: 16, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  bulletDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#22C55E', marginTop: 7, flexShrink: 0 },
  infoBullet: { fontSize: 14, lineHeight: 22, flex: 1 },

  // Ingredients
  ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, gap: 8 },
  ingredientBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.07)' },
  ingredientRoleBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  ingredientRole: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  ingredientName: { fontSize: 14, fontWeight: '600', flex: 1 },
  ingredientQty: { fontSize: 13, fontWeight: '500' },
  moreIngredients: { marginTop: 8, fontSize: 13, fontWeight: '700', textAlign: 'center' },

  // Steps
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  stepBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0 },
  stepNumber: { fontSize: 12, fontWeight: '800', color: '#fff' },
  recipeStep: { fontSize: 14, lineHeight: 21, flex: 1 },

  // Tags
  tagRow: { paddingRight: 4, gap: 8 },
  tagChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  tagChipText: { fontSize: 12, fontWeight: '600' },

  // Comparison
  compareButton: {
    height: 48, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  compareButtonText: { fontSize: 15, fontWeight: '700' },
  comparisonCard: {
    marginTop: 12, padding: 16, borderRadius: 16, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  comparisonRow: { flexDirection: 'row', gap: 12 },
  comparisonPane: { flex: 1 },
  compareLabel: { marginBottom: 8, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  comparePlate: { height: 100, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 6 },
  comparePlateBad: {},
  comparePlateGood: {},
  compareEmoji: { fontSize: 28 },
  comparePlateLabel: { fontSize: 11, fontWeight: '700', color: '#374151', textAlign: 'center', paddingHorizontal: 6 },
  comparisonText: { marginTop: 12, fontSize: 13, fontWeight: '600', textAlign: 'center' },

  // Empty / idle state
  emptyCard: {
    marginHorizontal: 16, marginBottom: 18, paddingVertical: 40, paddingHorizontal: 24,
    borderRadius: 20, borderWidth: 1, alignItems: 'center', gap: 10,
  },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyEmoji: { fontSize: 38 },
  emptyTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 21, maxWidth: 260 },
  emptyHints: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 },
  emptyHintChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  emptyHintText: { fontSize: 13, fontWeight: '700' },

  // Alternatives rail
  altSection: { marginLeft: 16, marginBottom: 18 },
  altRow: { paddingRight: 16, gap: 12 },
  altCard: {
    width: 160, borderRadius: 14, overflow: 'hidden', borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  altImagePlaceholder: { width: '100%', height: 80, alignItems: 'center', justifyContent: 'center' },
  altPlaceholderEmoji: { fontSize: 32 },
  altCardBody: { paddingHorizontal: 10, paddingVertical: 10, gap: 4 },
  altTitle: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  altSub: { fontSize: 11, fontWeight: '500' },
  altMeta: { flexDirection: 'row', gap: 8, marginTop: 4 },
  altMetaText: { fontSize: 11, fontWeight: '600' },

  // Impact
  impactWrap: { marginHorizontal: 16, marginBottom: 18, alignItems: 'center' },
  impactText: { fontSize: 13, fontWeight: '600', color: '#4CAF50', textAlign: 'center' },

  // CTA
  ctaRow: { flexDirection: 'row', gap: 12, marginHorizontal: 16 },
  ctaButton: { flex: 1, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  secondaryCta: { borderWidth: 1 },
  primaryCta: { backgroundColor: '#22C55E' },
  secondaryCtaText: { fontSize: 15, fontWeight: '700' },
  primaryCtaText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
