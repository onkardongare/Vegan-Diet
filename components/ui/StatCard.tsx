// components/ui/StatCard.tsx
// Ultra-compact stat card for optimized horizontal scrolling

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface StatCardProps {
  icon: IoniconsName;
  iconColor?: string;
  value: string;
  label: string;
  bgColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  onPress?: () => void;
}

export function StatCard({ icon, iconColor, value, label, bgColor, trend, trendValue, onPress }: StatCardProps) {
  const { colors, effectiveMode } = useThemeColors();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const accent = iconColor ?? colors.primaryText;
  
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
    borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.22)' : 'rgba(34, 197, 94, 0.28)',
    shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.16,
  } as const;

  const trendTextColor =
    trend === 'up'
      ? colors.primaryText
      : trend === 'down'
        ? effectiveMode === 'dark' ? '#F87171' : '#DC2626'
        : colors.text.secondary;

  const trendBgColor =
    trend === 'up'
      ? effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.12)'
      : trend === 'down'
        ? 'rgba(239, 68, 68, 0.14)'
        : effectiveMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)';
  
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
            <View style={[styles.iconBadge, { backgroundColor: `${accent}1F` }]}>
              <Ionicons name={icon} size={18} color={accent} />
            </View>
            <Text style={[styles.value, { color: colors.text.primary }]}>{value}</Text>
            <Text style={[styles.label, { color: colors.text.secondary }]} numberOfLines={1}>
              {label}
            </Text>
            {trend && trendValue && (
              <View style={[styles.trendContainer, { backgroundColor: trendBgColor }]}>
                <Ionicons
                  name={trend === 'up' ? 'arrow-up' : trend === 'down' ? 'arrow-down' : 'remove'}
                  size={10}
                  color={trendTextColor}
                />
                <Text style={[styles.trendValue, { color: trendTextColor }]}>{trendValue}</Text>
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
    width: 128,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    marginRight: 8,
    backgroundColor: '#ffffff',
  },
  gradient: {
    minHeight: 136,
    paddingVertical: 12,
    paddingHorizontal: 10,
    position: 'relative',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  value: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
    textAlign: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 6,
  },
  trendValue: {
    fontSize: 10,
    fontWeight: '700',
  },
});
