import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
}

export function RecommendedRecipes({ recipes, onRecipePress }: RecommendedRecipesProps) {
  const { colors, effectiveMode } = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Recommended Recipes</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {recipes.map((recipe) => (
          <TouchableOpacity
            key={recipe.id}
            style={[styles.recipeCard, { backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF' }]}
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
                  <Ionicons name="fitness-outline" size={14} color="#22C55E" />
                  <Text style={[styles.recipeMetaText, { color: '#22C55E' }]}>
                    {recipe.protein}
                  </Text>
                </View>
              </View>
              <View style={styles.recipeTags}>
                {recipe.tags.map((tag, index) => (
                  <View key={index} style={[styles.recipeTag, { backgroundColor: '#22C55E' + '20' }]}>
                    <Text style={[styles.recipeTagText, { color: '#22C55E' }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  recipeCard: {
    width: 280,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 12,
    overflow: 'hidden',
  },
  recipeImage: {
    width: '100%',
    height: 140,
  },
  recipeContent: {
    padding: 16,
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recipeTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
