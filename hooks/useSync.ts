// src/hooks/useSync.ts
// Exposes syncNow() to screens and auto-syncs when connectivity is restored.

import { useEffect, useCallback } from 'react';
import { useRealm } from '@realm/react';
import { useDispatch, useSelector } from 'react-redux';
import { runSync } from '../store/services/syncEngine';
import type { AppDispatch, RootState } from '../store';

export function useSync() {
    const realm = useRealm();
    const dispatch = useDispatch<AppDispatch>();

    const { isConnected, isInternetReachable } = useSelector(
        (state: RootState) => state.network
    );
    const { isSyncing, lastSyncedAt, syncError } = useSelector(
        (state: RootState) => state.sync
    );
    const token = useSelector((state: RootState) => state.auth.user?.token ?? '');

    /** Manual sync — call from a "Sync Now" button */
    const syncNow = useCallback(async () => {
        if (!token) return; // Not authenticated
        await runSync(realm, dispatch, token);
    }, [realm, dispatch, token]);

    // Auto-sync when device comes back online
    useEffect(() => {
        if (isConnected && isInternetReachable && token) {
            runSync(realm, dispatch, token);
        }
    }, [isConnected, isInternetReachable]); // eslint-disable-line react-hooks/exhaustive-deps

    return {
        syncNow,
        isSyncing,
        lastSyncedAt,
        syncError,
        isOnline: isConnected && isInternetReachable,
    };
}
