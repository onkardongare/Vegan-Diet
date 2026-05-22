import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';

// ─── Load JSON data ───────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ARTICLES = require('../../data/change_minds/articles.json');

// ─── Image Map ────────────────────────────────────────────────────────────────
const IMAGE_MAP: Record<string, any> = {
  'article_plate.png': require('../../assets/change_minds_image/article_plate.png'),
  'article_milk.png': require('../../assets/change_minds_image/article_milk.png'),
  'article_protein.png': require('../../assets/change_minds_image/article_protein.png'),
  'article_habit.png': require('../../assets/change_minds_image/article_habit.png'),
  'article_challenge.png': require('../../assets/change_minds_image/article_challenge.png'),
};

export default function ChangeMindsScreen() {
  const router = useRouter();
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);

  const surfaceColor = effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.96)' : '#ffffff';
  const borderColor = effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.16)';

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <Navbar
        title="Change Minds"
        variant="screen"
        leadingAction="back"
        onLeadingPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: surfaceColor,
              borderColor,
            },
          ]}
        >
          <LinearGradient
            colors={
              effectiveMode === 'dark'
                ? ['rgba(28, 37, 29, 0.98)', 'rgba(14, 20, 15, 1)']
                : ['rgba(255, 255, 255, 0.98)', 'rgba(240, 253, 244, 0.96)']
            }
            style={styles.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.heroEmoji}>🧠</Text>
            <Text style={[styles.heroTitle, { color: colors.text.primary }]}>
              Understand the resistance, then make the message easier to hear.
            </Text>
            <Text style={[styles.heroCopy, { color: colors.text.secondary }]}>
              Use psychology, empathy, and strong reasoning to guide people toward reflection instead of reflexive pushback.
            </Text>
          </LinearGradient>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Learn & Reflect</Text>
          {ARTICLES.map((article: any) => (
            <TouchableOpacity
              key={article.id}
              style={[
                styles.articleCard,
                {
                  backgroundColor: surfaceColor,
                  borderColor,
                },
              ]}
              activeOpacity={0.88}
            >
              <Image 
                source={IMAGE_MAP[article.image_name]} 
                style={styles.articleImage} 
                resizeMode="cover" 
              />
              <View style={styles.articleContent}>
                <View style={styles.articleMetaRow}>
                  <Text style={[styles.articleCategory, { color: '#22C55E' }]}>
                    {article.category.replace('_', ' ').toUpperCase()}
                  </Text>
                  <View style={styles.durationBadge}>
                    <Ionicons name="time-outline" size={12} color={colors.text.muted} />
                    <Text style={[styles.durationText, { color: colors.text.muted }]}>{article.duration}</Text>
                  </View>
                </View>
                <Text style={[styles.articleTitle, { color: colors.text.primary }]}>{article.title}</Text>
                
                <View style={styles.tagRow}>
                  {(article.tags || []).slice(0, 3).map((tag: string) => (
                    <View key={tag} style={[styles.tagBadge, { backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.12)' : '#F0FDF4' }]}>
                      <Text style={[styles.tagText, { color: effectiveMode === 'dark' ? '#86EFAC' : '#166534' }]}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroCard: {
    marginHorizontal: 12,
    marginBottom: 18,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  heroGradient: {
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  heroEmoji: {
    fontSize: 28,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroCopy: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  articleCard: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  articleImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#E2E8F0',
  },
  articleContent: {
    padding: 16,
  },
  articleMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  articleCategory: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 12,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
