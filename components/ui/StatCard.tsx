// components/ui/StatCard.tsx
// Ultra-compact stat card for optimized horizontal scrolling

import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface StatCardProps {
  icon: string;
  value: string;
  label: string;
  bgColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  onPress?: () => void;
}

export function StatCard({ icon, value, label, bgColor, trend, trendValue, onPress }: StatCardProps) {
  const { colors, effectiveMode } = useThemeColors();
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
  
  // Theme-aware gradient colors
  const gradientColors = effectiveMode === 'dark'
    ? ['rgba(28, 37, 29, 0.98)', 'rgba(14, 20, 15, 1)'] as const
    : ['rgba(255, 255, 255, 0.98)', 'rgba(240, 253, 244, 0.96)'] as const;

  const containerColors = {
    backgroundColor: bgColor ?? (effectiveMode === 'dark' ? colors.card : '#ffffff'),
    borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.24)',
    shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.16,
  } as const;
  
  return (
    <Animated.View 
      style={[
        styles.container,
        containerColors,
        { transform: [{ scale: scaleAnim }] }
      ]}
      onTouchStart={handlePressIn}
      onTouchEnd={handlePressOut}
    >
      <TouchableOpacity activeOpacity={onPress ? 0.88 : 1} onPress={onPress}>
        <LinearGradient
          colors={gradientColors}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.content}>
            <Text style={[styles.icon, { color: colors.primary }]}>{icon}</Text>
            <Text style={[styles.value, { color: colors.text.primary }]}>{value}</Text>
            <Text style={[styles.label, { color: colors.text.secondary }]}>{label}</Text>
            {trend && trendValue && (
              <View style={[
                styles.trendContainer,
                { backgroundColor: trend === 'up' ? colors.primary + '26' :
                               trend === 'down' ? '#ef444426' :
                               colors.text.secondary + '26' }
              ]}>
                <Text style={[
                  styles.trendValue,
                  { color: trend === 'up' ? colors.primary :
                          trend === 'down' ? '#ef4444' :
                          colors.text.secondary }
                ]}>
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 116,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    marginRight: 6,
    backgroundColor: '#ffffff',
  },
  gradient: {
    height: 120,
    paddingVertical: 12,
    paddingHorizontal: 9,
    position: 'relative',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  icon: {
    fontSize: 17,
    marginBottom: 3,
    textAlign: 'center',
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
    textAlign: 'center',
  },
  label: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
  },
  trendContainer: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  trendValue: {
    fontSize: 8,
    fontWeight: '600',
  },
});
