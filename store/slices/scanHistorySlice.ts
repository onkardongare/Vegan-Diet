import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type ScanMode = 'barcode' | 'meal' | 'ingredients';

export type ScanHistoryItem = {
  id: string;
  mode: ScanMode;
  uri: string;
  createdAt: string;
};

type ScanHistoryState = {
  items: ScanHistoryItem[];
  loading: boolean;
};

const STORAGE_KEY = 'scan-history';
const MAX_HISTORY_ITEMS = 20;

const initialState: ScanHistoryState = {
  items: [],
  loading: false,
};

async function readScanHistory() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw) as ScanHistoryItem[];
  return Array.isArray(parsed) ? parsed : [];
}

export const loadScanHistory = createAsyncThunk('scanHistory/load', async () => {
  return readScanHistory();
});

export const addScanHistoryEntry = createAsyncThunk(
  'scanHistory/add',
  async ({ mode, uri }: { mode: ScanMode; uri: string }) => {
    const history = await readScanHistory();
    const nextItem: ScanHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mode,
      uri,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [nextItem, ...history].slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
    return nextHistory;
  }
);

export const clearScanHistory = createAsyncThunk('scanHistory/clear', async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
  return [];
});

const scanHistorySlice = createSlice({
  name: 'scanHistory',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadScanHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadScanHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadScanHistory.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addScanHistoryEntry.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(clearScanHistory.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export default scanHistorySlice.reducer;
