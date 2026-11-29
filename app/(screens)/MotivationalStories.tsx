import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';
import { MOTIVATIONAL_STORIES } from '../../data/motivationalStoriesData';

export default function MotivationalStoriesScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  const storyCardWidth = Math.min(screenWidth - 40, 300);
  const storyCardSpacing = 16;
  const storySideInset = Math.max(16, (screenWidth - storyCardWidth) / 2);
  const storySnapInterval = storyCardWidth + storyCardSpacing;

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}
    >
      <Navbar title="30-Second Stories" variant="screen" leadingAction="back" onLeadingPress={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.94)' : '#ffffff',
              borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.14)',
            },
          ]}
        >
          <Text style={[styles.heroEyebrow, { color: '#22C55E' }]}>Micro-stories, not lectures</Text>
          <Text style={[styles.heroTitle, { color: colors.text.primary }]}>
            Fast reality checks designed to be understood in one glance.
          </Text>
          <Text style={[styles.heroCopy, { color: colors.text.secondary }]}>
            Swipe through the cards like short-form stories. Each one connects a familiar product to the system behind it.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Swipe Stories</Text>
          <ScrollView
            horizontal
            nestedScrollEnabled
            decelerationRate="fast"
            snapToInterval={storySnapInterval}
            snapToAlignment="center"
            disableIntervalMomentum
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.storyRail,
              {
                paddingLeft: storySideInset,
                paddingRight: storySideInset,
              },
            ]}
          >
            {MOTIVATIONAL_STORIES.map((story) => (
              <View
                key={story.id}
                style={[
                  styles.storyCard,
                  {
                    width: storyCardWidth,
                    backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.98)' : '#ffffff',
                    borderColor: `${story.accent}33`,
                  },
                ]}
              >
                <View style={[styles.storyAccent, { backgroundColor: `${story.accent}20` }]}>
                  <Text style={styles.storyEmoji}>{story.emoji}</Text>
                  <Text style={[styles.storyTag, { color: story.accent }]}>30-second reality check</Text>
                </View>
                <Text style={[styles.storyTitle, { color: colors.text.primary }]}>{story.title}</Text>
                <Text style={[styles.storyHook, { color: colors.text.primary }]}>{story.hook}</Text>
                <Text style={[styles.storyBody, { color: colors.text.secondary }]}>{story.body}</Text>
                <View style={[styles.storyFooterWrap, { borderTopColor: effectiveMode === 'dark' ? 'rgba(148, 163, 184, 0.16)' : '#E2E8F0' }]}>
                  <Text style={[styles.storyFooter, { color: colors.text.secondary }]}>{story.footer}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Story Alerts</Text>
          {MOTIVATIONAL_STORIES.slice(0, 3).map((story) => (
            <View
              key={`${story.id}-notification`}
              style={[
                styles.notificationCard,
                {
                  backgroundColor: effectiveMode === 'dark' ? 'rgba(18, 24, 19, 0.96)' : '#ffffff',
                  borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.14)' : '#E2E8F0',
                },
              ]}
            >
              <View style={[styles.notificationDot, { backgroundColor: story.accent }]} />
              <View style={styles.notificationText}>
                <Text style={[styles.notificationTitle, { color: colors.text.primary }]}>{story.title}</Text>
                <Text style={[styles.notificationBody, { color: colors.text.secondary }]} numberOfLines={2}>
                  {story.hook}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.text.muted} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800',
    marginBottom: 10,
  },
  heroCopy: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  storyRail: {
    paddingVertical: 2,
  },
  storyCard: {
    minHeight: 360,
    borderRadius: 28,
    borderWidth: 1,
    padding: 18,
    marginRight: 16,
    justifyContent: 'space-between',
  },
  storyAccent: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storyEmoji: {
    fontSize: 20,
  },
  storyTag: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  storyTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
  storyHook: {
    fontSize: 18,
    lineHeight: 27,
    fontWeight: '700',
    marginBottom: 12,
  },
  storyBody: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '500',
    flex: 1,
  },
  storyFooterWrap: {
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 16,
  },
  storyFooter: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  notificationCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  notificationBody: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
});
