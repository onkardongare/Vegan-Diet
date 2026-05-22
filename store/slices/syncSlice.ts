// store/slices/syncSlice.ts
// Tracks background sync status — dispatched from syncEngine

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SyncState {
    isSyncing: boolean;
    lastSyncedAt: string | null;  // ISO string — serializable
    syncError: string | null;
}

const initialState: SyncState = {
    isSyncing: false,
    lastSyncedAt: null,
    syncError: null,
};

const syncSlice = createSlice({
    name: 'sync',
    initialState,
    reducers: {
        syncStarted: (state) => {
            state.isSyncing = true;
            state.syncError = null;
        },
        syncSucceeded: (state) => {
            state.isSyncing = false;
            state.lastSyncedAt = new Date().toISOString();
            state.syncError = null;
        },
        syncFailed: (state, action: PayloadAction<string>) => {
            state.isSyncing = false;
            state.syncError = action.payload;
        },
    },
});

export const { syncStarted, syncSucceeded, syncFailed } = syncSlice.actions;
export default syncSlice.reducer;
