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
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';

const RIGHTS_SECTIONS = [
  {
    id: 'rights-1',
    emoji: '🐕',
    tag: 'Basic rights',
    title: 'Animals are not objects just because humans control them',
    copy: 'Animals can feel pain, fear, stress, comfort, and attachment. Laws are built on the idea that unnecessary cruelty, neglect, and abuse should not be treated as normal behavior.',
  },
  {
    id: 'rights-2',
    emoji: '🦜',
    tag: 'Wildlife',
    title: 'Wild animals are also protected from capture, trade, and exploitation',
    copy: 'Many legal systems restrict poaching, possession, trafficking, and commercial use of protected wildlife. Harm is not limited to direct violence; capture and trade can also be illegal.',
  },
  {
    id: 'rights-3',
    emoji: '🐄',
    tag: 'Responsibility',
    title: 'Keeping or using animals creates duties, not unlimited power',
    copy: 'If a person owns, breeds, transports, or uses animals, that usually comes with legal obligations around food, shelter, care, handling, and safety.',
  },
];

const ILLEGAL_ACTS = [
  'Beating, torturing, poisoning, or deliberately injuring animals.',
  'Abandoning companion animals without food, water, or shelter.',
  'Keeping animals in severely unsafe, filthy, overcrowded, or neglectful conditions.',
  'Illegal wildlife capture, sale, possession, transport, or trade.',
  'Using animals in banned fights, cruel entertainment, or exploitative performances.',
];

const LAWS = [
  {
    id: 'law-1',
    title: 'Anti-cruelty laws',
    text: 'These laws generally ban abuse, neglect, abandonment, torture, and other avoidable cruelty against animals kept by humans.',
  },
  {
    id: 'law-2',
    title: 'Wildlife protection laws',
    text: 'These laws restrict hunting, capture, trade, transport, possession, and habitat destruction involving protected species and ecosystems.',
  },
  {
    id: 'law-3',
    title: 'Care, transport, and welfare rules',
    text: 'These rules are meant to limit severe stress, starvation, unsafe handling, overcrowding, and inhumane confinement or transport.',
  },
];

const WHAT_TO_DO = [
  'Learn the basic anti-cruelty and wildlife rules in your area.',
  'Document abuse or neglect safely and report it through the proper authority or rescue network.',
  'Do not buy wildlife products, exotic pets, or animals from suspicious sellers.',
  'Support laws and policies that reduce cruelty, trafficking, and abandonment.',
];

export default function SaveAnimalsScreen() {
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
        title="Animal Laws"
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
            <Text style={styles.heroEmoji}>⚖️</Text>
            <Text style={[styles.heroTitle, { color: colors.text.primary }]}>
              Understand the basic legal and ethical protections that exist for animals.
            </Text>
            <Text style={[styles.heroCopy, { color: colors.text.secondary }]}>
              This screen highlights what cruelty laws generally try to prevent, where wildlife protections apply, and how responsibility follows human control.
            </Text>
          </LinearGradient>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Foundational principles</Text>
          {RIGHTS_SECTIONS.map((article) => (
            <View
              key={article.id}
              style={[
                styles.articleCard,
                {
                  backgroundColor: surfaceColor,
                  borderColor,
                },
              ]}
            >
              <View style={styles.articleHeader}>
                <Text style={styles.articleEmoji}>{article.emoji}</Text>
                <View style={[styles.tagChip, { backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.14)' : 'rgba(34, 197, 94, 0.1)' }]}>
                  <Text style={styles.tagText}>{article.tag}</Text>
                </View>
              </View>
              <Text style={[styles.articleTitle, { color: colors.text.primary }]}>{article.title}</Text>
              <Text style={[styles.articleCopy, { color: colors.text.secondary }]}>{article.copy}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Conduct that is commonly unlawful</Text>
          <View
            style={[
              styles.infoBlock,
              {
                backgroundColor: surfaceColor,
                borderColor,
              },
            ]}
          >
            {ILLEGAL_ACTS.map((fact) => (
              <View key={fact} style={styles.bulletRow}>
                <Text style={styles.bulletMark}>•</Text>
                <Text style={[styles.bulletText, { color: colors.text.secondary }]}>{fact}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Main protection areas</Text>
          {LAWS.map((law) => (
            <View
              key={law.id}
              style={[
                styles.lawCard,
                {
                  backgroundColor: surfaceColor,
                  borderColor,
                },
              ]}
            >
              <Text style={[styles.lawTitle, { color: colors.text.primary }]}>{law.title}</Text>
              <Text style={[styles.lawText, { color: colors.text.secondary }]}>{law.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Practical next steps</Text>
          <View
            style={[
              styles.actionPanel,
              {
                backgroundColor: surfaceColor,
                borderColor,
              },
            ]}
          >
            {WHAT_TO_DO.map((action, index) => (
              <View
                key={action}
                style={[
                  styles.actionRow,
                  { borderBottomColor: effectiveMode === 'dark' ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.16)' },
                  index === WHAT_TO_DO.length - 1 && styles.actionRowLast,
                ]}
              >
                <View style={styles.actionBadge}>
                  <Text style={styles.actionBadgeText}>{index + 1}</Text>
                </View>
                <Text style={[styles.actionText, { color: colors.text.primary }]}>{action}</Text>
              </View>
            ))}
          </View>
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
    marginBottom: 12,
  },
  articleCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  articleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  articleEmoji: {
    fontSize: 22,
  },
  tagChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#22C55E',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  articleTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  articleCopy: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  infoBlock: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  bulletMark: {
    fontSize: 18,
    lineHeight: 22,
    color: '#22C55E',
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  lawCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  lawTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  lawText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  actionPanel: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.16)',
  },
  actionRowLast: {
    borderBottomWidth: 0,
  },
  actionBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#22C55E',
  },
  actionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});
