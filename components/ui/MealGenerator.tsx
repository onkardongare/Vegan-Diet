import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface MealGeneratorProps {
  onGenerateMeals: () => void;
}

export function MealGenerator({ onGenerateMeals }: MealGeneratorProps) {
  const { colors, effectiveMode } = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>AI Meal Generator</Text>
      <View style={[styles.mealGeneratorCard, { backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF' }]}>
        <View style={styles.mealGeneratorHeader}>
          <Ionicons name="sparkles-outline" size={24} color="#8B5CF6" />
          <Text style={[styles.mealGeneratorTitle, { color: colors.text.primary }]}>
            Smart Meal Suggestions
          </Text>
        </View>
        <Text style={[styles.mealGeneratorSubtitle, { color: colors.text.secondary }]}>
          Get personalized meal recommendations based on your goals and preferences
        </Text>
        <TouchableOpacity style={[styles.mealGeneratorButton, { backgroundColor: '#8B5CF6' }]} onPress={onGenerateMeals}>
          <Text style={styles.mealGeneratorButtonText}>Generate Meals</Text>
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
  mealGeneratorCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
  },
  mealGeneratorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  mealGeneratorTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  mealGeneratorSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  mealGeneratorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  mealGeneratorButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
