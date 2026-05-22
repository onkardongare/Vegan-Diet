// src/hooks/useNetInfo.ts
// Subscribes to live network status and dispatches to Redux networkSlice.
// Components read from Redux — never call NetInfo directly in UI.

import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useDispatch, useSelector } from 'react-redux';
import { setNetworkStatus } from '../store/slices/networkSlice';
import type { AppDispatch, RootState } from '../store';

export function useNetInfo() {
    const dispatch = useDispatch<AppDispatch>();
    const { isConnected, isInternetReachable } = useSelector(
        (state: RootState) => state.network
    );

    useEffect(() => {
        // Subscribe to connectivity changes
        const unsubscribe = NetInfo.addEventListener((state) => {
            dispatch(
                setNetworkStatus({
                    isConnected: state.isConnected ?? false,
                    isInternetReachable: state.isInternetReachable ?? false,
                })
            );
        });

        // Fetch immediately on mount
        NetInfo.fetch().then((state) => {
            dispatch(
                setNetworkStatus({
                    isConnected: state.isConnected ?? false,
                    isInternetReachable: state.isInternetReachable ?? false,
                })
            );
        });

        return () => unsubscribe();
    }, [dispatch]);

    return { isConnected, isInternetReachable };
}
