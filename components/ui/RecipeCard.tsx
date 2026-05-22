// components/ui/RecipeCard.tsx
// Ultra-compact recipe card for optimized horizontal scrolling

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface RecipeCardProps {
  image: string;
  title: string;
  time: string;
  calories: string;
  size?: 'small' | 'medium' | 'large';
  rating?: number;
  difficulty?: string;
  onPress?: () => void;
}

export function RecipeCard({ 
  image, 
  title, 
  time, 
  calories, 
  size = 'medium', 
  rating,
  difficulty,
  onPress 
}: RecipeCardProps) {
  const { effectiveMode } = useThemeColors();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const bookmarkAnim = React.useRef(new Animated.Value(1)).current;
  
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
      Animated.timing(bookmarkAnim, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(bookmarkAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const cardDimensions = {
    small: { width: 130, height: 170 },
    medium: { width: 160, height: 200 },
    large: { width: 240, height: 280 },
  };

  const dimensions = cardDimensions[size];

  return (
    <Animated.View 
      style={[
        styles.container,
        dimensions,
        { transform: [{ scale: scaleAnim }] }
      ]}
    >
      <TouchableOpacity
        style={styles.card}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        activeOpacity={0.9}
      >
        {/* Image Section */}
        <View style={styles.imageSection}>
          <Image source={{ uri: image }} style={[styles.image, { height: 120 }]} resizeMode="cover" />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.imageGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
          
          {/* Top-left difficulty badge */}
          {difficulty && (
            <View
              style={[
                styles.difficultyBadge,
                {
                  backgroundColor:
                    difficulty === 'Easy' ? '#22C55E' : difficulty === 'Medium' ? '#eab308' : '#ef4444',
                },
              ]}
            >
              <Text style={styles.difficultyText}>{difficulty}</Text>
            </View>
          )}
          
          {/* Top-right rating */}
          {rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={10} color="#fbbf24" />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          )}
        </View>

        {/* Content Section */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>{title}</Text>
          <View style={styles.metadata}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={10} color="#9ca3af" />
              <Text style={styles.metaText}>{time}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="flame-outline" size={10} color="#9ca3af" />
              <Text style={styles.metaText}>{calories}</Text>
            </View>
          </View>
        </View>

        {/* Bookmark Button */}
        <TouchableOpacity 
          style={[styles.bookmarkButton, { backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.25)' : 'rgba(34, 197, 94, 0.16)' }]}
          onPress={handleBookmarkPress}
        >
          <Animated.View style={{ transform: [{ scale: bookmarkAnim }] }}>
            <Ionicons name="bookmark-outline" size={12} color="#f9fafb" />
          </Animated.View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161B16',
    borderRadius: 20,
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.18)',
  },
  card: {
    flex: 1,
    position: 'relative',
  },
  imageSection: {
    position: 'relative',
    height: 120,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 120,
    borderRadius: 0,
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  difficultyBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#ffffff',
  },
  ratingContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 1,
  },
  ratingText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#fbbf24',
  },
  content: {
    padding: 10,
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f9fafb',
    marginBottom: 6,
    lineHeight: 17,
  },
  metadata: {
    flexDirection: 'row',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  metaText: {
    fontSize: 10,
    color: '#9ca3af',
    fontWeight: '500',
  },
  bookmarkButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
