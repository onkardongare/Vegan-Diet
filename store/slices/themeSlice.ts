import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'appearance-mode';

export const restoreAppearance = createAsyncThunk('theme/restore', async () => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
});

export const saveAppearance = createAsyncThunk('theme/save', async (mode: ThemeMode) => {
  await AsyncStorage.setItem(STORAGE_KEY, mode);
  return mode;
});

const initialState: { mode: ThemeMode; selected: boolean } = { mode: 'system', selected: false };

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.selected = true;
    },
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      state.selected = true;
    },
  },
  extraReducers: builder => builder
    .addCase(restoreAppearance.fulfilled, (state, action) => {
      if (!state.selected) state.mode = action.payload;
    })
    .addCase(saveAppearance.fulfilled, (state, action) => {
      state.mode = action.payload;
      state.selected = true;
    }),
});

export const { setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
