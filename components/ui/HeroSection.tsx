import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSidebar } from '../../components/ui/SidebarProvider';
import { useThemeColors } from '../../hooks/useThemeColors';

interface HeroSectionProps {
  effectiveMode: 'light' | 'dark';
  onScanPress: () => void;
  onThemeToggle: () => void;
}

export function HeroSection({ effectiveMode, onScanPress, onThemeToggle }: HeroSectionProps) {
  const { colors } = useThemeColors();
  const { openSidebar } = useSidebar();

  return (
    <View style={styles.heroSection}>
      <View style={styles.heroGlow} />
      <View style={styles.heroContent}>
        <Text style={[styles.greeting, { color: colors.text.primary }]}>Hello, Onkar</Text>
        <Text style={[styles.motivation, { color: colors.text.secondary }]}>
          Build healthy habits and inspire others, one meal at a time.
        </Text>
        <View style={styles.streakChip}>
          <Text style={styles.streakIcon}>12 Day Momentum</Text>
        </View>
      </View>
      
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topBarBtn} activeOpacity={0.8} onPress={openSidebar}>
          <Ionicons name="menu-outline" size={20} color={effectiveMode === 'dark' ? '#d1fae5' : '#166534'} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.topBarBtn} activeOpacity={0.85} onPress={onScanPress}>
          <Ionicons
            name="scan-outline"
            size={18}
            color={effectiveMode === 'dark' ? '#d1fae5' : '#166534'}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.topBarBtn} activeOpacity={0.8} onPress={onThemeToggle}>
          <Ionicons
            name={effectiveMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
            size={18}
            color={effectiveMode === 'dark' ? '#facc15' : '#166534'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    marginHorizontal: 12,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 20,
    paddingHorizontal: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 32,
    marginBottom: 8,
  },
  motivation: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 16,
  },
  streakChip: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  streakIcon: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16a34a',
  },
  topBar: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  topBarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
