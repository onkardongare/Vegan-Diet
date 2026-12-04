import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';
import { QuickActionCard } from './QuickActionCard';

interface QuickAction {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor?: string;
  title: string;
  subtitle: string;
  route: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
  effectiveMode: 'light' | 'dark';
  onActionPress: (route: string) => void;
}

export function QuickActions({ actions, effectiveMode, onActionPress }: QuickActionsProps) {
  const { colors } = useThemeColors();
  const { width: screenWidth } = useWindowDimensions();
  
  const QUICK_ACTION_GAP = 10;
  const SECTION_HORIZONTAL_PADDING = 12;
  const QUICK_ACTION_CARD_WIDTH = (screenWidth - SECTION_HORIZONTAL_PADDING * 2 - QUICK_ACTION_GAP) / 2;

  return (
    <View style={styles.ultraCompactSection}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Quick Actions</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <QuickActionCard
            key={action.title}
            icon={action.icon}
            iconColor={action.iconColor}
            title={action.title}
            subtitle={action.subtitle}
            width={QUICK_ACTION_CARD_WIDTH}
            effectiveMode={effectiveMode}
            onPress={() => onActionPress(action.route)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ultraCompactSection: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
});
