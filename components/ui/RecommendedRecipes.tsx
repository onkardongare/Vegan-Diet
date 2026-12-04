import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IllustrationTile } from './IllustrationTile';
import { useThemeColors } from '../../hooks/useThemeColors';

interface Recipe {
  id: string;
  title: string;
  time: string;
  calories: string;
  protein: string;
  symbol: string;
  tags: string[];
}

interface RecommendedRecipesProps {
  recipes: Recipe[];
  onRecipePress: (recipeId: string) => void;
  onClearFilters?: () => void;
}

export function RecommendedRecipes({ recipes, onRecipePress, onClearFilters }: RecommendedRecipesProps) {
  const { colors, effectiveMode } = useThemeColors();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(Math.max(width * 0.72, 240), 320);
  const borderColor = effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : '#E5E7EB';

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Recommended Recipes</Text>
        <Text style={[styles.countText, { color: colors.text.secondary }]}>{recipes.length} found</Text>
      </View>

      {recipes.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
              borderColor,
            },
          ]}
        >
          <Ionicons name="search-outline" size={24} color={colors.text.muted} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>No matching meals</Text>
          <Text style={[styles.emptySubtitle, { color: colors.text.secondary }]}>
            Try a different search term or reset your active filter.
          </Text>
          {onClearFilters ? (
            <TouchableOpacity style={styles.resetBtn} onPress={onClearFilters} activeOpacity={0.85}>
              <Text style={styles.resetBtnText}>Clear Filters</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {recipes.map((recipe) => (
            <TouchableOpacity
              key={recipe.id}
              activeOpacity={0.88}
              style={[
                styles.recipeCard,
                {
                  width: cardWidth,
                  backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
                  borderColor,
                },
              ]}
              onPress={() => onRecipePress(recipe.id)}
            >
              <IllustrationTile symbol={recipe.symbol} style={styles.recipeImage} />
              <View style={styles.recipeContent}>
                <Text style={[styles.recipeTitle, { color: colors.text.primary }]}>
                  {recipe.title}
                </Text>
                <View style={styles.recipeMeta}>
                  <View style={styles.recipeMetaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.text.secondary} />
                    <Text style={[styles.recipeMetaText, { color: colors.text.secondary }]}>
                      {recipe.time}
                    </Text>
                  </View>
                  <View style={styles.recipeMetaItem}>
                    <Ionicons name="flame-outline" size={14} color={colors.text.secondary} />
                    <Text style={[styles.recipeMetaText, { color: colors.text.secondary }]}>
                      {recipe.calories}
                    </Text>
                  </View>
                  <View style={styles.recipeMetaItem}>
                    <Ionicons name="fitness-outline" size={14} color={colors.primaryText} />
                    <Text style={[styles.recipeMetaText, { color: colors.primaryText, fontWeight: '700' }]}>
                      {recipe.protein}
                    </Text>
                  </View>
                </View>
                <View style={styles.recipeTags}>
                  {recipe.tags.map((tag, index) => (
                    <View
                      key={index}
                      style={[
                        styles.recipeTag,
                        {
                          backgroundColor:
                            effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.12)',
                        },
                      ]}
                    >
                      <Text style={[styles.recipeTagText, { color: colors.primaryText }]}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 6,
    backgroundColor: '#16A34A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resetBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  recipeCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 12,
    overflow: 'hidden',
  },
  recipeImage: {
    width: '100%',
    height: 132,
  },
  recipeContent: {
    padding: 15,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  recipeMeta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  recipeMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recipeMetaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  recipeTags: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  recipeTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recipeTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
