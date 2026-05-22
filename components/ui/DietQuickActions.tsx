import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  onActionPress: (actionId: string) => void;
}

export function DietQuickActions({ actions, onActionPress }: DietQuickActionsProps) {
  const { colors, effectiveMode } = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={[
              styles.quickActionCard,
              {
                backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
                borderColor: effectiveMode === 'dark' ? '#2A2E2A' : '#E5E7EB',
              },
            ]}
            onPress={() => onActionPress(action.id)}
          >
            <LinearGradient
              colors={[action.color + '20', action.color + '10']}
              style={styles.quickActionGradient}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                <Ionicons name={action.icon as any} size={24} color={action.color} />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text.primary }]}>
                {action.title}
              </Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.text.secondary }]}>
                {action.subtitle}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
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
    gap: 8,
  },
  quickActionCard: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
  },
  quickActionGradient: {
    padding: 12,
    minHeight: 90,
    justifyContent: 'space-between',
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    fontSize: 11,
    lineHeight: 14,
  },
});
