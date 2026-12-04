// components/ui/TipCard.tsx
// Enhanced tip card with leaf illustration and dark green gradient

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface TipCardProps {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  tip: string;
  onPress?: () => void;
}

export function TipCard({ icon = 'bulb', tip, onPress }: TipCardProps) {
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
    : ['rgba(220, 252, 231, 0.98)', 'rgba(240, 253, 244, 0.98)'] as const;

  const containerColors = {
    backgroundColor: effectiveMode === 'dark' ? colors.card : '#ffffff',
    borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.22)' : 'rgba(22, 163, 74, 0.3)',
    shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.16,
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
              <View style={styles.headerLeft}>
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor: effectiveMode === 'dark'
                        ? 'rgba(74, 222, 128, 0.18)'
                        : 'rgba(21, 128, 61, 0.12)',
                    },
                  ]}
                >
                  <Ionicons name={icon} size={17} color={colors.primaryText} />
                </View>
                <Text style={[styles.title, { color: colors.primaryText }]}>Daily Motivation</Text>
              </View>
              <Ionicons name="refresh-outline" size={16} color={colors.text.secondary} />
            </View>
            <Text style={[styles.tip, { color: colors.text.primary }]}>
              {tip}
            </Text>
          </View>

          <View style={styles.leafBackground} pointerEvents="none">
            <Ionicons name="leaf" size={88} color={colors.primaryText} />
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
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
  },
  tip: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 23,
  },
  leafBackground: {
    position: 'absolute',
    bottom: -14,
    right: -12,
    opacity: 0.08,
    zIndex: 1,
  },
});
