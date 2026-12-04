// components/ui/RecipeCard.tsx
// Ultra-compact recipe card for optimized horizontal scrolling

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { IllustrationTile } from './IllustrationTile';
import { useThemeColors } from '../../hooks/useThemeColors';

interface RecipeCardProps {
  symbol: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
  time: string;
  calories: string;
  size?: 'small' | 'medium' | 'large';
  rating?: number;
  difficulty?: string;
  onPress?: () => void;
}

export function RecipeCard({ 
  symbol,
  icon,
  title, 
  time, 
  calories, 
  size = 'medium', 
  rating,
  difficulty,
  onPress 
}: RecipeCardProps) {
  const { colors, effectiveMode } = useThemeColors();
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
        {
          backgroundColor: effectiveMode === 'dark' ? colors.card : '#ffffff',
          borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.22)' : 'rgba(34, 197, 94, 0.24)',
          transform: [{ scale: scaleAnim }],
        },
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
          <IllustrationTile symbol={symbol} icon={icon} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.45)']}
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
                    difficulty === 'Easy' ? '#16A34A' : difficulty === 'Medium' ? '#D97706' : '#DC2626',
                },
              ]}
            >
              <Text style={styles.difficultyText}>{difficulty}</Text>
            </View>
          )}
          
          {/* Top-right rating */}
          {rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={11} color="#fbbf24" />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          )}
        </View>

        {/* Content Section */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.metadata}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={12} color={colors.text.secondary} />
              <Text style={[styles.metaText, { color: colors.text.secondary }]}>{time}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="flame-outline" size={12} color={colors.text.secondary} />
              <Text style={[styles.metaText, { color: colors.text.secondary }]}>{calories}</Text>
            </View>
          </View>
        </View>

        {/* Bookmark Button */}
        <TouchableOpacity 
          style={[
            styles.bookmarkButton,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(22, 163, 74, 0.12)',
            },
          ]}
          onPress={handleBookmarkPress}
        >
          <Animated.View style={{ transform: [{ scale: bookmarkAnim }] }}>
            <Ionicons name="bookmark-outline" size={13} color={colors.primaryText} />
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
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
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
    height: 118,
    overflow: 'hidden',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  difficultyBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  ratingContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FDE68A',
  },
  content: {
    padding: 11,
    paddingRight: 34,
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
    lineHeight: 18,
  },
  metadata: {
    flexDirection: 'row',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bookmarkButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
