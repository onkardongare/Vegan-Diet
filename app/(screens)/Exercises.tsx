import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useThemeColors';

const exerciseGroups = [
  {
    title: 'Mobility',
    exercises: [
      {
        name: 'Shoulder rolls',
        cue: 'Sit or stand with your arms relaxed. Lift your shoulders gently, roll them back, then let them settle. Make the circles as small as you like.',
      },
      {
        name: 'Seated ankle circles',
        cue: 'Sit on a sturdy chair. Lift one foot slightly and trace a slow circle with your toes. Switch directions, then try the other foot.',
      },
    ],
  },
  {
    title: 'Cardio',
    exercises: [
      {
        name: 'March in place',
        cue: 'Lift one knee, lower your foot, then switch sides at an easy pace. For a seated march, sit tall and lift one foot at a time.',
      },
      {
        name: 'Side steps',
        cue: 'Step to the right and bring your left foot alongside it. Step back to the left. Use a counter for support or try sideways toe taps from a chair.',
      },
    ],
  },
  {
    title: 'Strength',
    exercises: [
      {
        name: 'Wall push-ups',
        cue: 'Face a wall and place your palms on it at shoulder height. Bend your elbows to lean toward the wall, then press back. Stand closer for a lighter push.',
      },
      {
        name: 'Heel raises',
        cue: 'Hold a steady counter. Lift both heels, pause, then lower them slowly. To try it seated, keep your toes on the floor as you lift your heels.',
      },
    ],
  },
];

export default function ExercisesScreen() {
  const router = useRouter();
  const { colors } = useThemeColors();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: 'Exercises',
          headerShown: true,
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={goBack}
              style={styles.backButton}
            >
              <Text style={[styles.backLabel, { color: colors.text.primary }]}>‹ Back</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {exerciseGroups.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text.primary }]}>
              {group.title}
            </Text>
            {group.exercises.map((exercise) => (
              <View
                key={exercise.name}
                style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text accessibilityRole="header" style={[styles.name, { color: colors.text.primary }]}>
                  {exercise.name}
                </Text>
                <Text style={[styles.cue, { color: colors.text.secondary }]}>{exercise.cue}</Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  backButton: { minHeight: 48, minWidth: 48, justifyContent: 'center', marginEnd: 12 },
  backLabel: { fontSize: 16, fontWeight: '600' },
  content: { padding: 16, gap: 24 },
  group: { gap: 10 },
  heading: { fontSize: 21, fontWeight: '800' },
  card: { padding: 16, gap: 6, borderRadius: 18, borderWidth: 1 },
  name: { fontSize: 17, fontWeight: '700' },
  cue: { fontSize: 16, lineHeight: 24 },
});
