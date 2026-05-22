import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useThemeColors';

interface UserProfileFormProps {
  onProfileUpdate?: (profile: UserProfile) => void;
  visible?: boolean;
  onClose?: () => void;
}

interface UserProfile {
  height: string;
  weight: string;
  age: string;
  gender: 'male' | 'female' | '';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active' | '';
  goal: 'lose-weight' | 'maintain' | 'gain-muscle' | '';
}

const ACTIVITY_OPTIONS = [
  { key: 'sedentary', label: 'Sedentary' },
  { key: 'light', label: 'Light' },
  { key: 'moderate', label: 'Moderate' },
  { key: 'active', label: 'Active' },
  { key: 'very-active', label: 'Very Active' },
] as const;

const GOAL_OPTIONS = [
  { key: 'lose-weight', label: 'Lose Weight' },
  { key: 'maintain', label: 'Maintain' },
  { key: 'gain-muscle', label: 'Gain Muscle' },
] as const;

export function UserProfileForm({ onProfileUpdate, visible = false, onClose }: UserProfileFormProps) {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<UserProfile>({
    height: '',
    weight: '',
    age: '',
    gender: '',
    activityLevel: '',
    goal: '',
  });

  const cardBackground = effectiveMode === 'dark' ? colors.card : '#FFFFFF';
  const subtleBackground = effectiveMode === 'dark' ? colors.background : '#F8FAFC';
  const borderColor = effectiveMode === 'dark' ? 'rgba(255,255,255,0.08)' : '#E5E7EB';

  const nutritionNeeds = useMemo(() => {
    if (!profile.height || !profile.weight || !profile.age || !profile.gender || !profile.activityLevel || !profile.goal) {
      return null;
    }

    const weight = parseFloat(profile.weight);
    const height = parseFloat(profile.height);
    const age = parseFloat(profile.age);

    if (!weight || !height || !age) {
      return null;
    }

    const bmr =
      profile.gender === 'male'
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      'very-active': 1.9,
    };

    const tdee = bmr * activityMultipliers[profile.activityLevel];

    const targetCalories =
      profile.goal === 'lose-weight' ? tdee - 500 : profile.goal === 'gain-muscle' ? tdee + 300 : tdee;

    const protein = Math.round(weight * 2.2);
    const fats = Math.round((targetCalories * 0.25) / 9);
    const carbs = Math.round((targetCalories - protein * 4 - fats * 9) / 4);

    return {
      calories: Math.round(targetCalories),
      protein,
      carbs,
      fats,
    };
  }, [profile]);

  const completionCount = [
    profile.height,
    profile.weight,
    profile.age,
    profile.gender,
    profile.activityLevel,
    profile.goal,
  ].filter(Boolean).length;

  const canSave = Boolean(nutritionNeeds);

  const handleSave = () => {
    if (!nutritionNeeds) {
      return;
    }

    onProfileUpdate?.(profile);
    onClose?.();
  };

  const renderChoiceGroup = <T extends string>(
    title: string,
    description: string,
    value: T | '',
    options: readonly { key: T; label: string }[],
    onSelect: (next: T) => void
  ) => (
    <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{title}</Text>
      <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>{description}</Text>
      <View style={styles.choiceGroup}>
        {options.map((option) => {
          const active = value === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.choiceChip,
                {
                  backgroundColor: active ? subtleBackground : 'transparent',
                  borderColor: active ? colors.text.primary : borderColor,
                },
              ]}
              onPress={() => onSelect(option.key)}
              activeOpacity={0.85}
            >
              <Text style={[styles.choiceText, { color: colors.text.primary }]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <View style={[styles.modalHeader, { paddingTop: insets.top, borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onClose} style={[styles.iconButton, { backgroundColor: subtleBackground, borderColor }]}>
            <Ionicons name="close" size={20} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerCopy}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Set Up Profile</Text>
            <Text style={[styles.modalSubtitle, { color: colors.text.secondary }]}>
              Add your basics to estimate daily calories and macro targets.
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.modalContent}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 20) + 120 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.previewCard, { backgroundColor: cardBackground, borderColor }]}>
            <View style={styles.previewTopRow}>
              <View>
                <Text style={[styles.previewEyebrow, { color: colors.text.secondary }]}>Profile completion</Text>
                <Text style={[styles.previewHeadline, { color: colors.text.primary }]}>{completionCount}/6 complete</Text>
              </View>
              <View style={[styles.completionBadge, { backgroundColor: subtleBackground, borderColor }]}>
                <Ionicons name="sparkles-outline" size={16} color={colors.text.primary} />
              </View>
            </View>

            {nutritionNeeds ? (
              <View style={styles.macroPreviewRow}>
                <View style={styles.macroPreviewItem}>
                  <Text style={[styles.macroPreviewValue, { color: colors.text.primary }]}>{nutritionNeeds.calories}</Text>
                  <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>Calories</Text>
                </View>
                <View style={styles.macroPreviewItem}>
                  <Text style={[styles.macroPreviewValue, { color: colors.text.primary }]}>{nutritionNeeds.protein}g</Text>
                  <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>Protein</Text>
                </View>
                <View style={styles.macroPreviewItem}>
                  <Text style={[styles.macroPreviewValue, { color: colors.text.primary }]}>{nutritionNeeds.carbs}g</Text>
                  <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>Carbs</Text>
                </View>
                <View style={styles.macroPreviewItem}>
                  <Text style={[styles.macroPreviewValue, { color: colors.text.primary }]}>{nutritionNeeds.fats}g</Text>
                  <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>Fats</Text>
                </View>
              </View>
            ) : (
              <Text style={[styles.previewHelper, { color: colors.text.secondary }]}>
                Complete all fields below to generate your nutrition targets.
              </Text>
            )}
          </View>

          <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Body details</Text>
            <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
              Use your current measurements for more accurate macro targets.
            </Text>

            <View style={styles.metricsGrid}>
              {[
                { key: 'height', label: 'Height', suffix: 'cm', placeholder: '170' },
                { key: 'weight', label: 'Weight', suffix: 'kg', placeholder: '70' },
                { key: 'age', label: 'Age', suffix: 'yrs', placeholder: '25' },
              ].map((field) => (
                <View key={field.key} style={styles.metricField}>
                  <Text style={[styles.inputLabel, { color: colors.text.primary }]}>{field.label}</Text>
                  <View style={styles.inputShell}>
                    <TextInput
                      style={[
                        styles.input,
                        { backgroundColor: subtleBackground, borderColor, color: colors.text.primary },
                      ]}
                      value={profile[field.key as keyof Pick<UserProfile, 'height' | 'weight' | 'age'>]}
                      onChangeText={(text) => setProfile((prev) => ({ ...prev, [field.key]: text }))}
                      placeholder={field.placeholder}
                      placeholderTextColor={colors.text.secondary}
                      keyboardType="decimal-pad"
                    />
                    <Text style={[styles.inputSuffix, { color: colors.text.secondary }]}>{field.suffix}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {renderChoiceGroup(
            'Gender',
            'Used in the baseline calorie calculation.',
            profile.gender,
            [
              { key: 'male', label: 'Male' },
              { key: 'female', label: 'Female' },
            ],
            (gender) => setProfile((prev) => ({ ...prev, gender }))
          )}

          {renderChoiceGroup(
            'Activity level',
            'Pick the option that best matches your usual day.',
            profile.activityLevel,
            ACTIVITY_OPTIONS,
            (activityLevel) => setProfile((prev) => ({ ...prev, activityLevel }))
          )}

          {renderChoiceGroup(
            'Goal',
            'This adjusts your calorie target up or down.',
            profile.goal,
            GOAL_OPTIONS,
            (goal) => setProfile((prev) => ({ ...prev, goal }))
          )}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: borderColor, backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: subtleBackground, borderColor }]}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.text.primary, opacity: canSave ? 1 : 0.45 }]}
            onPress={handleSave}
            disabled={!canSave}
            activeOpacity={0.88}
          >
            <Text style={[styles.primaryButtonText, { color: colors.background }]}>Save Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomWidth: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    paddingTop: 2,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
  },
  modalContent: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 16,
  },
  previewCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previewEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  previewHeadline: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '800',
  },
  completionBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewHelper: {
    marginTop: 14,
    fontSize: 14,
    lineHeight: 20,
  },
  macroPreviewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  macroPreviewItem: {
    minWidth: 72,
  },
  macroPreviewValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  macroPreviewLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionDescription: {
    marginTop: 4,
    marginBottom: 14,
    fontSize: 13,
    lineHeight: 18,
  },
  metricsGrid: {
    gap: 12,
  },
  metricField: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  inputShell: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingRight: 54,
    fontSize: 16,
    fontWeight: '700',
  },
  inputSuffix: {
    position: 'absolute',
    right: 14,
    fontSize: 13,
    fontWeight: '700',
  },
  choiceGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1.2,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
  },
});
