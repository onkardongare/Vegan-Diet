// store/index.ts
// Redux store — Realm handles data, Redux handles app/UI state

import { configureStore } from '@reduxjs/toolkit';
import networkReducer from './slices/networkSlice';
import syncReducer from './slices/syncSlice';
import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import scanHistoryReducer from './slices/scanHistorySlice';
import recipeConverterReducer from './slices/recipeConverterSlice';

export const store = configureStore({
    reducer: {
        network: networkReducer,   // connectivity (isConnected, isInternetReachable)
        sync: syncReducer,         // sync status (isSyncing, lastSyncedAt, error)
        auth: authReducer,         // user session (token, profile)
        theme: themeReducer,       // color scheme / UI theme
        scanHistory: scanHistoryReducer,
        recipeConverter: recipeConverterReducer, // recipe conversion engine (Taste Match)
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
