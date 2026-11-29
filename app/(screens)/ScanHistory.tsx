import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { mealFonts, mealRadius, mealSpace } from '../../constants/mealStyle';
import { useThemeColors } from '../../hooks/useThemeColors';
import type { AppDispatch, RootState } from '../../store';
import {
  clearPhotoHistory, getPhotoUri, loadPhotoHistory, PHOTO_LIMIT, savePhoto, type PhotoEntry,
} from '../../store/slices/scanHistorySlice';

function PhotoCard({ photo }: { photo: PhotoEntry }) {
  const { colors } = useThemeColors();
  const [unavailable, setUnavailable] = useState(false);
  const uri = getPhotoUri(photo.uri);
  const timestamp = new Date(photo.createdAt);
  const label = Number.isNaN(timestamp.getTime()) ? 'Date unavailable' : timestamp.toLocaleString();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {uri && !unavailable ? (
        <Image accessibilityLabel={`Photo from ${label}`} source={{ uri }} resizeMode="contain" style={styles.photo}
          onError={() => setUnavailable(true)} />
      ) : (
        <Text style={[styles.unavailable, { color: colors.text.secondary }]}>This photo is unavailable on this device.</Text>
      )}
      <Text style={[styles.date, { color: colors.text.secondary }]}>{label}</Text>
    </View>
  );
}

export default function PhotoHistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { colors } = useThemeColors();
  const { items, status } = useSelector((state: RootState) => state.scanHistory);
  const [busy, setBusy] = useState(false);
  const active = useRef(false);

  useEffect(() => { dispatch(loadPhotoHistory()); }, [dispatch]);

  async function takePhoto() {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Camera access is off', permission.canAskAgain
          ? 'Allow camera access when you want to take a photo.'
          : 'To take a photo, allow camera access for this app in device settings.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (result.canceled) return;
      const uri = result.assets[0]?.uri;
      if (!uri) throw new Error('Missing camera image');
      await dispatch(savePhoto(uri)).unwrap();
    } catch {
      Alert.alert('Couldn’t save a photo', 'Check that your camera is available and your device has free storage, then try again.');
    } finally {
      active.current = false;
      setBusy(false);
    }
  }

  function confirmClear() {
    Alert.alert('Clear photo history?', 'Remove these photos from the app on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear history', style: 'destructive', onPress: async () => {
        if (active.current) return;
        active.current = true;
        setBusy(true);
        try {
          await dispatch(clearPhotoHistory()).unwrap();
        } catch {
          Alert.alert('Couldn’t clear photo history', 'Please try again.');
        } finally {
          active.current = false;
          setBusy(false);
        }
      } },
    ]);
  }

  const ready = status === 'ready';
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{
        title: 'Photo history', headerShown: true, headerBackVisible: false,
        headerLeft: () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" style={styles.headerButton}
            onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/profile')}>
            <Ionicons name="arrow-back" size={20} color={colors.action} />
          </Pressable>
        ),
      }} />
      <FlatList data={items} keyExtractor={item => item.id} renderItem={({item}) => <PhotoCard photo={item} />}
        contentContainerStyle={styles.content} ListHeaderComponent={
          <View style={styles.controls}>
            <Text style={[styles.description, { color: colors.text.secondary }]}>
              Keep your latest {PHOTO_LIMIT} photos on this device for viewing only. To find recipes by ingredient, type its name in Find.
            </Text>
            <Pressable accessibilityRole="button" disabled={!ready || busy} onPress={takePhoto}
              style={[styles.take, { backgroundColor: colors.action, opacity: ready && !busy ? 1 : 0.5 }]}>
              <Ionicons name="camera-outline" size={20} color={colors.onAction} />
              <Text style={[styles.buttonLabel, { color: colors.onAction }]}>Take photo</Text>
            </Pressable>
            {status === 'error' && (
              <View>
                <Text accessibilityRole="alert" style={[styles.description, { color: colors.text.primary }]}>Couldn’t read photo history.</Text>
                <Pressable accessibilityRole="button" style={styles.textButton} onPress={() => dispatch(loadPhotoHistory())}>
                  <Text style={[styles.buttonLabel, { color: colors.action }]}>Retry</Text>
                </Pressable>
              </View>
            )}
            {ready && items.length > 0 && (
              <Pressable accessibilityRole="button" disabled={busy} style={styles.textButton} onPress={confirmClear}>
                <Text style={[styles.buttonLabel, { color: colors.action }]}>Clear history</Text>
              </Pressable>
            )}
          </View>
        } ListEmptyComponent={status === 'error' ? null : (
          <Text style={[styles.description, { color: colors.text.secondary }]}>{ready ? 'No photos yet.' : 'Opening photo history…'}</Text>
        )} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: mealSpace.lg, gap: mealSpace.lg },
  controls: { gap: mealSpace.sm },
  description: { fontFamily: mealFonts.regular, fontSize: 16, lineHeight: 23 },
  headerButton: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  take: { alignSelf: 'flex-start', minHeight: 46, paddingHorizontal: mealSpace.lg, flexDirection: 'row',
    alignItems: 'center', gap: mealSpace.sm, borderRadius: mealRadius.control },
  buttonLabel: { fontFamily: mealFonts.semibold, fontSize: 16 },
  textButton: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  card: { borderRadius: mealRadius.card, borderWidth: 1, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 1.45 },
  unavailable: { fontFamily: mealFonts.regular, fontSize: 15, padding: mealSpace.lg },
  date: { fontFamily: mealFonts.regular, fontSize: 14, padding: mealSpace.md },
});
