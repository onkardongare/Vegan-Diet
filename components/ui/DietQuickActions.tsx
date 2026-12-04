import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface QuickAction {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  color: string;
}

interface DietQuickActionsProps {
  actions: QuickAction[];
  activeActionId?: string;
  onActionPress: (actionId: string) => void;
}

export function DietQuickActions({ actions, activeActionId, onActionPress }: DietQuickActionsProps) {
  const { colors, effectiveMode } = useThemeColors();
  const { width } = useWindowDimensions();
  const cardWidth = (width - 24 - 10) / 2;

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        {actions.map((action) => {
          const isActive = activeActionId === action.id;
          return (
            <TouchableOpacity
              key={action.id}
              activeOpacity={0.85}
              style={[
                styles.quickActionCard,
                {
                  width: cardWidth,
                  backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
                  borderColor: isActive
                    ? action.color
                    : effectiveMode === 'dark'
                      ? 'rgba(255,255,255,0.1)'
                      : '#E5E7EB',
                  borderWidth: isActive ? 1.5 : 1,
                },
              ]}
              onPress={() => onActionPress(action.id)}
            >
              <LinearGradient
                colors={[action.color + '20', action.color + '0D']}
                style={styles.quickActionGradient}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + '24' }]}>
                  <Ionicons name={action.icon as any} size={20} color={action.color} />
                </View>
                <Text style={[styles.quickActionTitle, { color: colors.text.primary }]}>
                  {action.title}
                </Text>
                <Text style={[styles.quickActionSubtitle, { color: colors.text.secondary }]}>
                  {action.subtitle}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
    lineHeight: 26,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  quickActionCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  quickActionGradient: {
    padding: 13,
    minHeight: 104,
    justifyContent: 'space-between',
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  quickActionSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
});
