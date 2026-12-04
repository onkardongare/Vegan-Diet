import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useThemeColors';

const PROFILE_EXTRAS_STORAGE_KEY = 'goal-targets-profile-extras-v1';

export interface GoalTargetsPayload {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  weightKg?: number;
  heightCm?: number;
  goal?: 'lose-weight' | 'maintain' | 'gain-muscle';
}

interface UserProfileFormProps {
  onProfileUpdate?: (profile: UserProfile) => void;
  onSaveTargets?: (payload: GoalTargetsPayload) => void;
  initialTargets?: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  initialWeightKg?: number;
  initialHeightCm?: number;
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

type TargetMode = 'calculate' | 'custom';

const ACTIVITY_OPTIONS = [
  { key: 'sedentary', label: 'Sedentary', hint: 'Desk job, little exercise' },
  { key: 'light', label: 'Light', hint: '1–3 days / week' },
  { key: 'moderate', label: 'Moderate', hint: '3–5 days / week' },
  { key: 'active', label: 'Active', hint: '6–7 days / week' },
  { key: 'very-active', label: 'Very Active', hint: 'Athlete / physical job' },
] as const;

const GOAL_OPTIONS = [
  { key: 'lose-weight', label: 'Fat Loss', hint: '-450 kcal deficit' },
  { key: 'maintain', label: 'Maintain', hint: 'Balanced energy' },
  { key: 'gain-muscle', label: 'Lean Gain', hint: '+300 kcal surplus' },
] as const;

const PRESET_TARGETS = [
  { label: '1600 kcal', sub: 'Light / Cut', calories: 1600, protein: 75, carbs: 195, fats: 55 },
  { label: '2000 kcal', sub: 'Balanced', calories: 2000, protein: 85, carbs: 255, fats: 65 },
  { label: '2400 kcal', sub: 'Active', calories: 2400, protein: 105, carbs: 310, fats: 75 },
  { label: '2800 kcal', sub: 'High Energy', calories: 2800, protein: 125, carbs: 365, fats: 85 },
] as const;

function parsePositiveInt(value: string, fallback = 0): number {
  const n = Math.round(parseFloat(value));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function UserProfileForm({
  onProfileUpdate,
  onSaveTargets,
  initialTargets,
  initialWeightKg,
  initialHeightCm,
  visible = false,
  onClose,
}: UserProfileFormProps) {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const isDark = effectiveMode === 'dark';

  const [mode, setMode] = useState<TargetMode>('calculate');
  const [profile, setProfile] = useState<UserProfile>({
    height: initialHeightCm ? String(initialHeightCm) : '',
    weight: initialWeightKg ? String(initialWeightKg) : '',
    age: '',
    gender: '',
    activityLevel: '',
    goal: '',
  });
  const [customTargets, setCustomTargets] = useState({
    calories: String(initialTargets?.calories ?? 2000),
    protein: String(initialTargets?.protein ?? 80),
    carbs: String(initialTargets?.carbs ?? 250),
    fats: String(initialTargets?.fats ?? 65),
  });

  useEffect(() => {
    if (!visible) return;

    setCustomTargets({
      calories: String(initialTargets?.calories ?? 2000),
      protein: String(initialTargets?.protein ?? 80),
      carbs: String(initialTargets?.carbs ?? 250),
      fats: String(initialTargets?.fats ?? 65),
    });

    AsyncStorage.getItem(PROFILE_EXTRAS_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<UserProfile>;
        setProfile((prev) => ({
          height: parsed.height || (initialHeightCm ? String(initialHeightCm) : prev.height),
          weight: parsed.weight || (initialWeightKg ? String(initialWeightKg) : prev.weight),
          age: parsed.age || prev.age,
          gender: parsed.gender || prev.gender,
          activityLevel: parsed.activityLevel || prev.activityLevel,
          goal: parsed.goal || prev.goal,
        }));
      })
      .catch(() => undefined);
  }, [visible, initialHeightCm, initialTargets, initialWeightKg]);

  const cardBackground = isDark ? colors.card : '#FFFFFF';
  const subtleBackground = isDark ? colors.background : '#F8FAFC';
  const borderColor = isDark ? 'rgba(74, 222, 128, 0.18)' : '#E5E7EB';

  const calculatedTargets = useMemo(() => {
    if (!profile.height || !profile.weight || !profile.age || !profile.gender || !profile.activityLevel || !profile.goal) {
      return null;
    }

    const weight = parseFloat(profile.weight);
    const height = parseFloat(profile.height);
    const age = parseFloat(profile.age);

    if (!weight || !height || !age || weight <= 0 || height <= 0 || age <= 0) {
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
    const targetCalories = Math.max(
      1200,
      Math.round(
        profile.goal === 'lose-weight' ? tdee - 450 : profile.goal === 'gain-muscle' ? tdee + 300 : tdee
      )
    );

    const proteinPerKg =
      profile.goal === 'gain-muscle' ? 1.8 : profile.goal === 'lose-weight' ? 1.6 : 1.4;
    const protein = Math.round(weight * proteinPerKg);
    const fats = Math.round((targetCalories * 0.25) / 9);
    const carbs = Math.max(50, Math.round((targetCalories - protein * 4 - fats * 9) / 4));

    return {
      calories: targetCalories,
      protein,
      carbs,
      fats,
    };
  }, [profile]);

  const parsedCustomTargets = useMemo(
    () => ({
      calories: parsePositiveInt(customTargets.calories),
      protein: parsePositiveInt(customTargets.protein),
      carbs: parsePositiveInt(customTargets.carbs),
      fats: parsePositiveInt(customTargets.fats),
    }),
    [customTargets]
  );

  const activePreview = mode === 'calculate' ? calculatedTargets : parsedCustomTargets;

  const macroPercentages = useMemo(() => {
    if (!activePreview) return null;
    const totalMacroCal =
      activePreview.protein * 4 + activePreview.carbs * 4 + activePreview.fats * 9;
    if (totalMacroCal <= 0) return null;
    return {
      protein: Math.round(((activePreview.protein * 4) / totalMacroCal) * 100),
      carbs: Math.round(((activePreview.carbs * 4) / totalMacroCal) * 100),
      fats: Math.round(((activePreview.fats * 9) / totalMacroCal) * 100),
    };
  }, [activePreview]);

  const completionCount = [
    profile.height,
    profile.weight,
    profile.age,
    profile.gender,
    profile.activityLevel,
    profile.goal,
  ].filter(Boolean).length;

  const canSave =
    mode === 'calculate'
      ? Boolean(calculatedTargets)
      : parsedCustomTargets.calories >= 500 &&
        parsedCustomTargets.protein > 0 &&
        parsedCustomTargets.carbs > 0 &&
        parsedCustomTargets.fats > 0;

  const handleSave = async () => {
    if (!canSave || !activePreview) return;

    try {
      await AsyncStorage.setItem(PROFILE_EXTRAS_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage error
    }

    if (onSaveTargets) {
      onSaveTargets({
        ...activePreview,
        weightKg: parseFloat(profile.weight) || undefined,
        heightCm: parseFloat(profile.height) || undefined,
        goal: profile.goal || undefined,
      });
    } else if (mode === 'calculate') {
      onProfileUpdate?.(profile);
    }

    onClose?.();
  };

  const applyPreset = (preset: (typeof PRESET_TARGETS)[number]) => {
    setCustomTargets({
      calories: String(preset.calories),
      protein: String(preset.protein),
      carbs: String(preset.carbs),
      fats: String(preset.fats),
    });
  };

  const adjustCustomField = (key: keyof typeof customTargets, delta: number, min: number) => {
    const next = Math.max(min, parsePositiveInt(customTargets[key], min) + delta);
    setCustomTargets((prev) => ({ ...prev, [key]: String(next) }));
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <View style={[styles.modalHeader, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onClose} style={[styles.iconButton, { backgroundColor: subtleBackground, borderColor }]}>
            <Ionicons name="close" size={20} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerCopy}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Goal Targets</Text>
            <Text style={[styles.modalSubtitle, { color: colors.text.secondary }]}>
              Calculate from your body metrics or set exact daily targets.
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.modalContent}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: Math.max(insets.bottom, 20) + 110 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mode Switcher */}
          <View style={[styles.modeBar, { backgroundColor: cardBackground, borderColor }]}>
            {[
              { key: 'calculate' as const, label: 'Auto-Calculate', icon: 'calculator-outline' as const },
              { key: 'custom' as const, label: 'Custom Targets', icon: 'sliders-outline' as const },
            ].map((tab) => {
              const active = mode === tab.key;
              const iconName = tab.key === 'calculate' ? 'calculator-outline' : 'options-outline';
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.modeTab,
                    {
                      backgroundColor: active
                        ? isDark
                          ? 'rgba(22, 163, 74, 0.22)'
                          : 'rgba(22, 163, 74, 0.12)'
                        : 'transparent',
                      borderColor: active ? '#16A34A' : 'transparent',
                    },
                  ]}
                  onPress={() => setMode(tab.key)}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={iconName}
                    size={17}
                    color={active ? colors.primaryText : colors.text.secondary}
                  />
                  <Text style={[styles.modeTabText, { color: active ? colors.primaryText : colors.text.secondary }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Live Target Preview */}
          <View style={[styles.previewCard, { backgroundColor: cardBackground, borderColor }]}>
            <View style={styles.previewTopRow}>
              <View>
                <Text style={[styles.previewEyebrow, { color: colors.primaryText }]}>
                  {mode === 'calculate' ? `Profile · ${completionCount}/6 filled` : 'Custom Daily Target'}
                </Text>
                <Text style={[styles.previewHeadline, { color: colors.text.primary }]}>
                  {activePreview ? `${activePreview.calories} kcal / day` : 'Complete fields below'}
                </Text>
              </View>
              <View
                style={[
                  styles.completionBadge,
                  {
                    backgroundColor: isDark ? 'rgba(74, 222, 128, 0.16)' : '#DCFCE7',
                    borderColor: isDark ? 'rgba(74, 222, 128, 0.3)' : '#86EFAC',
                  },
                ]}
              >
                <Ionicons name="pie-chart-outline" size={18} color={colors.primaryText} />
              </View>
            </View>

            {activePreview && activePreview.calories > 0 ? (
              <>
                <View style={styles.macroPreviewRow}>
                  <View style={[styles.macroCard, { backgroundColor: subtleBackground }]}>
                    <Text style={[styles.macroPreviewValue, { color: '#22C55E' }]}>{activePreview.protein}g</Text>
                    <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>
                      Protein{macroPercentages ? ` · ${macroPercentages.protein}%` : ''}
                    </Text>
                  </View>
                  <View style={[styles.macroCard, { backgroundColor: subtleBackground }]}>
                    <Text style={[styles.macroPreviewValue, { color: '#3B82F6' }]}>{activePreview.carbs}g</Text>
                    <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>
                      Carbs{macroPercentages ? ` · ${macroPercentages.carbs}%` : ''}
                    </Text>
                  </View>
                  <View style={[styles.macroCard, { backgroundColor: subtleBackground }]}>
                    <Text style={[styles.macroPreviewValue, { color: '#F59E0B' }]}>{activePreview.fats}g</Text>
                    <Text style={[styles.macroPreviewLabel, { color: colors.text.secondary }]}>
                      Fats{macroPercentages ? ` · ${macroPercentages.fats}%` : ''}
                    </Text>
                  </View>
                </View>

                {mode === 'calculate' && calculatedTargets ? (
                  <TouchableOpacity
                    style={[styles.fineTuneBtn, { borderColor }]}
                    onPress={() => {
                      setCustomTargets({
                        calories: String(calculatedTargets.calories),
                        protein: String(calculatedTargets.protein),
                        carbs: String(calculatedTargets.carbs),
                        fats: String(calculatedTargets.fats),
                      });
                      setMode('custom');
                    }}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="create-outline" size={15} color={colors.primaryText} />
                    <Text style={[styles.fineTuneText, { color: colors.primaryText }]}>
                      Fine-tune these numbers manually
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </>
            ) : (
              <Text style={[styles.previewHelper, { color: colors.text.secondary }]}>
                Fill in your body details and activity level below to calculate your personalized vegan targets.
              </Text>
            )}
          </View>

          {mode === 'calculate' ? (
            <>
              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Body details</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Saved automatically on your device so you never have to re-enter them.
                </Text>

                <View style={styles.metricsRow}>
                  {[
                    { key: 'height', label: 'Height', suffix: 'cm', placeholder: '170' },
                    { key: 'weight', label: 'Weight', suffix: 'kg', placeholder: '68' },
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
                          placeholderTextColor={colors.text.muted}
                          keyboardType="decimal-pad"
                        />
                        <Text style={[styles.inputSuffix, { color: colors.text.secondary }]}>{field.suffix}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Gender</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Used in the Mifflin-St Jeor baseline calorie equation.
                </Text>
                <View style={styles.choiceGroup}>
                  {[
                    { key: 'male' as const, label: 'Male' },
                    { key: 'female' as const, label: 'Female' },
                  ].map((option) => {
                    const active = profile.gender === option.key;
                    return (
                      <TouchableOpacity
                        key={option.key}
                        style={[
                          styles.choiceChip,
                          {
                            backgroundColor: active
                              ? isDark
                                ? 'rgba(22, 163, 74, 0.22)'
                                : 'rgba(22, 163, 74, 0.12)'
                              : 'transparent',
                            borderColor: active ? '#16A34A' : borderColor,
                          },
                        ]}
                        onPress={() => setProfile((prev) => ({ ...prev, gender: option.key }))}
                        activeOpacity={0.85}
                      >
                        <Text
                          style={[
                            styles.choiceText,
                            { color: active ? colors.primaryText : colors.text.primary },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Activity level</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Pick the option that best matches your typical week.
                </Text>
                <View style={styles.detailedGroup}>
                  {ACTIVITY_OPTIONS.map((option) => {
                    const active = profile.activityLevel === option.key;
                    return (
                      <TouchableOpacity
                        key={option.key}
                        style={[
                          styles.detailedChip,
                          {
                            backgroundColor: active
                              ? isDark
                                ? 'rgba(22, 163, 74, 0.22)'
                                : 'rgba(22, 163, 74, 0.12)'
                              : 'transparent',
                            borderColor: active ? '#16A34A' : borderColor,
                          },
                        ]}
                        onPress={() => setProfile((prev) => ({ ...prev, activityLevel: option.key }))}
                        activeOpacity={0.85}
                      >
                        <Text style={[styles.choiceText, { color: active ? colors.primaryText : colors.text.primary }]}>
                          {option.label}
                        </Text>
                        <Text style={[styles.choiceHint, { color: colors.text.secondary }]}>{option.hint}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Primary goal</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Adjusts your daily calorie target and protein ratio.
                </Text>
                <View style={styles.detailedGroup}>
                  {GOAL_OPTIONS.map((option) => {
                    const active = profile.goal === option.key;
                    return (
                      <TouchableOpacity
                        key={option.key}
                        style={[
                          styles.detailedChip,
                          {
                            backgroundColor: active
                              ? isDark
                                ? 'rgba(22, 163, 74, 0.22)'
                                : 'rgba(22, 163, 74, 0.12)'
                              : 'transparent',
                            borderColor: active ? '#16A34A' : borderColor,
                          },
                        ]}
                        onPress={() => setProfile((prev) => ({ ...prev, goal: option.key }))}
                        activeOpacity={0.85}
                      >
                        <Text style={[styles.choiceText, { color: active ? colors.primaryText : colors.text.primary }]}>
                          {option.label}
                        </Text>
                        <Text style={[styles.choiceHint, { color: colors.text.secondary }]}>{option.hint}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Quick presets</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Tap a balanced vegan preset or customize each target below.
                </Text>
                <View style={styles.presetGrid}>
                  {PRESET_TARGETS.map((preset) => {
                    const active = parsedCustomTargets.calories === preset.calories;
                    return (
                      <TouchableOpacity
                        key={preset.label}
                        style={[
                          styles.presetCard,
                          {
                            backgroundColor: active
                              ? isDark
                                ? 'rgba(22, 163, 74, 0.22)'
                                : 'rgba(22, 163, 74, 0.12)'
                              : subtleBackground,
                            borderColor: active ? '#16A34A' : borderColor,
                          },
                        ]}
                        onPress={() => applyPreset(preset)}
                        activeOpacity={0.85}
                      >
                        <Text style={[styles.presetLabel, { color: active ? colors.primaryText : colors.text.primary }]}>
                          {preset.label}
                        </Text>
                        <Text style={[styles.presetSub, { color: colors.text.secondary }]}>{preset.sub}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.sectionCard, { backgroundColor: cardBackground, borderColor }]}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Daily macro targets</Text>
                <Text style={[styles.sectionDescription, { color: colors.text.secondary }]}>
                  Fine-tune calories, protein, carbs, and fats.
                </Text>

                {[
                  { key: 'calories' as const, label: 'Calories', unit: 'kcal', step: 50, min: 800, color: colors.primaryText },
                  { key: 'protein' as const, label: 'Protein', unit: 'g', step: 5, min: 20, color: '#22C55E' },
                  { key: 'carbs' as const, label: 'Carbs', unit: 'g', step: 10, min: 30, color: '#3B82F6' },
                  { key: 'fats' as const, label: 'Fats', unit: 'g', step: 5, min: 15, color: '#F59E0B' },
                ].map((field) => (
                  <View key={field.key} style={[styles.customTargetRow, { borderColor }]}>
                    <View style={styles.customTargetCopy}>
                      <Text style={[styles.customTargetLabel, { color: field.color }]}>{field.label}</Text>
                      <Text style={[styles.customTargetUnit, { color: colors.text.secondary }]}>
                        per day ({field.unit})
                      </Text>
                    </View>
                    <View style={styles.customStepper}>
                      <TouchableOpacity
                        style={[styles.stepBtn, { backgroundColor: subtleBackground, borderColor }]}
                        onPress={() => adjustCustomField(field.key, -field.step, field.min)}
                      >
                        <Ionicons name="remove" size={16} color={colors.text.primary} />
                      </TouchableOpacity>
                      <TextInput
                        style={[
                          styles.customTargetInput,
                          { backgroundColor: subtleBackground, borderColor, color: colors.text.primary },
                        ]}
                        value={customTargets[field.key]}
                        onChangeText={(text) => setCustomTargets((prev) => ({ ...prev, [field.key]: text }))}
                        keyboardType="number-pad"
                      />
                      <TouchableOpacity
                        style={[styles.stepBtn, { backgroundColor: subtleBackground, borderColor }]}
                        onPress={() => adjustCustomField(field.key, field.step, field.min)}
                      >
                        <Ionicons name="add" size={16} color={colors.text.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              borderTopColor: borderColor,
              backgroundColor: colors.background,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: subtleBackground, borderColor }]}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: '#16A34A', opacity: canSave ? 1 : 0.45 }]}
            onPress={handleSave}
            disabled={!canSave}
            activeOpacity={0.88}
          >
            <Text style={styles.primaryButtonText}>Save Goal Targets</Text>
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
    paddingTop: 10,
    paddingBottom: 14,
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
    paddingTop: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalSubtitle: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
  },
  modalContent: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 14,
  },
  modeBar: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 6,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '700',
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
    letterSpacing: 0.5,
  },
  previewHeadline: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '800',
  },
  completionBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewHelper: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 19,
  },
  macroPreviewRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  macroCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  macroPreviewValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  macroPreviewLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  fineTuneBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  fineTuneText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionDescription: {
    marginTop: 3,
    marginBottom: 14,
    fontSize: 13,
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricField: {
    flex: 1,
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  inputShell: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingRight: 34,
    fontSize: 15,
    fontWeight: '700',
  },
  inputSuffix: {
    position: 'absolute',
    right: 10,
    fontSize: 11,
    fontWeight: '700',
  },
  choiceGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  detailedGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  detailedChip: {
    minWidth: '47%',
    flexGrow: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '700',
  },
  choiceHint: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '500',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetCard: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  presetLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  presetSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  customTargetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  customTargetCopy: {
    flex: 1,
  },
  customTargetLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  customTargetUnit: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  customStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBtn: {
    width: 36,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customTargetInput: {
    width: 72,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 15,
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
    flex: 1.4,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
