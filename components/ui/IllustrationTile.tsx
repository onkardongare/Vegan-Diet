import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type MCIName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const SYMBOL_TO_ICON: Record<string, MCIName> = {
  '🍝': 'pasta',
  '🥗': 'bowl-mix',
  '🌮': 'taco',
  '🥝': 'food-apple',
  '🍛': 'food-variant',
  '🌾': 'barley',
  '🍔': 'hamburger',
  '🍫': 'cookie',
  '🍲': 'pot-steam',
  '🥦': 'sprout',
};

interface IllustrationTileProps {
  symbol: string;
  icon?: MCIName;
  style: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export function IllustrationTile({ symbol, icon, style, children }: IllustrationTileProps) {
  const resolvedIcon: MCIName = icon ?? SYMBOL_TO_ICON[symbol] ?? 'silverware-fork-knife';

  return (
    <LinearGradient
      colors={['#DCFCE7', '#86EFAC', '#15803D']}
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
          <MaterialCommunityIcons name={resolvedIcon} size={30} color="#166534" />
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
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(255, 255, 255, 0.98)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});
