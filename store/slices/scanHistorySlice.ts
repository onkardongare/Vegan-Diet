import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as FileSystem from 'expo-file-system/legacy';
import { generateId } from '../../utils/id';

export type ScanMode = 'barcode' | 'meal' | 'ingredients';

export type PhotoEntry = {
  id: string;
  uri: string;
  createdAt: string;
  mode?: ScanMode; // Older records can carry a capture category.
};

const STORAGE_KEY = 'scan-history';
export const PHOTO_LIMIT = 20;
const PHOTO_DIRECTORY = 'photo-history/';
const OWNED_PATH = /^photo-history\/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.(?:jpe?g|png|heic|heif|webp)$/i;

export function getPhotoUri(uri: string) {
  if (OWNED_PATH.test(uri)) {
    return FileSystem.documentDirectory ? FileSystem.documentDirectory + uri : null;
  }
  return /^(file|content):\/\//.test(uri) ? uri : null;
}

async function readHistory(): Promise<PhotoEntry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  const items: unknown = JSON.parse(raw);
  if (!Array.isArray(items) || !items.every(item => item && typeof item.id === 'string'
    && typeof item.uri === 'string' && typeof item.createdAt === 'string')) {
    throw new Error('Invalid photo history');
  }
  return items;
}

// Serialize read-modify-write operations, including a reload after returning to this screen.
let pending = Promise.resolve();
function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const result = pending.then(work);
  pending = result.then(() => {}, () => {});
  return result;
}

async function deleteOwnedFiles(uris: string[]) {
  await Promise.all(uris.map(async uri => {
    if (FileSystem.documentDirectory && OWNED_PATH.test(uri)) {
      await FileSystem.deleteAsync(FileSystem.documentDirectory + uri, { idempotent: true }).catch(() => {});
    }
  }));
}

export const loadPhotoHistory = createAsyncThunk('scanHistory/load', () => inOrder(readHistory));

export const savePhoto = createAsyncThunk('scanHistory/add', (source: string) => inOrder(async () => {
  const previous = await readHistory();
  const root = FileSystem.documentDirectory;
  if (!root) throw new Error('Photo storage is unavailable');
  const id = generateId();
  const extension = source.match(/\.(jpe?g|png|heic|heif|webp)$/i)?.[1].toLowerCase() ?? 'jpg';
  const uri = PHOTO_DIRECTORY + id + '.' + extension;
  const entry: PhotoEntry = { id, uri, createdAt: new Date().toISOString() };
  const history = [entry, ...previous].slice(0, PHOTO_LIMIT);
  await FileSystem.makeDirectoryAsync(root + PHOTO_DIRECTORY, { intermediates: true });
  try {
    await FileSystem.copyAsync({ from: source, to: root + uri });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    await deleteOwnedFiles([uri]);
    throw error;
  }
  const retained = new Set(history.map(item => item.uri));
  await deleteOwnedFiles(previous.slice(PHOTO_LIMIT - 1).map(item => item.uri).filter(path => !retained.has(path)));
  return history;
}));

export const clearPhotoHistory = createAsyncThunk('scanHistory/clear', () => inOrder(async () => {
  const previous = await readHistory();
  await AsyncStorage.removeItem(STORAGE_KEY);
  await deleteOwnedFiles(previous.map(item => item.uri));
}));

type HistoryState = { items: PhotoEntry[]; status: 'idle' | 'loading' | 'ready' | 'error' };
const initialState: HistoryState = { items: [], status: 'idle' };

const photoHistorySlice = createSlice({
  name: 'scanHistory',
  initialState,
  reducers: {},
  extraReducers: builder => builder
    .addCase(loadPhotoHistory.pending, state => { state.status = 'loading'; })
    .addCase(loadPhotoHistory.fulfilled, (state, { payload }) => {
      state.items = payload;
      state.status = 'ready';
    })
    .addCase(loadPhotoHistory.rejected, state => { state.status = 'error'; })
    .addCase(savePhoto.fulfilled, (state, { payload }) => {
      state.items = payload;
      state.status = 'ready';
    })
    .addCase(clearPhotoHistory.fulfilled, state => {
      state.items = [];
      state.status = 'ready';
    }),
});

export default photoHistorySlice.reducer;
