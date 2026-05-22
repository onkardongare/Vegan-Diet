import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Navbar } from '../../components/ui';
import { useThemeColors } from '../../hooks/useThemeColors';
import type { AppDispatch, RootState } from '../../store';
import { clearScanHistory, loadScanHistory, type ScanHistoryItem } from '../../store/slices/scanHistorySlice';

function formatScanMode(mode: ScanHistoryItem['mode']) {
  if (mode === 'barcode') return 'Barcode';
  if (mode === 'meal') return 'Meal';
  return 'Ingredients';
}

function formatScanTime(value: string) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getScanMeta(mode: ScanHistoryItem['mode']) {
  if (mode === 'barcode') {
    return { icon: 'barcode-outline' as const, accent: '#0ea5e9', note: 'Packaged product lookup capture' };
  }
  if (mode === 'meal') {
    return { icon: 'restaurant-outline' as const, accent: '#f59e0b', note: 'Meal recognition capture' };
  }
  return { icon: 'list-outline' as const, accent: '#22C55E', note: 'Ingredients label capture' };
}

export default function ScanHistoryScreen() {
  const { colors, effectiveMode } = useThemeColors();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0);
  const history = useSelector((state: RootState) => state.scanHistory.items);
  const barcodeCount = history.filter((item) => item.mode === 'barcode').length;
  const mealCount = history.filter((item) => item.mode === 'meal').length;
  const ingredientsCount = history.filter((item) => item.mode === 'ingredients').length;

  React.useEffect(() => {
    dispatch(loadScanHistory());
  }, [dispatch]);

  const handleClearHistory = () => {
    Alert.alert('Clear scan history', 'Remove all saved scan records?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await dispatch(clearScanHistory()).unwrap();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}>
      <Navbar
        title="Scan History"
        iconName="trash-outline"
        onIconPress={handleClearHistory}
        variant="screen"
        leadingAction="back"
        onLeadingPress={() => router.back()}
      />

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={history.length === 0 ? styles.emptyList : styles.list}
        ListHeaderComponent={
          history.length > 0 ? (
            <View style={styles.summaryRow}>
              <View style={[styles.summaryCard, { backgroundColor: 'rgba(14, 165, 233, 0.1)' }]}>
                <Ionicons name="barcode-outline" size={18} color="#0ea5e9" />
                <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{barcodeCount}</Text>
                <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Barcode</Text>
              </View>
              <View style={[styles.summaryCard, { backgroundColor: 'rgba(245, 158, 11, 0.12)' }]}>
                <Ionicons name="restaurant-outline" size={18} color="#f59e0b" />
                <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{mealCount}</Text>
                <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Meals</Text>
              </View>
              <View style={[styles.summaryCard, { backgroundColor: 'rgba(34, 197, 94, 0.12)' }]}>
                <Ionicons name="list-outline" size={18} color="#22C55E" />
                <Text style={[styles.summaryValue, { color: colors.text.primary }]}>{ingredientsCount}</Text>
                <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>Ingredients</Text>
              </View>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const meta = getScanMeta(item.mode);

          return (
            <View
              style={[
                styles.historyCard,
                {
                  backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.94)' : '#ffffff',
                  borderColor: effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.14)',
                },
              ]}
            >
              <View style={styles.historyTopRow}>
                <View style={styles.historyBadge}>
                  <Ionicons name={meta.icon} size={14} color={meta.accent} />
                  <Text style={[styles.historyBadgeText, { color: meta.accent }]}>{formatScanMode(item.mode)}</Text>
                </View>
                <Text style={[styles.historyTime, { color: colors.text.secondary }]}>{formatScanTime(item.createdAt)}</Text>
              </View>
              <View style={styles.historyBody}>
                <Image source={{ uri: item.uri }} style={styles.historyThumb} />
                <View style={styles.historyTextBlock}>
                  <Text style={[styles.historyTitle, { color: colors.text.primary }]}>{formatScanMode(item.mode)} Scan</Text>
                  <Text style={[styles.historyNote, { color: colors.text.secondary }]}>{meta.note}</Text>
                  <Text style={[styles.historyUri, { color: colors.text.primary }]} numberOfLines={2}>{item.uri}</Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="time-outline" size={28} color="#22C55E" />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>No scans yet</Text>
            <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
              Scan a barcode, meal, or ingredients from the home screen and it will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 12, paddingBottom: 24, gap: 10 },
  emptyList: { flexGrow: 1, paddingHorizontal: 12, paddingBottom: 24 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  summaryCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  summaryValue: { fontSize: 22, fontWeight: '800', marginTop: 6, marginBottom: 2 },
  summaryLabel: { fontSize: 12, fontWeight: '600' },
  historyCard: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  historyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  historyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  historyBadgeText: { fontSize: 12, fontWeight: '700' },
  historyTime: { fontSize: 12, fontWeight: '600' },
  historyBody: { flexDirection: 'row', gap: 12 },
  historyThumb: {
    width: 78,
    height: 78,
    borderRadius: 16,
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
  },
  historyTextBlock: { flex: 1 },
  historyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  historyNote: { fontSize: 12, lineHeight: 17, marginBottom: 8, fontWeight: '500' },
  historyUri: { fontSize: 13, lineHeight: 19, fontWeight: '500' },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  emptyText: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
