import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

interface IllustrationTileProps {
  symbol: string;
  style: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export function IllustrationTile({ symbol, style, children }: IllustrationTileProps) {
  return (
    <LinearGradient
      colors={['#DBE9C3', '#89B391', '#47786D']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.tile, style]}
    >
      <View
        style={styles.center}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.medallion}>
          <Text allowFontScaling={false} style={styles.symbol}>{symbol}</Text>
        </View>
      </View>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tile: { overflow: 'hidden' },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  medallion: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F4DF',
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },
  symbol: { fontSize: 34, textAlign: 'center' },
});
