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
  nutritionBars: NutritionBar[];
  onNutritionUpdate?: (type: string, amount: number) => void;
}

export function NutritionCard({ calories, nutritionBars, onNutritionUpdate }: NutritionCardProps) {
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

  return (
    <View style={styles.section}>
      <View style={[styles.nutritionCard, { backgroundColor: effectiveMode === 'dark' ? colors.card : '#FFFFFF' }]}>
        <View style={styles.nutritionHeader}>
          <Text style={[styles.nutritionTitle, { color: colors.text.primary }]}>
            Today's Progress
          </Text>
          <Text style={[styles.nutritionSubtitle, { color: colors.text.secondary }]}>
            {calories}
          </Text>
        </View>
        <View style={styles.nutritionBars}>
          {nutritionBars.map((bar, index) => (
            <View key={index} style={styles.nutritionBar}>
              <Text style={[styles.nutritionLabel, { color: colors.text.secondary }]}>{bar.label}</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${(bar.current / bar.target) * 100}%`, 
                      backgroundColor: bar.color 
                    }
                  ]} 
                />
              </View>
              <Text style={[styles.nutritionValue, { color: colors.text.primary }]}>
                {bar.current}g / {bar.target}g
              </Text>
            </View>
          ))}
        </View>
        
        {/* Add Nutrition Section */}
        <View style={styles.addNutritionSection}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity 
              onPress={() => setShowAddNutritionModal(true)}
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
                  }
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
                    }
                  ]} 
                />
                <Ionicons name="add-circle-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.addNutritionText, { color: colors.text.secondary }]}>
                  Add Nutrition
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
      
      <AddNutritionModal
        visible={showAddNutritionModal}
        onClose={() => setShowAddNutritionModal(false)}
        onAddNutrition={onNutritionUpdate || (() => {})}
      />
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
  nutritionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  nutritionSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  nutritionBars: {
    gap: 12,
  },
  nutritionBar: {
    gap: 8,
  },
  nutritionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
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


