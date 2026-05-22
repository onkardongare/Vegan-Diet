import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
    mode: ThemeMode;
}

const initialState: ThemeState = {
    mode: 'system',
};

const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {
        setTheme: (state, action: PayloadAction<ThemeMode>) => {
            state.mode = action.payload;
        },
        toggleTheme: (state) => {
            if (state.mode === 'light') {
                state.mode = 'dark';
            } else if (state.mode === 'dark') {
                state.mode = 'light';
            } else {
                // If system, default to light when toggling
                state.mode = 'light';
            }
        },
    },
});

export const { setTheme, toggleTheme } = themeSlice.actions;

export default themeSlice.reducer;
