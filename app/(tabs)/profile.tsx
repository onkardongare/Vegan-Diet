// src/screens/ProfileScreen.tsx
// Modern Profile Screen with 2x2 stats grid and badge achievements

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui/Navbar';
import { useImpactMetrics, useTheme, useThemeColors } from '../../hooks';

const { width: screenWidth } = Dimensions.get('window');

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

type ImpactStat = {
  id: string;
  icon: IoniconsName;
  iconColor: string;
  value: string;
  label: string;
};

type Achievement = {
  id: string;
  icon: IoniconsName;
  iconColor: string;
  title: string;
  description: string;
  earned: boolean;
  progress?: number;
  total?: number;
};

type ImpactStatCardProps = {
  stat: ImpactStat;
};

function ImpactStatCard({ stat }: ImpactStatCardProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const { colors } = useThemeColors();

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.impactStatCard,
        {
          transform: [{ scale: scaleAnim }],
          backgroundColor: colors.surface,
          borderColor: colors.primary + '40',
        },
      ]}
    >
      <TouchableOpacity
        style={styles.statTouchable}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={[colors.primary + '1A', colors.primary + '0D', 'transparent']}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.statContent}>
          <View style={[styles.statIconBadge, { backgroundColor: `${stat.iconColor}1F` }]}>
            <Ionicons name={stat.icon} size={20} color={stat.iconColor} />
          </View>
          <Text style={[styles.statValue, { color: colors.text.primary }]}>{stat.value}</Text>
          <Text style={[styles.statLabel, { color: colors.text.secondary }]}>{stat.label}</Text>
        </View>
        <View style={[styles.statGlow, { backgroundColor: colors.primary + '0D' }]} />
      </TouchableOpacity>
    </Animated.View>
  );
}

type AchievementBadgeProps = {
  achievement: Achievement;
};

function AchievementBadge({ achievement }: AchievementBadgeProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const { colors, effectiveMode } = useThemeColors();

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.achievementBadge,
        {
          backgroundColor: colors.surface,
          borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.24)' : 'rgba(22, 163, 74, 0.24)',
          transform: [{ scale: scaleAnim }],
          opacity: achievement.earned ? 1 : 0.85,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.badgeTouchable}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={styles.badgeContent}>
          <View style={[styles.badgeIconContainer, { backgroundColor: `${achievement.iconColor}1A` }]}>
            <Ionicons name={achievement.icon} size={22} color={achievement.iconColor} />
            {achievement.earned && (
              <View style={[styles.checkCircle, { borderColor: colors.surface }]}>
                <Ionicons name="checkmark" size={12} color="#ffffff" />
              </View>
            )}
          </View>
          <View style={styles.badgeText}>
            <Text style={[styles.badgeTitle, { color: colors.text.primary }]}>{achievement.title}</Text>
            <Text style={[styles.badgeDescription, { color: colors.text.secondary }]}>{achievement.description}</Text>
            {achievement.progress && achievement.total && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[styles.progressFill, { width: `${(achievement.progress / achievement.total) * 100}%` }]}
                  />
                </View>
                <Text style={[styles.progressText, { color: colors.text.secondary }]}>
                  {achievement.progress}/{achievement.total} days
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const { colors, effectiveMode, mode, isDark, setDark, setLight, setSystem } = useTheme();
  const impact = useImpactMetrics();
  const [notifications, setNotifications] = useState(true);
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  
  const bottomPad = insets.bottom + 120 + 20;

  // Impact stats driven by user's logged meal progress
  const impactStats: ImpactStat[] = [
    { id: '1', icon: 'heart', iconColor: '#E11D48', value: String(impact.animalsSaved), label: 'Animals Saved' },
    { id: '2', icon: 'water', iconColor: '#0284C7', value: impact.gallonsFormatted, label: 'Gallons Saved' },
    { id: '3', icon: 'earth', iconColor: '#059669', value: String(impact.co2LbsReduced), label: 'CO₂ lbs Reduced' },
    { id: '4', icon: 'leaf', iconColor: '#16A34A', value: String(impact.plantMeals), label: 'Plant-Based Meals' },
  ];

  // Achievement badges with live progress
  const achievements: Achievement[] = [
    {
      id: '1',
      icon: 'leaf',
      iconColor: '#16A34A',
      title: 'Consistency Starter',
      description: 'Complete 7 days of mindful plant-powered choices',
      earned: impact.streakDays >= 7,
      ...(impact.streakDays < 7 ? { progress: impact.streakDays, total: 7 } : {}),
    },
    {
      id: '2',
      icon: 'shield-checkmark',
      iconColor: '#0EA5E9',
      title: 'Animal Protector',
      description: 'Save 5 animal lives through consistent plant-based meals',
      earned: impact.animalsSaved >= 5,
      ...(impact.animalsSaved < 5 ? { progress: Math.min(5, Math.floor(impact.animalsSaved)), total: 5 } : {}),
    },
    {
      id: '3',
      icon: 'earth',
      iconColor: '#059669',
      title: 'Earth Saver',
      description: 'Reduce 22 lbs (10kg) of CO₂ emissions',
      earned: impact.co2LbsReduced >= 22,
      ...(impact.co2LbsReduced < 22 ? { progress: Math.min(22, impact.co2LbsReduced), total: 22 } : {}),
    },
    {
      id: '4',
      icon: 'flash',
      iconColor: '#D97706',
      title: 'Community Spark',
      description: 'Reach a 30-day momentum streak',
      earned: impact.streakDays >= 30,
      progress: Math.min(30, impact.streakDays),
      total: 30,
    },
  ];

  const toggleThemeMode = () => {
    if (mode === 'light') {
      setDark();
    } else if (mode === 'dark') {
      setSystem();
    } else {
      setLight();
    }
  };

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        <Navbar
          title="Profile"
          subtitle="Track your vegan impact journey."
          badgeText="Level 4 Contributor"
          iconName="settings-outline"
          leadingAction="none"
        />

        {/* Profile Header */}
        <View
          style={[
            styles.profileHeader,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.95)' : '#ffffff',
              borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.24)' : 'rgba(34, 197, 94, 0.2)',
            },
          ]}
        >
          <View
            style={[
              styles.headerGlow,
              { backgroundColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.24)' },
            ]}
          />
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.45)' : 'rgba(34, 197, 94, 0.3)' }]}>
              <Text style={styles.avatarText}>O</Text>
            </View>
            <View style={styles.avatarGlow} />
          </View>
          <Text style={[styles.profileName, { color: colors.text.primary }]}>Onkar</Text>
          <Text style={[styles.profileSubtitle, { color: colors.text.secondary }]}>Living vegan and helping others start</Text>
          <TouchableOpacity style={styles.editButton}>
            <Ionicons name="create-outline" size={16} color={colors.primaryText} />
            <Text style={[styles.editButtonText, { color: colors.primaryText }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Impact Stats - 2x2 Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Your Positive Impact</Text>
          <View style={styles.impactStatsGrid}>
            {impactStats.map((stat) => (
              <ImpactStatCard key={stat.id} stat={stat} />
            ))}
          </View>
        </View>

        {/* Achievement Badges */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Achievements</Text>
          <View style={styles.achievementsList}>
            {achievements.map((achievement) => (
              <AchievementBadge key={achievement.id} achievement={achievement} />
            ))}
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Settings</Text>
          
          <View style={styles.settingsList}>
            <View
              style={[
                styles.settingItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.16)',
                },
              ]}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="notifications-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.settingText, { color: colors.text.primary }]}>Notifications</Text>
              </View>
              <TouchableOpacity
                style={styles.switch}
                onPress={() => setNotifications(!notifications)}
              >
                <View style={[
                  styles.switchTrack,
                  { backgroundColor: notifications ? '#22C55E' : '#374151' }
                ]}>
                  <View style={[
                    styles.switchThumb,
                    { 
                      backgroundColor: '#ffffff',
                      transform: [{ translateX: notifications ? 20 : 0 }]
                    }
                  ]} />
                </View>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.settingItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.16)',
                },
              ]}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="moon-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.settingText, { color: colors.text.primary }]}>Theme Mode</Text>
              </View>
              <TouchableOpacity
                style={styles.switch}
                onPress={toggleThemeMode}
              >
                <View style={[
                  styles.switchTrack,
                  { backgroundColor: isDark ? '#22C55E' : '#374151' }
                ]}>
                  <View style={[
                    styles.switchThumb,
                    { 
                      backgroundColor: '#ffffff',
                      transform: [{ translateX: isDark ? 20 : 0 }]
                    }
                  ]} />
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.settingItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.16)',
                },
              ]}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="desktop-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.settingText, { color: colors.text.primary }]}>
                  Current: {mode === 'system' ? 'System' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.muted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.settingItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.16)',
                },
              ]}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="settings-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.settingText, { color: colors.text.primary }]}>App Settings</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.muted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.settingItem,
                {
                  backgroundColor: colors.surface,
                  borderColor: effectiveMode === 'dark' ? 'rgba(74, 222, 128, 0.16)' : 'rgba(22, 163, 74, 0.16)',
                },
              ]}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="information-circle-outline" size={20} color={colors.text.secondary} />
                <Text style={[styles.settingText, { color: colors.text.primary }]}>About App</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.muted} />
            </TouchableOpacity>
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
  profileHeader: {
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 30,
    borderWidth: 1,
    borderRadius: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  headerGlow: {
    position: 'absolute',
    top: -90,
    right: -30,
    width: 190,
    height: 190,
    borderRadius: 95,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#ffffff',
  },
  avatarGlow: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 58,
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    zIndex: -1,
  },
  profileName: {
    fontSize: 34,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 15,
    marginBottom: 18,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22C55E',
  },
  section: {
    marginBottom: 30,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 14,
  },
  // 2x2 Stats Grid
  impactStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  impactStatCard: {
    width: (screenWidth - 40) / 2, // 2 columns with tighter side padding
    height: 126,
    borderRadius: 22,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 7,
    overflow: 'hidden',
  },
  statTouchable: {
    flex: 1,
  },
  statGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  statContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  statIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    textAlign: 'center',
  },
  statGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  // Achievement Badges
  achievementsList: {
    gap: 14,
  },
  achievementBadge: {
    borderRadius: 22,
    backgroundColor: '#161B16',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  badgeTouchable: {
    padding: 18,
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  badgeIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  checkCircle: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0B0F0C',
  },
  badgeText: {
    flex: 1,
  },
  badgeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 14,
    color: '#9ca3af',
    lineHeight: 20,
    marginBottom: 8,
  },
  progressContainer: {
    gap: 6,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(156, 163, 175, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
  },
  // Settings
  settingsList: {
    gap: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#161B16',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.14)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f9fafb',
  },
  switch: {
    width: 44,
    height: 24,
  },
  switchTrack: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    position: 'relative',
  },
  switchThumb: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
