// components/ui/CategoryChip.tsx
// Enhanced category chip with animations and better visual feedback

import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface CategoryChipProps {
  label: string;
  icon?: string;
  isSelected?: boolean;
  onPress?: () => void;
  count?: number;
}

export function CategoryChip({ label, icon, isSelected = false, onPress, count }: CategoryChipProps) {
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
  
  const backgroundColor = isSelected ? colors.primary : effectiveMode === 'dark' ? '#161B16' : '#ffffff';
  const textColor = isSelected ? '#ffffff' : effectiveMode === 'dark' ? colors.text.primary : colors.text.primary;
  const borderColor = isSelected ? colors.primary : effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.22)' : '#e5e7eb';
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          transform: [{ scale: scaleAnim }],
          backgroundColor,
          borderColor,
        }
      ]}
    >
      <TouchableOpacity 
        style={styles.touchable}
        onPress={onPress}
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <LinearGradient
          colors={isSelected ? ['rgba(255,255,255,0.1)', 'transparent'] : ['transparent', 'transparent']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.content}>
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <Text style={[styles.label, { color: textColor }]}>
            {label}
          </Text>
          {count !== undefined && (
            <View style={styles.countContainer}>
              <Text style={[styles.count, { color: textColor }]}>
                {count}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 5,
    marginHorizontal: 4,
  },
  touchable: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  countContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  count: {
    fontSize: 11,
    fontWeight: '700',
  },
});
