import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { getRecipe, legacyBookmarkNames } from '../../data/mealCatalog';
import { useMealLibrary } from '../../hooks/useMealLibrary';
import { useThemeColors } from '../../hooks/useThemeColors';
import { removeSavedRecipe } from '../../store/services/mealLibrary';

export default function SavedScreen() {
  const router = useRouter();
  const { colors } = useThemeColors();
  const { savedIds, ready, error, retry } = useMealLibrary();
  const removing = useRef(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  function browse() {
    router.navigate({ pathname: '/(tabs)', params: { date: '', slot: '' } });
  }

  async function unsave(id: string) {
    if (removing.current) return;
    removing.current = true;
    setPendingId(id);
    try {
      await removeSavedRecipe(id);
    } catch {
      Alert.alert('Couldn’t remove bookmark', 'Try removing the bookmark again.');
    } finally {
      removing.current = false;
      setPendingId(null);
    }
  }

  const current: string[] = [];
  const earlier: string[] = [];
  for (const id of savedIds) {
    if (getRecipe(id)) current.push(id);
    else earlier.push(id);
  }
  const sections = [
    { key: 'recipes', data: current },
    { key: 'earlier', data: earlier },
  ].filter(section => section.data.length > 0);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text.primary }]}>Saved recipes</Text>
      {error ? (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={[styles.body, { color: colors.text.primary }]}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={retry} style={styles.textButton}>
            <Text style={[styles.actionText, { color: colors.action }]}>Try again</Text>
          </Pressable>
        </View>
      ) : !ready ? (
        <ActivityIndicator accessibilityLabel="Loading saved recipes" color={colors.action} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={id => id}
          extraData={pendingId}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.content}
          renderSectionHeader={({ section }) => section.key === 'earlier' ? (
            <View style={styles.sectionIntro}>
              <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text.primary }]}>Earlier bookmarks</Text>
              <Text style={[styles.body, { color: colors.text.secondary }]}>These dishes were saved from an earlier recipe list. Their instructions are unavailable.</Text>
            </View>
          ) : null}
          renderItem={({ item: id }) => {
            const recipe = getRecipe(id);
            const name = recipe?.name ?? (Object.prototype.hasOwnProperty.call(legacyBookmarkNames, id) ? legacyBookmarkNames[id] : 'Unavailable recipe');
            return (
              <View style={[styles.row, { borderColor: colors.border }]}>
                {recipe ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${name}`}
                    onPress={() => router.push({ pathname: '/(screens)/RecipeDetail', params: { id } })}
                    style={styles.recipeLink}
                  >
                    <Text style={[styles.recipeName, { color: colors.text.primary }]}>{name}</Text>
                    <Text style={[styles.meta, { color: colors.text.secondary }]}>
                      {recipe.meal_type} · {recipe.prep_time + recipe.cook_time} min
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={[styles.recipeName, styles.earlierName, { color: colors.text.primary }]}>{name}</Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${name} from saved recipes`}
                  accessibilityState={{ disabled: pendingId !== null }}
                  disabled={pendingId !== null}
                  onPress={() => unsave(id)}
                  style={[styles.bookmark, { backgroundColor: colors.actionSurface }]}
                >
                  {pendingId === id ? <ActivityIndicator color={colors.onActionSurface} /> : (
                    <Ionicons name="bookmark" size={20} color={colors.onActionSurface} />
                  )}
                </Pressable>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="bookmark-outline" size={28} color={colors.action} />
              <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text.primary }]}>No saved recipes yet</Text>
              <Text style={[styles.body, { color: colors.text.secondary }]}>Open a recipe and tap Save to keep it here.</Text>
              <Pressable accessibilityRole="button" onPress={browse} style={[styles.browseButton, { backgroundColor: colors.action }]}>
                <Text style={[styles.actionText, { color: colors.onAction }]}>Find a meal</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { marginHorizontal: mealSpace.xl, marginTop: mealSpace.lg, marginBottom: mealSpace.lg, fontFamily: mealFonts.bold, fontSize: 36, letterSpacing: -1 },
  content: { paddingHorizontal: mealSpace.xl, paddingBottom: mealSpace.xxl },
  message: { paddingHorizontal: mealSpace.xl, gap: mealSpace.sm },
  textButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  actionText: { fontSize: 16, fontFamily: mealFonts.semibold },
  sectionIntro: { marginVertical: mealSpace.md, gap: mealSpace.xs },
  sectionTitle: { fontFamily: mealFonts.bold, fontSize: 23 },
  body: { fontFamily: mealFonts.regular, fontSize: 17, lineHeight: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: mealSpace.md, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: mealSpace.md },
  recipeLink: { flex: 1, minHeight: 44, justifyContent: 'center', gap: mealSpace.xs },
  recipeName: { fontFamily: mealFonts.semibold, fontSize: 20 },
  earlierName: { flex: 1 },
  meta: { fontFamily: mealFonts.regular, fontSize: 15 },
  bookmark: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: mealRadius.control },
  empty: { alignItems: 'flex-start', gap: mealSpace.sm, borderRadius: mealRadius.card, borderWidth: 1, padding: mealSpace.xl },
  browseButton: { minHeight: 44, justifyContent: 'center', borderRadius: mealRadius.control, paddingHorizontal: mealSpace.lg, marginTop: mealSpace.sm },
});
