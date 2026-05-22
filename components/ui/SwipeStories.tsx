import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { MOTIVATIONAL_STORIES } from '../../app/(screens)/motivationalStoriesData';
import { useThemeColors } from '../../hooks/useThemeColors';

interface SwipeStoriesProps {
  effectiveMode: 'light' | 'dark';
}

export function SwipeStories({ effectiveMode }: SwipeStoriesProps) {
  const { colors } = useThemeColors();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;

  // 📐 Layout Config
  const CARD_WIDTH = width * 0.75; // Adjusted slightly for better peek/stack balance
  const GAP = 12;
  const SNAP_INTERVAL = CARD_WIDTH + GAP;
  
  // ⬇️ Reduced from 54 to 28 for less starting space
  const LEFT_PADDING = 28; 
  const STACK_VISIBLE_EDGE = 20; 

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          Daily Stories
        </Text>
        <TouchableOpacity onPress={() => router.push('/(screens)/MotivationalStories')}>
          <Text style={styles.link}>View All</Text>
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={SNAP_INTERVAL}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        scrollEventThrottle={16}
        contentContainerStyle={{ 
          paddingLeft: LEFT_PADDING,
          paddingRight: width - CARD_WIDTH - LEFT_PADDING,
          paddingVertical: 15
        }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
      >
        {MOTIVATIONAL_STORIES.map((story, index) => {
          const position = index * SNAP_INTERVAL;

          // Infinite Stack pinning
          const translateX = scrollX.interpolate({
            inputRange: [position, position + SNAP_INTERVAL],
            outputRange: [0, SNAP_INTERVAL - STACK_VISIBLE_EDGE],
            extrapolateLeft: 'clamp',
            extrapolateRight: 'extend', 
          });

          // Large scale (0.96) for back cards
          const scale = scrollX.interpolate({
            inputRange: [position, position + SNAP_INTERVAL],
            outputRange: [1, 0.96],
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp', 
          });

          const opacity = scrollX.interpolate({
            inputRange: [position, position + SNAP_INTERVAL],
            outputRange: [1, 0.92],
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <Animated.View
              key={story.id}
              style={{
                width: CARD_WIDTH,
                marginRight: GAP,
                zIndex: index, 
                transform: [{ translateX }, { scale }],
                opacity,
              }}
            >
              <TouchableOpacity
                activeOpacity={0.95}
                onPress={() => router.push('/(screens)/MotivationalStories')}
                style={[
                  styles.card,
                  {
                    backgroundColor: effectiveMode === 'dark' ? '#161B16' : '#FFFFFF',
                    borderColor: effectiveMode === 'dark' ? '#2A2E2A' : '#F0F0F0',
                    shadowColor: '#000',
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.badge, { backgroundColor: `${story.accent}20` }]}>
                    <Text style={styles.emoji}>{story.emoji}</Text>
                  </View>
                  <Text style={[styles.tag, { color: story.accent }]}>
                    Story {index + 1}
                  </Text>
                </View>

                <View>
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                    {story.title}
                  </Text>
                  <Text 
                    style={[styles.cardText, { color: colors.text.secondary }]} 
                    numberOfLines={4}
                  >
                    {story.hook} {story.body}
                  </Text>
                </View>

                <View style={styles.footerLineWrapper}>
                   <View style={[styles.footerLine, { backgroundColor: story.accent }]} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  link: {
    fontSize: 14,
    color: '#22C55E',
    fontWeight: '700',
  },
  card: {
    height: 270,
    borderRadius: 35,
    borderWidth: 1,
    padding: 24,
    justifyContent: 'space-between',
    shadowOffset: { width: -3, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    padding: 8,
    borderRadius: 12,
  },
  emoji: {
    fontSize: 22,
  },
  tag: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.6,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    lineHeight: 26,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
  },
  footerLineWrapper: {
    marginTop: 10,
  },
  footerLine: {
    width: 45,
    height: 6,
    borderRadius: 10,
  },
});