// src/screens/HomeScreen.tsx
// Ultra-compact Home Screen with optimized spacing and improved design

import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import {
  getMotivationalStoryForScan,
  type MotivationalStory
} from '../(screens)/motivationalStoriesData';
import { AmbientBackground } from '../../components/ui/AmbientBackground';
import { QuickActions } from '../../components/ui/QuickActions';
import { RecipeCard } from '../../components/ui/RecipeCard';
import { useSidebar } from '../../components/ui/SidebarProvider';
import { StatCard } from '../../components/ui/StatCard';
import { SwipeStories } from '../../components/ui/SwipeStories';
import { TipCard } from '../../components/ui/TipCard';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useUserProfile } from '../../hooks/useUserProfile';
import type { AppDispatch, RootState } from '../../store';
import { addScanHistoryEntry, loadScanHistory, type ScanMode } from '../../store/slices/scanHistorySlice';
import { toggleTheme } from '../../store/slices/themeSlice';

export default function HomeScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const { profile } = useUserProfile();
  const displayName = profile?.name.trim();
  const { openSidebar } = useSidebar();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const dispatch = useDispatch<AppDispatch>();
  const [language, setLanguage] = useState<'EN' | 'HI'>('EN');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [scanStoryVisible, setScanStoryVisible] = useState(false);
  const [isLaunchingCamera, setIsLaunchingCamera] = useState(false);
  const [latestScanStory, setLatestScanStory] = useState<MotivationalStory | null>(null);
  const lastScan = useSelector((state: RootState) => state.scanHistory.items[0] ?? null);
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);

  const bottomPad = insets.bottom + 80 + 16;

  
  // Dynamic daily tips for better engagement
  const dailyTips = [
    "Share one plant-powered win today. Your consistency motivates someone else to start.",
    "Every vegan meal saves approximately 3,000 gallons of water. You're making waves!",
    "Your food choices are voting for a kinder, greener planet. Keep leading the way!",
    "Plants have all the protein you need. Nature's fuel is perfectly designed for you.",
    "Today's vegan choice is tomorrow's habit. You're building a better future.",
    "Your compassion extends beyond animals - it's healing our planet too.",
    "Each plant-based meal is a celebration of life. Enjoy the abundance!",
    "You're part of a global movement that's saving 1 billion animals yearly."
  ];

  const featuredRecipes = [
    {
      id: '1',
      title: 'Creamy Herbed Pasta',
      time: '25 min',
      calories: '320 cal',
      symbol: '🍝',
      rating: 4.8,
      difficulty: 'Easy',
    },
    {
      id: '2',
      title: 'Buddha Bowl',
      time: '30 min',
      calories: '380 cal',
      symbol: '🥗',
      rating: 4.6,
      difficulty: 'Medium',
    },
    {
      id: '3',
      title: 'Smoky Bean Tacos',
      time: '20 min',
      calories: '280 cal',
      symbol: '🌮',
      rating: 4.9,
      difficulty: 'Easy',
    },
  ];

  
  const renderFeaturedRecipe = (item: any) => (
    <RecipeCard
      key={item.id}
      symbol={item.symbol}
      title={item.name || item.title}
      time={item.time}
      calories={item.calories}
      size="medium"
      rating={item.rating}
      difficulty={item.difficulty}
      onPress={() => console.log('Recipe pressed:', item.id)}
    />
  );

  const scanOptions: { id: ScanMode; title: string; subtitle: string; icon: React.ComponentProps<typeof Ionicons>['name']; }[] = [
    { id: 'barcode', title: 'Scan Barcode', subtitle: 'Best for packaged products and quick lookup.', icon: 'barcode-outline' },
    { id: 'meal', title: 'Scan Meal', subtitle: 'Capture a plate to estimate what you are eating.', icon: 'restaurant-outline' },
    { id: 'ingredients', title: 'Scan Ingredients', subtitle: 'Read ingredient lists before you buy.', icon: 'list-outline' },
  ];

  const quickActions = [
    {
      icon: '🍛',
      title: 'Taste Match',
      subtitle: 'Swap favorite dishes without losing familiar taste',
      route: '/(screens)/TasteMatch' as const,
    },
    {
      icon: '👟',
      title: 'Exercises',
      subtitle: 'Explore gentle mobility, cardio, and strength exercises',
      route: '/(screens)/Exercises' as const,
    },
    {
      icon: '🧠',
      title: 'Change Minds',
      subtitle: 'Psychology, arguments, and motivation for going vegan',
      route: '/(screens)/ChangeMinds' as const,
    },
    {
      icon: '⚖️',
      title: 'Animal Laws',
      subtitle: 'Know rights, illegal cruelty, and laws that protect animals',
      route: '/(screens)/SaveAnimals' as const,
    },
    {
      icon: '📖',
      title: 'The Untold Story',
      subtitle: 'Reality check behind your daily milk',
      route: '/(screens)/TheUntoldStory' as const,
    }
  ];

  React.useEffect(() => {
    dispatch(loadScanHistory());
  }, [dispatch]);

  const launchScanCamera = async (mode: ScanMode) => {
    setScanModalVisible(false);
    setIsLaunchingCamera(true);

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Camera access needed', 'Allow camera permission to scan products, meals, or ingredients.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        await dispatch(addScanHistoryEntry({ mode, uri: result.assets[0].uri })).unwrap();
        setLatestScanStory(getMotivationalStoryForScan(mode));
        setScanStoryVisible(true);
      }
    } catch {
      Alert.alert('Camera error', 'Unable to open the camera right now. Please try again.');
    } finally {
      setIsLaunchingCamera(false);
    }
  };

  const openScanHistory = () => {
    setScanModalVisible(false);
    router.push('/(screens)/ScanHistory');
  };

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <AmbientBackground effectiveMode={effectiveMode} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        <View
          style={[
            styles.topBar,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.95)' : '#ffffff',
              borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.22)' : 'rgba(34, 197, 94, 0.16)',
            },
          ]}
        >
          <TouchableOpacity style={styles.topBarBtn} activeOpacity={0.8} onPress={openSidebar}>
            <Ionicons name="menu-outline" size={20} color={effectiveMode === 'dark' ? '#d1fae5' : '#166534'} />
          </TouchableOpacity>

          <Text style={[styles.appName, { color: colors.text.primary }]}>Vegan Diet</Text>

          <TouchableOpacity
            style={styles.topBarBtn}
            onPress={() => setScanModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons
              name="scan-outline"
              size={18}
              color={effectiveMode === 'dark' ? '#d1fae5' : '#166534'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.topBarBtn}
            onPress={() => dispatch(toggleTheme())}
            activeOpacity={0.8}
          >
            <Ionicons
              name={effectiveMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={effectiveMode === 'dark' ? '#facc15' : '#166534'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.langBtn}
            onPress={() => setLanguage((prev) => (prev === 'EN' ? 'HI' : 'EN'))}
            activeOpacity={0.8}
          >
            <Text style={styles.langText}>{language}</Text>
          </TouchableOpacity>
        </View>

        {/* Welcoming Hero Section */}
        <View
          style={[
            styles.heroSection,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.94)' : '#ffffff',
              borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.22)' : 'rgba(34, 197, 94, 0.18)',
            },
          ]}
        >
          <View
            style={[
              styles.heroGlow,
              { backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.14)' : 'rgba(34, 197, 94, 0.2)' },
            ]}
          />
          <View style={styles.heroContent}>
            <Text style={[styles.greeting, { color: colors.text.primary }]}>
              {displayName ? `Hello, ${displayName} 🌱` : 'Hello 🌱'}
            </Text>
            <Text style={[styles.motivation, { color: colors.text.secondary }]}>Build healthy habits and inspire others, one meal at a time.</Text>
            <View style={styles.streakChip}>
              <Text style={styles.streakIcon}>🔥</Text>
              <Text style={styles.streakText}>12 Day Momentum</Text>
            </View>
          </View>
        </View>

        {/* Your Impact Section - Horizontal Scroll */}
        <View style={styles.ultraCompactSection}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Your Impact</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.impactScrollList}
          >
            <StatCard icon="🔥" value="156" label="Animals Saved" trend="up" trendValue="+23 this month" />
            <StatCard icon="💧" value="45k" label="Gallons Saved" trend="up" trendValue="+18%" />
            <StatCard icon="🌍" value="892" label="CO₂ lbs Reduced" trend="up" trendValue="+34 lbs" />
            <StatCard icon="🌱" value="342" label="Plant-Based Meals" trend="up" trendValue="+28 days" />
          </ScrollView>
        </View>

        <QuickActions 
          actions={quickActions} 
          effectiveMode={effectiveMode}
          onActionPress={(route) => router.push(route as any)}
        />

        <SwipeStories effectiveMode={effectiveMode} />

        {/* Featured Recipes Section */}
        <View style={styles.ultraCompactSection}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Featured Recipes</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {featuredRecipes.map((item) => renderFeaturedRecipe(item))}
          </ScrollView>
        </View>

        {/* Daily Motivation Section */}
        <View style={styles.ultraCompactSection}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Daily Inspiration</Text>
          <TipCard
            icon="💡"
            tip={dailyTips[currentTipIndex]}
            onPress={() => setCurrentTipIndex((prev) => (prev + 1) % dailyTips.length)}
          />
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={scanModalVisible}
        onRequestClose={() => setScanModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setScanModalVisible(false)} />
          <View
            style={[
              styles.scanModalCard,
              {
                backgroundColor: effectiveMode === 'dark' ? 'rgba(14, 19, 15, 0.98)' : '#ffffff',
                borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.16)',
                paddingBottom: Math.max(insets.bottom, 18),
              },
            ]}
          >
            <View style={styles.scanModalHeader}>
              <View style={styles.scanModalHeaderText}>
                <Text style={[styles.scanModalTitle, { color: colors.text.primary }]}>Choose Scan Type</Text>
                <Text style={[styles.scanModalSubtitle, { color: colors.text.secondary }]}>
                  One shared scanner flow keeps the feature lighter and cheaper to maintain.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.scanModalCloseButton}
                activeOpacity={0.8}
                onPress={() => setScanModalVisible(false)}
              >
                <Ionicons name="close" size={18} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {lastScan ? (
              <View
                style={[
                  styles.scanHistoryCard,
                  {
                    backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(34, 197, 94, 0.06)',
                    borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.16)' : 'rgba(34, 197, 94, 0.12)',
                  },
                ]}
              >
                <View style={styles.scanHistoryHeader}>
                  <TouchableOpacity style={styles.scanHistoryButton} activeOpacity={0.85}>
                    <Ionicons name="time-outline" size={15} color="#22C55E" />
                    <Text style={styles.scanHistoryButtonText}>History</Text>
                  </TouchableOpacity>
                  <Text style={[styles.scanHistoryMode, { color: colors.text.primary }]}>
                    {lastScan.mode === 'barcode' ? 'Barcode' : lastScan.mode === 'meal' ? 'Meal' : 'Ingredients'}
                  </Text>
                </View>
                <Text style={[styles.scanHistoryText, { color: colors.text.secondary }]}>
                  Latest scan saved in this shared scanner flow. You can later expand this into a full scan history screen.
                </Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.scanHistoryButton} activeOpacity={0.85} onPress={openScanHistory}>
              <Ionicons name="time-outline" size={15} color="#22C55E" />
              <Text style={styles.scanHistoryButtonText}>History</Text>
            </TouchableOpacity>

            {scanOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.scanOption}
                activeOpacity={0.85}
                disabled={isLaunchingCamera}
                onPress={() => launchScanCamera(option.id)}
              >
                <View style={styles.scanOptionIconWrap}>
                  <Ionicons name={option.icon} size={20} color="#22C55E" />
                </View>
                <View style={styles.scanOptionText}>
                  <Text style={[styles.scanOptionTitle, { color: colors.text.primary }]}>{option.title}</Text>
                  <Text style={[styles.scanOptionSubtitle, { color: colors.text.secondary }]}>{option.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.text.muted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={scanStoryVisible}
        onRequestClose={() => setScanStoryVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setScanStoryVisible(false)} />
          <View
            style={[
              styles.scanResultCard,
              {
                backgroundColor: effectiveMode === 'dark' ? 'rgba(14, 19, 15, 0.98)' : '#ffffff',
                borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.14)',
                marginBottom: Math.max(insets.bottom, 18),
              },
            ]}
          >
            <View style={styles.scanResultHeader}>
              <View style={styles.scanResultBadge}>
                <Ionicons name="scan-outline" size={16} color="#22C55E" />
                <Text style={styles.scanResultBadgeText}>After Scan Result</Text>
              </View>
              <TouchableOpacity activeOpacity={0.8} onPress={() => setScanStoryVisible(false)}>
                <Ionicons name="close" size={18} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.scanResultTitle, { color: colors.text.primary }]}>Scan captured. Here is the human context.</Text>
            <Text style={[styles.scanResultSubtitle, { color: colors.text.secondary }]}>
              Not a lecture. A quick story that adds meaning to what you just scanned.
            </Text>

            {latestScanStory ? (
              <View
                style={[
                  styles.scanStoryCard,
                  {
                    backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.96)' : '#F8FAFC',
                    borderColor: `${latestScanStory.accent}33`,
                  },
                ]}
              >
                <View style={styles.scanStoryHeader}>
                  <Text style={styles.scanStoryEmoji}>{latestScanStory.emoji}</Text>
                  <Text style={[styles.scanStoryTag, { color: latestScanStory.accent }]}>{latestScanStory.title}</Text>
                </View>
                <Text style={[styles.scanStoryHook, { color: colors.text.primary }]}>{latestScanStory.hook}</Text>
                <Text style={[styles.scanStoryBody, { color: colors.text.secondary }]}>{latestScanStory.body}</Text>
                <Text style={[styles.scanStoryFooter, { color: colors.text.secondary }]}>{latestScanStory.footer}</Text>
              </View>
            ) : null}

            <View style={styles.scanResultActions}>
              <TouchableOpacity
                style={styles.secondaryActionButton}
                activeOpacity={0.85}
                onPress={() => setScanStoryVisible(false)}
              >
                <Text style={[styles.secondaryActionText, { color: colors.text.primary }]}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryActionButton}
                activeOpacity={0.85}
                onPress={() => {
                  setScanStoryVisible(false);
                  router.push('/(screens)/MotivationalStories');
                }}
              >
                <Text style={styles.primaryActionText}>More stories</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    marginHorizontal: 0,
    marginTop: 0,
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topBarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
  },
  appName: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  langBtn: {
    minWidth: 46,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
    paddingHorizontal: 10,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#22C55E',
  },
  // Welcoming Hero Section
  heroSection: {
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 6,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    borderWidth: 1,
    borderRadius: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -40,
    top: -70,
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f9fafb',
    marginBottom: 6,
    lineHeight: 36,
  },
  motivation: {
    fontSize: 15,
    fontWeight: '500',
    color: '#9ca3af',
    lineHeight: 20,
    marginBottom: 12,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    alignSelf: 'flex-start',
  },
  streakIcon: {
    fontSize: 13,
    marginRight: 5,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
  },
  // Ultra-compact Sections with minimal spacing
  ultraCompactSection: {
    marginVertical: 6,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
    lineHeight: 26,
  },
  sectionTitleNoMargin: {
    marginBottom: 0,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#22C55E',
  },
  // Impact Cards - Horizontal Scroll
  impactScrollList: {
    paddingLeft: 2,
    paddingRight: 12,
    paddingVertical: 2,
    gap: 0,
  },
  // Lists with ultra-tight spacing
  horizontalList: {
    paddingLeft: 0,
    paddingRight: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    paddingHorizontal: 2,
  },
  quickActionCard: {
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  quickActionGradient: {
    minHeight: 108,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  quickActionIcon: {
    fontSize: 18,
    marginBottom: 6,
  },
  quickActionTitle: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 17,
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
    flex: 1,
  },
  quickActionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  quickActionLink: {
    fontSize: 10,
    fontWeight: '700',
    color: '#22C55E',
  },
  bottomSpacing: {
    height: 16,
  },
  storyPreviewContainer: {
    marginHorizontal: 2,
    height: 220,
  },
  storyPreviewRail: {
    paddingVertical: 2,
    height: 220,
  },
  storyPreviewStackItem: {
    marginRight: 4,
  },
  storyPreviewCard: {
    minHeight: 214,
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
    marginRight: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 8,
  },
  storyPreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  storyPreviewEmoji: {
    fontSize: 19,
  },
  storyPreviewTag: {
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  storyPreviewTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  storyPreviewCopy: {
    fontSize: 12.5,
    lineHeight: 19,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.34)',
  },
  scanModalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 10,
  },
  scanModalTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  scanModalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  scanModalHeaderText: {
    flex: 1,
  },
  scanModalSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  scanModalCloseButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.18)',
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
  },
  scanHistoryCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 2,
  },
  scanHistoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  scanHistoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  scanHistoryButtonText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '700',
  },
  scanHistoryMode: {
    fontSize: 13,
    fontWeight: '700',
  },
  scanHistoryText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  scanOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.14)',
    backgroundColor: 'rgba(34, 197, 94, 0.06)',
  },
  scanOptionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
  },
  scanOptionText: {
    flex: 1,
  },
  scanOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  scanOptionSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  scanResultCard: {
    marginHorizontal: 16,
    borderRadius: 28,
    borderWidth: 1,
    padding: 18,
  },
  scanResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  scanResultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
  },
  scanResultBadgeText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '800',
  },
  scanResultTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '800',
    marginBottom: 8,
  },
  scanResultSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    marginBottom: 16,
  },
  scanStoryCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    marginBottom: 18,
  },
  scanStoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scanStoryEmoji: {
    fontSize: 22,
  },
  scanStoryTag: {
    fontSize: 13,
    fontWeight: '800',
  },
  scanStoryHook: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    marginBottom: 10,
  },
  scanStoryBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
    marginBottom: 10,
  },
  scanStoryFooter: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  scanResultActions: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryActionButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.28)',
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryActionButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22C55E',
  },
  primaryActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
});
