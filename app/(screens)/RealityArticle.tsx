import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ImageBackground,
  LayoutAnimation,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { REALITY_ARTICLES, type RealityArticle } from './realityCheckData';

const ACTIONS = [
  { id: '1', icon: '🥥', title: 'Try plant-based milk', route: '/(tabs)/favorites' as const },
  { id: '2', icon: '🔍', title: 'Scan products before buying', route: '/(tabs)' as const },
  { id: '3', icon: '🍛', title: 'Start 1 vegan meal today', route: '/(tabs)/plan' as const },
];

const ALTERNATIVES = [
  { id: '1', label: 'Coconut Milk', image: 'https://picsum.photos/seed/coconut-milk/240/180' },
  { id: '2', label: 'Almond Milk', image: 'https://picsum.photos/seed/almond-milk/240/180' },
  { id: '3', label: 'Soy Milk', image: 'https://picsum.photos/seed/soy-milk/240/180' },
];

function getStoryText(article: RealityArticle) {
  switch (article.id) {
    case 'dairy-1':
      return 'A mother cow gives birth, but her calf can be separated within hours to protect milk output.';
    case 'dairy-2':
      return 'Milk production is pushed to stay high, and the physical strain can shorten a cow’s healthy years.';
    case 'fashion-1':
      return 'Animal-based fabrics can look ordinary on the rack, while the hidden cost sits deep in the supply chain.';
    case 'fashion-2':
      return 'Tiny trims and labels can quietly add animal-derived materials to clothes that look harmless at first glance.';
    case 'poultry-1':
      return 'Industrial poultry systems are built for speed, often leaving little room for natural movement or behavior.';
    case 'poultry-2':
      return 'The sorting begins on day one, and chicks not suited for production can be discarded immediately.';
    case 'leather-1':
      return 'Leather can carry a polished finish, while the tanning process leaves a much rougher reality behind it.';
    case 'leather-2':
      return 'When waste treatment is weak, tannery runoff can affect both workers and surrounding communities.';
    case 'shoes-1':
      return 'Luxury footwear can signal craftsmanship on the outside while hiding difficult-to-trace materials underneath.';
    case 'shoes-2':
      return 'Premium branding sounds transparent, but sourcing details for hides and trims often stay vague.';
    default:
      return article.summary;
  }
}

export default function RealityArticleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  const article = REALITY_ARTICLES.find((item) => item.id === params.id);
  const [factExpanded, setFactExpanded] = React.useState(false);

  React.useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const toggleFact = React.useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setFactExpanded((prev) => !prev);
  }, []);

  if (!article) {
    return (
      <SafeAreaView edges={['left', 'right']} style={[styles.container, { paddingTop: topInset }]}>
        <Navbar title="Reality Check" variant="screen" leadingAction="back" onLeadingPress={() => router.back()} />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Article not found</Text>
          <Text style={styles.emptyText}>Go back and choose another story.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={[styles.container, { paddingTop: topInset }]}>
      <Navbar title="Reality Check" variant="screen" leadingAction="back" onLeadingPress={() => router.back()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <ImageBackground source={{ uri: article.image }} style={styles.heroImage} imageStyle={styles.heroImageRadius}>
          <LinearGradient colors={['transparent', 'rgba(17, 24, 39, 0.74)']} style={styles.heroOverlay}>
            <View style={styles.heroLabel}>
              <Text style={styles.heroLabelText}>{article.category}</Text>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={styles.storyCard}>
          <Text style={styles.storyText}>{getStoryText(article)}</Text>
        </View>

        <TouchableOpacity style={styles.factCard} activeOpacity={0.9} onPress={toggleFact}>
          <View style={styles.factHeader}>
            <Text style={styles.factTitle}>Did you know?</Text>
            <Ionicons name={factExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#334155" />
          </View>
          {factExpanded ? <Text style={styles.factText}>{article.fact}</Text> : null}
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What you can do 🌱</Text>
          {ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              activeOpacity={0.88}
              onPress={() => router.push(action.route)}
            >
              <View style={styles.actionLeft}>
                <Text style={styles.actionEmoji}>{action.icon}</Text>
                <Text style={styles.actionTitle}>{action.title}</Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color="#111827" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.alternativesSection}>
          <Text style={styles.sectionTitle}>Better Alternatives 👇</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.alternativesRow}>
            {ALTERNATIVES.map((item) => (
              <View key={item.id} style={styles.alternativeCard}>
                <ImageBackground source={{ uri: item.image }} style={styles.alternativeImage} imageStyle={styles.alternativeImageRadius} />
                <Text style={styles.alternativeLabel}>{item.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.impactWrap}>
          <Text style={styles.impactText}>🌱 One small change reduces demand for this</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  heroImage: {
    height: 180,
    marginHorizontal: 16,
    marginBottom: 16,
    justifyContent: 'flex-end',
  },
  heroImageRadius: {
    borderRadius: 16,
  },
  heroOverlay: {
    height: '100%',
    justifyContent: 'flex-end',
    padding: 14,
    borderRadius: 16,
  },
  heroLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroLabelText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  storyCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  storyText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#111827',
  },
  factCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  factTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  factText: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 21,
    color: '#6B7280',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 18,
  },
  alternativesSection: {
    marginLeft: 16,
    marginBottom: 18,
  },
  sectionTitle: {
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  actionCard: {
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  actionEmoji: {
    fontSize: 20,
  },
  actionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  alternativesRow: {
    paddingRight: 16,
    paddingBottom: 4,
  },
  alternativeCard: {
    width: 120,
    marginRight: 12,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  alternativeImage: {
    width: '100%',
    height: 68,
  },
  alternativeImageRadius: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  alternativeLabel: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  impactWrap: {
    marginHorizontal: 16,
    marginTop: 2,
    alignItems: 'center',
  },
  impactText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'center',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginBottom: 6,
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6B7280',
    textAlign: 'center',
  },
});
