import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';

type EffectiveMode = 'light' | 'dark';
type PercentString = `${number}%`;

type StarSpec = {
  left: PercentString;
  top: number;
  size: number;
  duration: number;
  delay: number;
  symbol?: '★' | '✦' | '✧';
};

type AmbientBackgroundProps = {
  effectiveMode: EffectiveMode;
  starSpecs?: StarSpec[];
};


const DEFAULT_STAR_SPECS: StarSpec[] = [
  { left: '8%', top: 120, size: 16, duration: 8000, delay: 0, symbol: '★' },
  { left: '24%', top: 170, size: 13, duration: 8400, delay: 900, symbol: '✧' },
  { left: '38%', top: 110, size: 16, duration: 9800, delay: 1400, symbol: '✦' },
  { left: '56%', top: 200, size: 13, duration: 8800, delay: 500, symbol: '★' },
  { left: '72%', top: 150, size: 14, duration: 8600, delay: 700, symbol: '✧' },
  { left: '88%', top: 230, size: 13, duration: 9100, delay: 1200, symbol: '✦' },
  { left: '16%', top: 610, size: 13, duration: 8300, delay: 350, symbol: '★' },
  { left: '44%', top: 700, size: 15, duration: 8700, delay: 1500, symbol: '✧' },
  { left: '68%', top: 820, size: 13, duration: 9200, delay: 600, symbol: '✦' },
  { left: '86%', top: 900, size: 16, duration: 8900, delay: 980, symbol: '★' },
];

export function AmbientBackground({
  effectiveMode,
  starSpecs = DEFAULT_STAR_SPECS,
}: AmbientBackgroundProps) {
  const starFall = React.useMemo(() => starSpecs.map(() => new Animated.Value(0)), [starSpecs]);

  React.useEffect(() => {
    const starAnimations = starFall.map((value: Animated.Value, index: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(starSpecs[index].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: starSpecs[index].duration,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      )
    );

    const animations = effectiveMode === 'dark' ? starAnimations : [];
    animations.forEach((animation) => animation.start());

    return () => {
      animations.forEach((animation) => animation.stop());
    };
  }, [effectiveMode, starFall, starSpecs]);

  return (
    <View pointerEvents="none" style={styles.ambientLayer}>
      {effectiveMode === 'dark' ? (
        <>
          <LinearGradient
            colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.nightGlow}
          />
          {starSpecs.map((star, index) => (
            <Animated.Text
              key={`star-${index}`}
              style={[
                styles.star,
                {
                  left: star.left,
                  top: star.top,
                  fontSize: star.size,
                  opacity: 0.7,
                  transform: [
                    {
                      translateY: starFall[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [-16, 64],
                      }),
                    },
                    {
                      translateX: starFall[index].interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0, 14, -12],
                      }),
                    },
                    {
                      rotate: starFall[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg'],
                      }),
                    },
                  ],
                },
              ]}
            >
              {star.symbol ?? '★'}
            </Animated.Text>
          ))}
        </>
      ) : (
        <>
          <LinearGradient
            colors={['rgba(34,197,94,0.12)', 'rgba(132,204,22,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.dayGlow}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ambientLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  dayGlow: {
    position: 'absolute',
    top: 40,
    left: -20,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  nightGlow: {
    position: 'absolute',
    top: 40,
    right: -10,
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  fallingLeaf: {
    position: 'absolute',
    color: '#16A34A',
    textShadowColor: 'rgba(187, 247, 208, 0.95)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  star: {
    position: 'absolute',
    color: '#ffffff',
    textShadowColor: 'rgba(255,255,255,0.95)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
});
