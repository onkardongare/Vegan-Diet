import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface QuickActionCardProps {
  icon: string;
  title: string;
  subtitle: string;
  width: number;
  effectiveMode: 'light' | 'dark';
  onPress: () => void;
}

export function QuickActionCard({
  icon,
  title,
  subtitle,
  width,
  effectiveMode,
  onPress,
}: QuickActionCardProps) {
  const { colors } = useThemeColors();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          width,
          backgroundColor: effectiveMode === 'dark' ? colors.card : '#ffffff',
          borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.24)',
          shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.16,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      activeOpacity={0.88}
      onPress={onPress}
    >
      <LinearGradient
        colors={
          effectiveMode === 'dark'
            ? ['rgba(28, 37, 29, 0.98)', 'rgba(14, 20, 15, 1)']
            : ['rgba(255, 255, 255, 0.98)', 'rgba(240, 253, 244, 0.96)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Text style={styles.icon}>{icon}</Text>
        <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]} numberOfLines={3}>
          {subtitle}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.link}>Start</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: 108,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  icon: {
    fontSize: 18,
    marginBottom: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 17,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  link: {
    fontSize: 10,
    fontWeight: '700',
    color: '#22C55E',
  },
});
