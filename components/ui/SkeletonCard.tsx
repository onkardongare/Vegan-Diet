// components/ui/SkeletonCard.tsx
// Skeleton loading card for better loading states

import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface SkeletonCardProps {
  size?: 'small' | 'medium' | 'large';
  type?: 'recipe' | 'stat' | 'category';
}

export function SkeletonCard({ size = 'medium', type = 'recipe' }: SkeletonCardProps) {
  const { effectiveMode } = useThemeColors();
  const shimmerAnim = React.useRef(new Animated.Value(0)).current;
  
  React.useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    shimmerAnimation.start();
    
    return () => shimmerAnimation.stop();
  }, [shimmerAnim]);

  const getDimensions = () => {
    if (type === 'stat') {
      return { width: '100%' as const, height: 120 };
    }
    
    switch (size) {
      case 'small':
        return { width: 160, height: 180 };
      case 'medium':
        return { width: 240, height: 200 };
      case 'large':
        return { width: 320, height: 220 };
      default:
        return { width: 240, height: 200 };
    }
  };

  const dimensions = getDimensions();
  const shimmerColors = effectiveMode === 'dark' 
    ? (['#2a2a2a', '#3a3a3a', '#2a2a2a'] as const)
    : (['#f0f0f0', '#e0e0e0', '#f0f0f0'] as const);

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  if (type === 'stat') {
    return (
      <View style={[styles.statContainer, dimensions]}>
        <View style={styles.statContent}>
          <View style={styles.statIconSkeleton} />
          <View style={styles.statValueSkeleton} />
          <View style={styles.statLabelSkeleton} />
        </View>
        <Animated.View
          style={[
            styles.shimmer,
            {
              transform: [{ translateX: shimmerTranslate }],
              width: 400,
            },
          ]}
        >
          <LinearGradient
            colors={shimmerColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shimmerGradient}
          />
        </Animated.View>
      </View>
    );
  }

  if (type === 'category') {
    return (
      <View style={[styles.categoryContainer]}>
        <View style={styles.categoryContent}>
          <View style={styles.categoryIconSkeleton} />
          <View style={styles.categoryTextSkeleton} />
        </View>
        <Animated.View
          style={[
            styles.shimmer,
            {
              transform: [{ translateX: shimmerTranslate }],
              width: 120,
            },
          ]}
        >
          <LinearGradient
            colors={shimmerColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shimmerGradient}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, dimensions]}>
      <View style={styles.imageSkeleton} />
      <View style={styles.content}>
        <View style={styles.titleSkeleton} />
        <View style={styles.metadataSkeleton}>
          <View style={styles.timeSkeleton} />
          <View style={styles.caloriesSkeleton} />
        </View>
      </View>
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{ translateX: shimmerTranslate }],
            width: 400,
          },
        ]}
      >
        <LinearGradient
          colors={shimmerColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  imageSkeleton: {
    height: '65%',
    backgroundColor: '#f0f0f0',
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  titleSkeleton: {
    height: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 8,
    width: '80%',
  },
  metadataSkeleton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeSkeleton: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: 60,
  },
  caloriesSkeleton: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: 50,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  shimmerGradient: {
    flex: 1,
    opacity: 0.3,
  },
  // Stat skeleton styles
  statContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  statIconSkeleton: {
    width: 32,
    height: 32,
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    marginBottom: 8,
  },
  statValueSkeleton: {
    height: 24,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: 60,
    marginBottom: 4,
  },
  statLabelSkeleton: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: 80,
  },
  // Category skeleton styles
  categoryContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    overflow: 'hidden',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  categoryIconSkeleton: {
    width: 16,
    height: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  categoryTextSkeleton: {
    height: 14,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: 60,
  },
});
