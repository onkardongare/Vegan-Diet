// src/screens/FavoritesScreen.tsx
// Modern Saved Recipes screen with 2-column grid and category pills

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { IllustrationTile } from '../../components/ui/IllustrationTile';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui/Navbar';
import { useThemeColors } from '../../hooks/useThemeColors';
import { loadRecipeBookmarks, toggleRecipeBookmark } from '../../store/services/recipeBookmarks';

const { width: screenWidth } = Dimensions.get('window');

type Recipe = {
  id: string;
  title: string;
  time: string;
  calories: string;
  symbol: string;
  category: string;
  rating: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
};

type CategoryPillProps = {
  category: string;
  isSelected: boolean;
  onPress: () => void;
};

function CategoryPill({ category, isSelected, onPress }: CategoryPillProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.categoryPill,
        {
          transform: [{ scale: scaleAnim }],
          backgroundColor: isSelected ? '#22C55E' : '#161B16',
          borderColor: isSelected ? '#22C55E' : 'rgba(156, 163, 175, 0.2)',
        },
      ]}
    >
      <TouchableOpacity
        style={styles.categoryTouchable}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <Text style={[styles.categoryText, { color: isSelected ? '#ffffff' : '#9ca3af' }]}>
          {category}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

type RecipeCardProps = {
  item: Recipe;
  isBookmarked: boolean;
  onToggleBookmark: (recipeId: string) => void;
};

function RecipeCard({ item, isBookmarked, onToggleBookmark }: RecipeCardProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const bookmarkScaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handleBookmarkPress = () => {
    Animated.sequence([
      Animated.timing(bookmarkScaleAnim, {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(bookmarkScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onToggleBookmark(item.id);
  };

  return (
    <Animated.View
      style={[
        styles.recipeCard,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.cardTouchable}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={styles.card}>
          <View style={styles.imageContainer}>
            <IllustrationTile symbol={item.symbol} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.imageGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Bookmark ${item.title}`}
              accessibilityState={{ selected: isBookmarked }}
              style={styles.bookmarkButton}
              onPress={handleBookmarkPress}
              activeOpacity={0.7}
            >
              <Animated.View
                style={[
                  styles.bookmarkIcon,
                  {
                    transform: [{ scale: bookmarkScaleAnim }],
                    backgroundColor: isBookmarked ? '#22C55E' : 'rgba(255, 255, 255, 0.9)',
                  },
                ]}
              >
                <Ionicons
                  name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={16}
                  color={isBookmarked ? '#ffffff' : '#1f2937'}
                />
              </Animated.View>
            </TouchableOpacity>

            <View
              style={[
                styles.difficultyBadge,
                {
                  backgroundColor:
                    item.difficulty === 'Easy' ? '#22C55E' : item.difficulty === 'Medium' ? '#eab308' : '#ef4444',
                },
              ]}
            >
              <Text style={styles.difficultyText}>{item.difficulty}</Text>
            </View>

            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={12} color="#fbbf24" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.recipeTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.metadata}>
              <View style={styles.metadataItem}>
                <Ionicons name="time-outline" size={12} color="#9ca3af" />
                <Text style={styles.metadataText}>{item.time}</Text>
              </View>
              <View style={styles.metadataItem}>
                <Ionicons name="flame-outline" size={12} color="#9ca3af" />
                <Text style={styles.metadataText}>{item.calories}</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function FavoritesScreen() {
  const { colors } = useThemeColors();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookmarkedRecipes, setBookmarkedRecipes] = useState<string[]>([]);
  const [bookmarkError, setBookmarkError] = useState('');

  React.useEffect(() => {
    let active = true;
    loadRecipeBookmarks().then(
      ids => { if (active) setBookmarkedRecipes(ids); },
      () => { if (active) setBookmarkError('Couldn’t load bookmarks from this device. Tap a bookmark to try again.'); }
    );
    return () => { active = false; };
  }, []);
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  
  const bottomPad = insets.bottom + 80 + 16;

  const categories = [
    'All',
    'Breakfast', 
    'Lunch',
    'Dinner',
    'Snacks',
    'Desserts'
  ];

  const recipes: Recipe[] = [
    {
      id: '1',
      title: 'Creamy Herbed Pasta',
      time: '25 min',
      calories: '320 cal',
      symbol: '🍝',
      category: 'Dinner',
      rating: 4.8,
      difficulty: 'Easy'
    },
    {
      id: '2',
      title: 'Buddha Bowl',
      time: '30 min',
      calories: '380 cal',
      symbol: '🥗',
      category: 'Lunch',
      rating: 4.6,
      difficulty: 'Medium'
    },
    {
      id: '3',
      title: 'Smoky Bean Tacos',
      time: '20 min',
      calories: '280 cal',
      symbol: '🌮',
      category: 'Dinner',
      rating: 4.9,
      difficulty: 'Easy'
    },
    {
      id: '4',
      title: 'Green Smoothie Bowl',
      time: '15 min',
      calories: '220 cal',
      symbol: '🥝',
      category: 'Breakfast',
      rating: 4.7,
      difficulty: 'Easy'
    },
    {
      id: '5',
      title: 'Chickpea Curry',
      time: '35 min',
      calories: '420 cal',
      symbol: '🍛',
      category: 'Dinner',
      rating: 4.8,
      difficulty: 'Medium'
    },
    {
      id: '6',
      title: 'Overnight Oats',
      time: '5 min',
      calories: '280 cal',
      symbol: '🌾',
      category: 'Breakfast',
      rating: 4.5,
      difficulty: 'Easy'
    },
    {
      id: '7',
      title: 'Plant Protein Burger',
      time: '25 min',
      calories: '450 cal',
      symbol: '🍔',
      category: 'Lunch',
      rating: 4.9,
      difficulty: 'Medium'
    },
    {
      id: '8',
      title: 'Energy Balls',
      time: '10 min',
      calories: '180 cal',
      symbol: '🍫',
      category: 'Snacks',
      rating: 4.4,
      difficulty: 'Easy'
    }
  ];

  const filteredRecipes = selectedCategory === 'All' 
    ? recipes 
    : recipes.filter(recipe => recipe.category === selectedCategory);

  const toggleBookmark = async (recipeId: string) => {
    try {
      const ids = await toggleRecipeBookmark(recipeId);
      setBookmarkedRecipes(ids);
      setBookmarkError('');
    } catch {
      setBookmarkError('Couldn’t save that bookmark on this device. Tap it to try again.');
    }
  };

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        <Navbar
          title="Saved Recipes"
          subtitle="Your recipes and shares that inspire others."
          badgeText={`${filteredRecipes.length} recipes`}
          iconName="search-outline"
          leadingAction="none"
        />

        {bookmarkError ? (
          <Text accessibilityLiveRegion="polite" style={[styles.bookmarkError, { color: colors.text.primary }]}>
            {bookmarkError}
          </Text>
        ) : null}

        {/* Category Filter Pills */}
        <View style={styles.categoriesContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          >
            {categories.map((category) => (
              <CategoryPill
                key={category}
                category={category}
                isSelected={selectedCategory === category}
                onPress={() => setSelectedCategory(category)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Recipe Grid - 2 Columns */}
        <View style={styles.recipesContainer}>
          <FlatList
            data={filteredRecipes}
            renderItem={({ item }) => (
              <RecipeCard
                item={item}
                isBookmarked={bookmarkedRecipes.includes(item.id)}
                onToggleBookmark={toggleBookmark}
              />
            )}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="bookmark-outline" size={48} color="#22C55E" />
                </View>
                <Text style={styles.emptyTitle}>No recipes found</Text>
                <Text style={styles.emptySubtitle}>
                  Try selecting a different category
                </Text>
              </View>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F0C',
  },
  bookmarkError: {
    marginHorizontal: 12,
    marginBottom: 12,
  },
  // Category Pills
  categoriesContainer: {
    marginBottom: 24,
  },
  categoriesList: {
    paddingHorizontal: 12,
    paddingRight: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Recipe Grid
  recipesContainer: {
    paddingHorizontal: 12,
  },
  row: {
    justifyContent: 'space-between',
  },
  recipeCard: {
    width: (screenWidth - 36) / 2, // 2 columns with tighter side padding
    height: 280,
    marginBottom: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  cardTouchable: {
    flex: 1,
  },
  card: {
    flex: 1,
    backgroundColor: '#161B16',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(156, 163, 175, 0.1)',
  },
  // Image Section - 70%
  imageContainer: {
    height: '70%',
    position: 'relative',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  bookmarkButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  bookmarkIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  difficultyBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  ratingContainer: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 2,
  },
  // Info Section - 30%
  infoContainer: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  recipeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
    lineHeight: 18,
    marginBottom: 8,
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metadataText: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 20,
  },
});
