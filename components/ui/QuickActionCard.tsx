import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface QuickActionCardProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor?: string;
  title: string;
  subtitle: string;
  width: number;
  effectiveMode: 'light' | 'dark';
  onPress: () => void;
}

export function QuickActionCard({
  icon,
  iconColor,
  title,
  subtitle,
  width,
  effectiveMode,
  onPress,
}: QuickActionCardProps) {
  const { colors } = useThemeColors();
  const accent = iconColor ?? colors.primaryText;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          width,
          backgroundColor: effectiveMode === 'dark' ? colors.card : '#ffffff',
          borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.22)' : 'rgba(34, 197, 94, 0.28)',
          shadowOpacity: effectiveMode === 'dark' ? 0.28 : 0.14,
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
        <View style={[styles.iconBadge, { backgroundColor: `${accent}1F` }]}>
          <Ionicons name={icon} size={20} color={accent} />
        </View>
        <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]} numberOfLines={3}>
          {subtitle}
        </Text>
        <View style={styles.footer}>
          <Text style={[styles.link, { color: colors.primaryText }]}>Open</Text>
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
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 6,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: 132,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  link: {
    fontSize: 12,
    fontWeight: '700',
  },
});
