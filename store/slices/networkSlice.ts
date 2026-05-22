// store/slices/networkSlice.ts
// Tracks real-time connectivity state — updated by useNetInfo hook

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NetworkState {
    isConnected: boolean;
    isInternetReachable: boolean;
}

const initialState: NetworkState = {
    isConnected: false,
    isInternetReachable: false,
};

const networkSlice = createSlice({
    name: 'network',
    initialState,
    reducers: {
        setNetworkStatus: (state, action: PayloadAction<NetworkState>) => {
            state.isConnected = action.payload.isConnected;
            state.isInternetReachable = action.payload.isInternetReachable;
        },
    },
});

export const { setNetworkStatus } = networkSlice.actions;
export default networkSlice.reducer;
