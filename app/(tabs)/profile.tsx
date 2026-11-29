import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { useThemeColors } from '../../hooks/useThemeColors';
import type { AppDispatch } from '../../store';
import { saveAppearance, type ThemeMode } from '../../store/slices/themeSlice';

const sections = [
  { title: 'Tools', items: [
    { label: 'Taste Match', icon: 'restaurant-outline', route: '/(screens)/TasteMatch' },
    { label: 'Photo history', icon: 'camera-outline', route: '/(screens)/ScanHistory' },
    { label: 'Exercises', icon: 'walk-outline', route: '/(screens)/Exercises' },
  ] },
  { title: 'Reading', items: [
    { label: '30-second stories', icon: 'albums-outline', route: '/(screens)/MotivationalStories' },
    { label: 'The Untold Story', icon: 'book-outline', route: '/(screens)/TheUntoldStory' },
    { label: 'Change Minds', icon: 'chatbubbles-outline', route: '/(screens)/ChangeMinds' },
    { label: 'Animal laws', icon: 'library-outline', route: '/(screens)/SaveAnimals' },
  ] },
] as const;

const appearanceOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export default function MoreScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { colors, mode } = useThemeColors();
  const [saving, setSaving] = useState(false);

  async function changeAppearance(value: ThemeMode) {
    setSaving(true);
    try {
      await dispatch(saveAppearance(value)).unwrap();
    } catch {
      Alert.alert('Couldn’t save appearance', 'Try choosing the setting again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text.primary }]}>More</Text>
        {sections.map(section => (
          <View key={section.title}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text.secondary }]}>{section.title}</Text>
            <View style={[styles.group, { borderColor: colors.border, backgroundColor: colors.card }]}>
              {section.items.map((item, index) => (
                <Pressable key={item.route} accessibilityRole="button" onPress={() => router.push(item.route)}
                  style={({ pressed }) => [styles.row, {
                    borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderColor: colors.border, opacity: pressed ? 0.65 : 1,
                  }]}>
                  <Ionicons name={item.icon} size={20} color={colors.action} />
                  <Text style={[styles.label, { color: colors.text.primary }]}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={17} color={colors.text.secondary} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <View>
          <Text accessibilityRole="header" style={[styles.heading, { color: colors.text.secondary }]}>Appearance</Text>
          <View style={[styles.options, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {appearanceOptions.map(({value, label}) => (
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: mode === value, disabled: saving }}
                disabled={saving} onPress={() => changeAppearance(value)}
                style={[styles.option, { backgroundColor: mode === value ? colors.action : colors.card }]}>
                <Text style={[styles.optionLabel, { color: mode === value ? colors.onAction : colors.text.primary }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: mealSpace.lg, paddingBottom: mealSpace.xxl, gap: mealSpace.xl },
  title: { fontSize: 32, fontFamily: mealFonts.bold },
  heading: { fontSize: 16, fontFamily: mealFonts.semibold, marginBottom: mealSpace.sm },
  group: { borderWidth: 1, borderRadius: mealRadius.card, overflow: 'hidden' },
  row: { minHeight: 50, paddingVertical: 10, paddingHorizontal: mealSpace.lg, flexDirection: 'row', alignItems: 'center', gap: mealSpace.md },
  label: { fontFamily: mealFonts.regular, fontSize: 16, flex: 1 },
  options: { flexDirection: 'row', padding: 3, borderWidth: 1, borderRadius: mealRadius.control },
  option: { flex: 1, minHeight: 44, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  optionLabel: { fontSize: 15, fontFamily: mealFonts.semibold },
});
