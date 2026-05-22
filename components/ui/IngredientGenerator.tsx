import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface IngredientGeneratorProps {
  onAddIngredients: () => void;
}

export function IngredientGenerator({ onAddIngredients }: IngredientGeneratorProps) {
  const { colors, effectiveMode } = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Ingredient Generator</Text>
      <View style={[styles.ingredientCard, { backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF' }]}>
        <View style={styles.ingredientHeader}>
          <Ionicons name="leaf-outline" size={24} color="#22C55E" />
          <Text style={[styles.ingredientTitle, { color: colors.text.primary }]}>
            Pantry-Based Recipes
          </Text>
        </View>
        <Text style={[styles.ingredientSubtitle, { color: colors.text.secondary }]}>
          Tell us what ingredients you have, and we'll suggest recipes!
        </Text>
        <TouchableOpacity style={styles.ingredientButton} onPress={onAddIngredients}>
          <Text style={styles.ingredientButtonText}>Add Ingredients</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
  },
  ingredientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  ingredientTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  ingredientSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  ingredientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22C55E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  ingredientButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
