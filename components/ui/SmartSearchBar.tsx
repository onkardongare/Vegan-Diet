import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface SearchChip {
  id: string;
  label: string;
}

interface SmartSearchBarProps {
  onSearch: (query: string) => void;
  onChipSelect: (chipId: string) => void;
  selectedChip?: string;
}

const searchChips: SearchChip[] = [
  { id: 'all', label: 'All' },
  { id: 'protein', label: 'High Protein' },
  { id: 'quick', label: 'Quick Meals' },
  { id: 'indian', label: 'Indian' },
  { id: 'budget', label: 'Budget' },
];

export function SmartSearchBar({ onSearch, onChipSelect, selectedChip = 'all' }: SmartSearchBarProps) {
  const { colors, effectiveMode } = useThemeColors();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const isDark = effectiveMode === 'dark';
  const hasActiveFilter = selectedChip !== 'all';
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    glowLoop.start();
    
    return () => {
      glowLoop.stop();
    };
  }, [glowAnim]);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1.0],
  });

  const haloOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 0.35],
  });

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    onSearch(text);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    onSearch('');
  };

  return (
    <View
      style={[
        styles.searchSection,
        {
          backgroundColor: colors.background,
          borderBottomColor: isDark ? 'rgba(42, 52, 40, 0.9)' : 'rgba(229, 231, 235, 0.9)',
        },
      ]}
    >
      <View style={styles.searchRow}>
        <View style={styles.searchShell}>
          <Animated.View
            style={[
              styles.searchHalo,
              {
                borderColor: isDark ? 'rgba(96, 165, 250, 0.6)' : 'rgba(59, 130, 246, 0.5)',
                shadowColor: '#3B82F6',
                opacity: haloOpacity,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.searchGlowBorder,
              {
                borderColor: isDark ? 'rgba(96, 165, 250, 0.8)' : 'rgba(59, 130, 246, 0.7)',
                opacity: glowOpacity,
              },
            ]}
          />
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: isDark ? 'rgba(22, 27, 22, 0.92)' : 'rgba(255, 255, 255, 0.96)',
                borderColor: isDark ? 'rgba(96, 165, 250, 0.42)' : 'rgba(59, 130, 246, 0.3)',
                shadowColor: isDark ? '#000000' : '#166534',
                borderWidth: 2,
              },
            ]}
          >
            <View
              style={[
                styles.searchIconWrap,
                {
                  backgroundColor: isDark ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.12)',
                  borderWidth: 0.5,
                  borderColor: isDark ? 'rgba(34, 197, 94, 0.3)' : 'rgba(34, 197, 94, 0.2)',
                },
              ]}
            >
              <Ionicons name="search-outline" size={18} color={colors.primaryText} />
            </View>
            <TextInput
              style={[styles.searchInput, { color: colors.text.primary }]}
              placeholder="Search meals, ingredients..."
              placeholderTextColor={colors.text.muted}
              value={searchQuery}
              onChangeText={handleSearchChange}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity
                style={[
                  styles.searchButton,
                  {
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
                    borderColor: 'transparent',
                  },
                ]}
                onPress={handleClearSearch}
                accessibilityLabel="Clear search"
              >
                <Ionicons name="close" size={17} color={colors.text.secondary} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        
        {/* Filter Toggle Button */}
        <TouchableOpacity
          style={[
            styles.inlineFilterButton,
            {
              backgroundColor: hasActiveFilter
                ? isDark
                  ? 'rgba(34, 197, 94, 0.22)'
                  : 'rgba(22, 163, 74, 0.14)'
                : isDark
                  ? 'rgba(22, 27, 22, 0.9)'
                  : 'rgba(255, 255, 255, 0.96)',
              borderColor: hasActiveFilter
                ? colors.primary
                : isDark
                  ? 'rgba(255, 255, 255, 0.14)'
                  : 'rgba(17, 24, 39, 0.1)',
              shadowColor: '#000000',
            },
          ]}
          onPress={() => setShowFilters((prev) => !prev)}
          activeOpacity={0.82}
          accessibilityLabel="Toggle filter chips"
        >
          <Ionicons
            name={hasActiveFilter ? 'options' : 'funnel-outline'}
            size={20}
            color={hasActiveFilter ? colors.primaryText : colors.text.primary}
          />
        </TouchableOpacity>
      </View>

      {showFilters ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {searchChips.map((chip) => {
            const active = selectedChip === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                onPress={() => onChipSelect(chip.id)}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? '#16A34A'
                      : isDark
                        ? 'rgba(255, 255, 255, 0.06)'
                        : '#FFFFFF',
                    borderColor: active
                      ? '#16A34A'
                      : isDark
                        ? 'rgba(255, 255, 255, 0.12)'
                        : '#E5E7EB',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : colors.text.secondary },
                  ]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchSection: {
    marginTop: 0,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchShell: {
    position: 'relative',
    flex: 1,
  },
  searchHalo: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1.0,
    shadowRadius: 16,
    elevation: 12,
  },
  searchGlowBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    backdropFilter: 'blur(20px)',
  },
  searchIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  searchButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  filterButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  filterContainer: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  standaloneFilterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inlineFilterButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  chipsScroll: {
    paddingTop: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
