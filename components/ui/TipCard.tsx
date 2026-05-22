// components/ui/TipCard.tsx
// Enhanced tip card with leaf illustration and dark green gradient

import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface TipCardProps {
  icon: string;
  tip: string;
  onPress?: () => void;
}

export function TipCard({ icon, tip, onPress }: TipCardProps) {
  const { colors, effectiveMode } = useThemeColors();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const opacityAnim = React.useRef(new Animated.Value(1)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, [slideAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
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
  
  // Theme-aware gradient for inspirational feel
  const gradientColors = effectiveMode === 'dark'
    ? ['rgba(28, 37, 29, 0.98)', 'rgba(14, 20, 15, 1)'] as const
    : ['rgba(220, 252, 231, 0.98)', 'rgba(240, 253, 244, 0.96)'] as const;

  const containerColors = {
    backgroundColor: effectiveMode === 'dark' ? colors.card : '#ffffff',
    borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.28)',
    shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.2,
  } as const;
  
  return (
    <Animated.View 
      style={[
        styles.container,
        containerColors,
        { 
          transform: [{ scale: scaleAnim }, { translateX: slideAnim }],
          opacity: opacityAnim
        }
      ]}
    >
      <TouchableOpacity activeOpacity={0.95} onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
        <LinearGradient
          colors={gradientColors}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.icon}>{icon}</Text>
              <Text style={[styles.title, { color: colors.primary }]}>Daily Motivation</Text>
            </View>
            <Text
              style={[
                styles.tip,
                { color: effectiveMode === 'dark' ? colors.text.primary : colors.text.secondary },
              ]}
            >
              {tip}
            </Text>
          </View>

          <View style={styles.leafBackground}>
            <Text style={styles.leafIcon}>🌿</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.28)',
    backgroundColor: '#ffffff',
  },
  gradient: {
    padding: 18,
    position: 'relative',
  },
  content: {
    position: 'relative',
    zIndex: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  icon: {
    fontSize: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#22C55E',
  },
  tip: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22,
  },
  leafBackground: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    opacity: 0.08,
    zIndex: 1,
  },
  leafIcon: {
    fontSize: 80,
    color: '#22C55E',
  },
});
