import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { IllustrationTile } from '../../components/ui/IllustrationTile';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';
import { FILTERS, CATEGORY_SYMBOLS, REALITY_ARTICLES, type RealityCategory } from './realityCheckData';

const ACTIONS = [
  { id: '1', icon: '🥥', title: 'Try plant-based milk', route: '/(tabs)/favorites' as const },
  { id: '2', icon: '🔍', title: 'Scan products before buying', route: '/(tabs)' as const },
  { id: '3', icon: '🍛', title: 'Start 1 vegan meal today', route: '/(tabs)/plan' as const },
];

export default function TheUntoldStoryScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  const [selectedCategory, setSelectedCategory] = React.useState<'All' | RealityCategory>('All');

  const filteredArticles = React.useMemo(
    () =>
      selectedCategory === 'All'
        ? REALITY_ARTICLES
        : REALITY_ARTICLES.filter((article) => article.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <Navbar
        title="The Untold Story"
        variant="screen"
        leadingAction="back"
        onLeadingPress={() => router.back()}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View
          style={[
            styles.introCard,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.96)' : '#ffffff',
              borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.14)',
            },
          ]}
        >
          <Text style={styles.introEyebrow}>Understand the supply chain</Text>
          <Text style={[styles.introTitle, { color: colors.text.primary }]}>
            Clear, focused stories that connect everyday products to what usually stays hidden.
          </Text>
          <Text style={[styles.introText, { color: colors.text.secondary }]}>
            Browse by category, open a story, and follow it through to practical plant-based next steps.
          </Text>
        </View>

        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.98)' : '#FFFFFF',
                      borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : '#E2E8F0',
                    },
                    isSelected && styles.filterChipSelected,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      { color: effectiveMode === 'dark' ? colors.text.secondary : '#334155' },
                      isSelected && styles.filterChipTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {filteredArticles.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.98)' : '#FFFFFF',
                borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : '#E2E8F0',
              },
            ]}
          >
            <Text style={[styles.emptyStateTitle, { color: colors.text.primary }]}>No stories available in this category yet</Text>
            <Text style={[styles.emptyStateText, { color: colors.text.secondary }]}>Choose another filter to review the available explainers.</Text>
          </View>
        ) : null}

        {filteredArticles.map((article) => {
          return (
            <View key={article.id} style={styles.articleWrap}>
              <TouchableOpacity
                style={[
                  styles.articleCard,
                  {
                    backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.98)' : '#FFFFFF',
                    borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.12)',
                  },
                ]}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/(screens)/RealityArticle', params: { id: article.id } })}
              >
                <IllustrationTile symbol={CATEGORY_SYMBOLS[article.category]} style={styles.heroImage}>
                  <LinearGradient colors={['transparent', 'rgba(15, 23, 42, 0.84)']} style={styles.heroOverlay}>
                    <View style={styles.heroLabel}>
                      <Text style={styles.heroLabelText}>{article.category}</Text>
                    </View>
                  </LinearGradient>
                </IllustrationTile>

                <Text style={[styles.storyTitle, { color: colors.text.primary }]}>{article.title}</Text>
                <Text style={[styles.storyText, { color: colors.text.secondary }]}>{article.summary}</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Next steps</Text>
          {ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={[
                styles.actionCard,
                {
                  backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.98)' : '#FFFFFF',
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.12)',
                },
              ]}
              activeOpacity={0.88}
              onPress={() => router.push(action.route)}
            >
              <View style={styles.actionLeft}>
                <Text style={styles.actionEmoji}>{action.icon}</Text>
                <Text style={[styles.actionTitle, { color: colors.text.primary }]}>{action.title}</Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={colors.text.primary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.impactWrap}>
          <Text style={styles.impactText}>Understanding the system makes practical change easier to follow through on.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  introCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
  },
  introEyebrow: {
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '800',
    color: '#22C55E',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  introTitle: {
    marginBottom: 8,
    fontSize: 21,
    lineHeight: 28,
    fontWeight: '800',
  },
  introText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  filterWrap: { marginHorizontal: 16, marginBottom: 12 },
  filterRow: { paddingRight: 6 },
  filterChip: {
    height: 36,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipSelected: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  filterChipText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  filterChipTextSelected: { color: '#FFFFFF' },
  emptyState: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyStateTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  emptyStateText: { fontSize: 14, lineHeight: 20, color: '#475569' },
  articleWrap: { marginBottom: 6 },
  articleCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  heroImage: {
    borderRadius: 16,
    height: 188,
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  heroOverlay: { height: '100%', justifyContent: 'flex-end', padding: 14, borderRadius: 16 },
  heroLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroLabelText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  storyTitle: { fontSize: 16, lineHeight: 23, color: '#0F172A', fontWeight: '700', marginBottom: 6 },
  storyText: { fontSize: 15, lineHeight: 22, color: '#111827' },
  section: { marginHorizontal: 16, marginBottom: 18 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 10 },
  actionCard: {
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
  actionEmoji: { fontSize: 20 },
  actionTitle: { fontSize: 15, fontWeight: '600', color: '#111827', flex: 1 },
  impactWrap: { marginHorizontal: 16, marginBottom: 20, alignItems: 'center' },
  impactText: { fontSize: 13, color: '#4CAF50', fontWeight: '600', textAlign: 'center' },
});
