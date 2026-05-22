// src/screens/DietScreen.tsx
// Smart Kitchen - Comprehensive Diet & Nutrition Screen

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DietQuickActions } from '../../components/ui/DietQuickActions';
import { IngredientGenerator } from '../../components/ui/IngredientGenerator';
import { MealGenerator } from '../../components/ui/MealGenerator';
import { NutritionCard } from '../../components/ui/NutritionCard';
import { ProfileButton } from '../../components/ui/ProfileButton';
import { RecommendedRecipes } from '../../components/ui/RecommendedRecipes';
import { SmartSearchBar } from '../../components/ui/SmartSearchBar';
import { UserProfileForm } from '../../components/ui/UserProfileForm';
import { useThemeColors } from '../../hooks/useThemeColors';

type QuickAction = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
};

type Recipe = {
  id: string;
  title: string;
  time: string;
  calories: string;
  protein: string;
  image: string;
  tags: string[];
};

export default function DietScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const tabBarClearance = insets.bottom + 92;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChip, setSelectedChip] = useState('all');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [nutritionData, setNutritionData] = useState({
    calories: { current: 1450, target: 2000 },
    protein: { current: 52, target: 80 },
    carbs: { current: 180, target: 300 },
    fats: { current: 45, target: 65 }
  });

  const quickActions: QuickAction[] = [
    {
      id: 'meal-plan',
      icon: 'restaurant-outline',
      title: 'Generate Meal Plan',
      subtitle: 'AI-powered weekly menu',
      color: '#22C55E',
    },
    {
      id: 'ingredients',
      icon: 'basket-outline',
      title: 'Cook With Ingredients',
      subtitle: 'Use what you have',
      color: '#3B82F6',
    },
    {
      id: 'protein',
      icon: 'barbell-outline',
      title: 'High Protein',
      subtitle: 'Boost your protein intake',
      color: '#F59E0B',
    },
    {
      id: 'nutrition',
      icon: 'pie-chart-outline',
      title: 'Track Nutrition',
      subtitle: 'Monitor your macros',
      color: '#8B5CF6',
    },
  ];

  const handleNutritionUpdate = (type: string, amount: number) => {
    setNutritionData(prev => ({
      ...prev,
      [type]: {
        ...prev[type as keyof typeof prev],
        current: prev[type as keyof typeof prev].current + amount
      }
    }));
  };

  const handleProfileUpdate = (profile: any) => {
    console.log('Profile updated:', profile);
    // Here you would calculate nutrition needs based on profile
    // and update the nutritionData state
  };

  const recommendedRecipes: Recipe[] = [
    {
      id: '1',
      title: 'Protein-Rich Dal Tadka',
      time: '25 min',
      calories: '320 cal',
      protein: '18g',
      image: 'https://picsum.photos/seed/dal/400/300',
      tags: ['High Protein', 'Indian'],
    },
    {
      id: '2',
      title: 'Quick Chickpea Salad',
      time: '10 min',
      calories: '280 cal',
      protein: '12g',
      image: 'https://picsum.photos/seed/chickpea/400/300',
      tags: ['Quick', 'High Protein'],
    },
    {
      id: '3',
      title: 'Budget Veggie Stir Fry',
      time: '15 min',
      calories: '220 cal',
      protein: '8g',
      image: 'https://picsum.photos/seed/stirfry/400/300',
      tags: ['Budget', 'Quick'],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar barStyle={effectiveMode === 'dark' ? 'light-content' : 'dark-content'} />
      
      <ScrollView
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

        <View style={styles.nutritionSection}>
          <View style={styles.nutritionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Daily Nutrition Goals</Text>
            <ProfileButton onPress={() => setShowProfileModal(true)} />
          </View>
          <NutritionCard 
            calories={`${nutritionData.calories.current} of ${nutritionData.calories.target} calories`}
            nutritionBars={[
              { 
                label: 'Protein', 
                value: `${nutritionData.protein.current}g / ${nutritionData.protein.target}g`, 
                current: nutritionData.protein.current, 
                target: nutritionData.protein.target, 
                color: '#22C55E' 
              },
              { 
                label: 'Carbs', 
                value: `${nutritionData.carbs.current}g / ${nutritionData.carbs.target}g`, 
                current: nutritionData.carbs.current, 
                target: nutritionData.carbs.target, 
                color: '#3B82F6' 
              },
              { 
                label: 'Fats', 
                value: `${nutritionData.fats.current}g / ${nutritionData.fats.target}g`, 
                current: nutritionData.fats.current, 
                target: nutritionData.fats.target, 
                color: '#F59E0B' 
              },
            ]}
            onNutritionUpdate={handleNutritionUpdate}
          />
        </View>

        <UserProfileForm 
          visible={showProfileModal}
          onProfileUpdate={handleProfileUpdate}
          onClose={() => setShowProfileModal(false)}
        />

        <DietQuickActions 
          actions={quickActions}
          onActionPress={(actionId) => console.log('Action pressed:', actionId)}
        />

        <IngredientGenerator 
          onAddIngredients={() => console.log('Add ingredients pressed')}
        />

        <RecommendedRecipes 
          recipes={recommendedRecipes}
          onRecipePress={(recipeId) => console.log('Recipe pressed:', recipeId)}
        />

        <MealGenerator 
          onGenerateMeals={() => console.log('Generate meals pressed')}
        />

        <View style={[styles.bottomSpacing, { height: tabBarClearance }]} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={[styles.fab, { bottom: insets.bottom + 88 }]}>
        <Ionicons name="add" size={22} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  nutritionSection: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  nutritionHeader: {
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
  fab: {
    position: 'absolute',
    right: 12,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#22C55E',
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
