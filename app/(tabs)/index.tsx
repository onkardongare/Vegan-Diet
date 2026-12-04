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
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { AmbientBackground } from '../../components/ui/AmbientBackground';
import { QuickActions } from '../../components/ui/QuickActions';
import { useSidebar } from '../../components/ui/SidebarProvider';
import { StatCard } from '../../components/ui/StatCard';
import { TipCard } from '../../components/ui/TipCard';
import { useImpactMetrics } from '../../hooks/useImpactMetrics';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useUserProfile } from '../../hooks/useUserProfile';
import type { AppDispatch, RootState } from '../../store';
import { addScanHistoryEntry, loadScanHistory, type ScanMode } from '../../store/slices/scanHistorySlice';
import { toggleTheme } from '../../store/slices/themeSlice';

type ScanContextStory = {
  id: string;
  title: string;
  hook: string;
  body: string;
  footer: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  accent: string;
  relatedModes: ScanMode[];
};

const SCAN_CONTEXT_STORIES: ScanContextStory[] = [
  {
    id: 'dairy-separation',
    title: 'Milk Starts With Separation',
    hook: 'Rani the cow called for her calf for days after he was taken away.',
    body: 'The milk in a daily cup of tea exists because that bond was broken first.',
    footer: 'A small swap to plant milk removes demand for that cycle.',
    icon: 'leaf-outline',
    accent: '#0F766E',
    relatedModes: ['barcode', 'ingredients'],
  },
  {
    id: 'broiler-countdown',
    title: 'A 45-Day Life',
    hook: 'A broiler chicken can spend roughly 45 days growing inside an industrial shed before slaughter.',
    body: 'The meal may last ten minutes, but the animal had no chance to live naturally.',
    footer: 'Choosing one plant-based meal changes what that demand rewards.',
    icon: 'nutrition-outline',
    accent: '#B45309',
    relatedModes: ['meal', 'ingredients'],
  },
  {
    id: 'leather-finish',
    title: 'Behind the Leather Shine',
    hook: 'Leather looks premium in-store because the hardest parts of the process happened out of sight.',
    body: 'Before the polished finish, there is slaughter, chemical treatment, and waste handling.',
    footer: 'Materials can look refined without carrying that cost.',
    icon: 'bag-handle-outline',
    accent: '#7C2D12',
    relatedModes: ['barcode', 'ingredients'],
  },
  {
    id: 'egg-industry',
    title: 'Before the Carton',
    hook: 'In industrial egg systems, life is sorted by commercial value from day one.',
    body: 'The final product looks ordinary, but the process behind it is highly controlled and disposable.',
    footer: 'Plant alternatives reduce demand for that system, not just the shelf item.',
    icon: 'restaurant-outline',
    accent: '#A16207',
    relatedModes: ['barcode', 'meal'],
  },
  {
    id: 'hidden-ingredient',
    title: 'Small Label, Big Story',
    hook: 'A tiny ingredient line can hide milk solids, gelatin, or animal-based additives.',
    body: 'The label may be brief, but the supply chain behind those words is not.',
    footer: 'Scanning before buying turns a quick habit into a clear boundary.',
    icon: 'pricetag-outline',
    accent: '#1D4ED8',
    relatedModes: ['ingredients', 'barcode'],
  },
];

function getScanContextStory(mode: ScanMode): ScanContextStory {
  const matchingStories = SCAN_CONTEXT_STORIES.filter((story) => story.relatedModes.includes(mode));
  return matchingStories[Math.floor(Math.random() * matchingStories.length)] ?? SCAN_CONTEXT_STORIES[0];
}

export default function HomeScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const { profile } = useUserProfile();
  const impact = useImpactMetrics();
  const displayName = profile?.name.trim();
  const { openSidebar } = useSidebar();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [language, setLanguage] = useState<'EN' | 'HI'>('EN');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [scanStoryVisible, setScanStoryVisible] = useState(false);
  const [isLaunchingCamera, setIsLaunchingCamera] = useState(false);
  const [latestScanStory, setLatestScanStory] = useState<ScanContextStory | null>(null);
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

  const scanOptions: { id: ScanMode; title: string; subtitle: string; icon: React.ComponentProps<typeof Ionicons>['name']; }[] = [
    { id: 'barcode', title: 'Scan Barcode', subtitle: 'Best for packaged products and quick lookup.', icon: 'barcode-outline' },
    { id: 'meal', title: 'Scan Meal', subtitle: 'Capture a plate to estimate what you are eating.', icon: 'restaurant-outline' },
    { id: 'ingredients', title: 'Scan Ingredients', subtitle: 'Read ingredient lists before you buy.', icon: 'list-outline' },
  ];

  const quickActions: {
    icon: React.ComponentProps<typeof Ionicons>['name'];
    iconColor: string;
    title: string;
    subtitle: string;
    route: string;
  }[] = [
    {
      icon: 'swap-horizontal',
      iconColor: '#D97706',
      title: 'Taste Match',
      subtitle: 'Swap favorite dishes without losing familiar taste',
      route: '/(screens)/TasteMatch' as const,
    },
    {
      icon: 'fitness',
      iconColor: '#0284C7',
      title: 'Exercises',
      subtitle: 'Explore gentle mobility, cardio, and strength exercises',
      route: '/(screens)/Exercises' as const,
    },
    {
      icon: 'bulb',
      iconColor: '#7C3AED',
      title: 'Change Minds',
      subtitle: 'Psychology, arguments, and motivation for going vegan',
      route: '/(screens)/ChangeMinds' as const,
    },
    {
      icon: 'shield-checkmark',
      iconColor: '#16A34A',
      title: 'Animal Laws',
      subtitle: 'Know rights, illegal cruelty, and laws that protect animals',
      route: '/(screens)/SaveAnimals' as const,
    },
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
        setLatestScanStory(getScanContextStory(mode));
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
            <Text style={[styles.langText, { color: colors.primaryText }]}>{language}</Text>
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
              {displayName ? `Hello, ${displayName}` : 'Hello'}
            </Text>
            <Text style={[styles.motivation, { color: colors.text.secondary }]}>
              Build healthy habits and inspire others, one meal at a time.
            </Text>
            <TouchableOpacity
              style={styles.streakChip}
              activeOpacity={0.85}
              onPress={() => router.push('/(tabs)/plan')}
            >
              <Ionicons name="flame" size={14} color={colors.primaryText} />
              <Text style={[styles.streakText, { color: colors.primaryText }]}>
                {impact.streakDays > 0 ? `${impact.streakDays} Day Momentum` : 'Start Your Streak'}
              </Text>
            </TouchableOpacity>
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
            <StatCard
              icon="heart"
              iconColor="#E11D48"
              value={String(impact.animalsSaved)}
              label="Animals Saved"
              trend={impact.animalsToday > 0 ? 'up' : 'neutral'}
              trendValue={impact.animalsToday > 0 ? `+${impact.animalsToday} today` : 'Log a meal'}
              onPress={() => router.push('/(tabs)/plan')}
            />
            <StatCard
              icon="water"
              iconColor="#0284C7"
              value={impact.gallonsFormatted}
              label="Gallons Saved"
              trend={impact.gallonsToday > 0 ? 'up' : 'neutral'}
              trendValue={impact.gallonsToday > 0 ? `+${impact.gallonsTodayFormatted} today` : '0 today'}
              onPress={() => router.push('/(tabs)/plan')}
            />
            <StatCard
              icon="earth"
              iconColor="#059669"
              value={String(impact.co2LbsReduced)}
              label="CO₂ lbs Reduced"
              trend={impact.co2TodayLbs > 0 ? 'up' : 'neutral'}
              trendValue={impact.co2TodayLbs > 0 ? `+${impact.co2TodayLbs} lbs today` : '0 lbs today'}
              onPress={() => router.push('/(tabs)/plan')}
            />
            <StatCard
              icon="leaf"
              iconColor="#16A34A"
              value={String(impact.plantMeals)}
              label="Plant-Based Meals"
              trend={impact.plantMealsToday > 0 ? 'up' : 'neutral'}
              trendValue={impact.plantMealsToday > 0 ? `+${impact.plantMealsToday} today` : '0 today'}
              onPress={() => router.push('/(tabs)/plan')}
            />
          </ScrollView>
        </View>

        <QuickActions 
          actions={quickActions} 
          effectiveMode={effectiveMode}
          onActionPress={(route) => router.push(route as any)}
        />

        {/* Daily Motivation Section */}
        <View style={styles.ultraCompactSection}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Daily Inspiration</Text>
          <TipCard
            icon="sparkles"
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
                <Ionicons name="scan-outline" size={16} color={colors.primaryText} />
                <Text style={[styles.scanResultBadgeText, { color: colors.primaryText }]}>After Scan Result</Text>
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
                  <View style={[styles.scanStoryIconBadge, { backgroundColor: `${latestScanStory.accent}1A` }]}>
                    <Ionicons name={latestScanStory.icon} size={18} color={latestScanStory.accent} />
                  </View>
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
    fontSize: 13,
    fontWeight: '800',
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
    marginBottom: 6,
    lineHeight: 36,
  },
  motivation: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 12,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
    alignSelf: 'flex-start',
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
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
  scanStoryIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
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
});
