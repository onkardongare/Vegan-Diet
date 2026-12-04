import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';
import { AddNutritionModal } from './AddNutritionModal';

interface NutritionBar {
  label: string;
  value: string;
  current: number;
  target: number;
  color: string;
}

interface NutritionCardProps {
  calories: string;
  caloriesProgress?: number;
  nutritionBars: NutritionBar[];
  onNutritionUpdate?: (type: string, amount: number) => void;
  onOpenAddNutrition?: () => void;
  onOpenHistory?: () => void;
  onResetToday?: () => void;
}

export function NutritionCard({
  calories,
  caloriesProgress,
  nutritionBars,
  onNutritionUpdate,
  onOpenAddNutrition,
  onOpenHistory,
  onResetToday,
}: NutritionCardProps) {
  const { colors, effectiveMode } = useThemeColors();
  const [showAddNutritionModal, setShowAddNutritionModal] = useState(false);
  const glowAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glowAnim]);

  const handleAddNutritionPressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handleAddNutritionPressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const borderColor = effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : '#E5E7EB';
  const trackBg = effectiveMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E5E7EB';

  const handleOpenAdd = () => {
    if (onOpenAddNutrition) {
      onOpenAddNutrition();
    } else {
      setShowAddNutritionModal(true);
    }
  };

  return (
    <View style={styles.section}>
      <View
        style={[
          styles.nutritionCard,
          {
            backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
            borderColor,
          },
        ]}
      >
        <View style={styles.nutritionHeader}>
          <View style={styles.nutritionHeaderRow}>
            <Text style={[styles.nutritionTitle, { color: colors.text.primary }]}>
              Today&apos;s Progress
            </Text>
            {typeof caloriesProgress === 'number' ? (
              <View
                style={[
                  styles.progressBadge,
                  {
                    backgroundColor:
                      effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.12)',
                  },
                ]}
              >
                <Text style={[styles.progressBadgeText, { color: colors.primaryText }]}>
                  {Math.round(caloriesProgress)}% of goal
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.nutritionSubtitle, { color: colors.text.secondary }]}>
            {calories}
          </Text>
        </View>
        <View style={styles.nutritionBars}>
          {nutritionBars.map((bar, index) => {
            const pct = Math.min(100, Math.max(0, (bar.current / Math.max(1, bar.target)) * 100));
            return (
              <View key={index} style={styles.nutritionBar}>
                <View style={styles.barLabelRow}>
                  <Text style={[styles.nutritionLabel, { color: colors.text.secondary }]}>{bar.label}</Text>
                  <Text style={[styles.nutritionValue, { color: colors.text.primary }]}>
                    {bar.current}g / {bar.target}g
                  </Text>
                </View>
                <View style={[styles.progressBar, { backgroundColor: trackBg }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: bar.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
        
        {/* Add Nutrition Section */}
        <View style={[styles.addNutritionSection, { borderTopColor: borderColor }]}>
          <View style={styles.actionRow}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                onPress={handleOpenAdd}
                onPressIn={handleAddNutritionPressIn}
                onPressOut={handleAddNutritionPressOut}
                activeOpacity={0.8}
                style={styles.addNutritionContainer}
              >
                <View
                  style={[
                    styles.addNutritionButtonBase,
                    {
                      backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF',
                    },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.addNutritionGlowBorder,
                      {
                        opacity: glowOpacity,
                        shadowColor: '#3B82F6',
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: glowOpacity,
                        shadowRadius: 8,
                        elevation: 6,
                      },
                    ]}
                  />
                  <Ionicons name="add-circle-outline" size={20} color={colors.text.primary} />
                  <Text style={[styles.addNutritionText, { color: colors.text.primary }]}>
                    Add Nutrition
                  </Text>
                </View>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.secondaryActions}>
              {onOpenHistory ? (
                <TouchableOpacity
                  style={[styles.resetButton, { borderColor }]}
                  onPress={onOpenHistory}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={16} color={colors.primaryText} />
                  <Text style={[styles.resetText, { color: colors.primaryText }]}>History</Text>
                </TouchableOpacity>
              ) : null}
              {onResetToday ? (
                <TouchableOpacity
                  style={[styles.resetButton, { borderColor }]}
                  onPress={onResetToday}
                  activeOpacity={0.8}
                >
                  <Ionicons name="refresh-outline" size={16} color={colors.text.secondary} />
                  <Text style={[styles.resetText, { color: colors.text.secondary }]}>Reset</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      </View>
      
      {!onOpenAddNutrition ? (
        <AddNutritionModal
          visible={showAddNutritionModal}
          onClose={() => setShowAddNutritionModal(false)}
          onAddNutrition={onNutritionUpdate || (() => {})}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  nutritionCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
  },
  nutritionHeader: {
    marginBottom: 16,
  },
  nutritionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  nutritionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  progressBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  progressBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  nutritionSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  nutritionBars: {
    gap: 12,
  },
  nutritionBar: {
    gap: 6,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nutritionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  nutritionValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  addNutritionSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  secondaryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addNutritionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  addNutritionButtonBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    position: 'relative',
    overflow: 'hidden',
    gap: 8,
  },
  addNutritionGlowBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  addNutritionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  addNutritionText: {
    fontSize: 14,
    fontWeight: '600',
    position: 'relative',
    zIndex: 1,
  },
});


