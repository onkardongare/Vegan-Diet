// src/services/syncEngine.ts
// Core offline sync engine.
// Rule: server is the source of truth. Only syncs when online.

import Realm from 'realm';
import NetInfo from '@react-native-community/netinfo';
import { AppDispatch } from '../../store';
import { syncStarted, syncSucceeded, syncFailed } from '../../store/slices/syncSlice';
import { fetchItems } from './itemService';
import { Item } from '../../db/schemas/ExampleSchema';
import { isNewer } from '../../utils/date';

/**
 * Run a full sync cycle:
 * 1. Check connectivity — abort if offline
 * 2. Fetch items from server
 * 3. Compare updatedAt with local record
 * 4. Upsert only changed/new records (server wins)
 * 5. Mark as isSynced = true
 */
export async function runSync(
    realm: Realm,
    dispatch: AppDispatch,
    token: string
): Promise<void> {
    // Step 1: Check connectivity
    const netState = await NetInfo.fetch();
    if (!netState.isConnected || !netState.isInternetReachable) {
        return; // Silent — offline is expected, not an error
    }

    dispatch(syncStarted());

    try {
        // Step 2: Fetch from server
        const serverItems = await fetchItems(token);

        // Step 3 & 4: Upsert in Realm (compare updatedAt, never duplicate)
        realm.write(() => {
            for (const serverItem of serverItems) {
                const localItem = realm.objectForPrimaryKey(Item, serverItem._id);

                // If no local record, or server has a newer version → upsert
                if (!localItem || isNewer(serverItem.updatedAt, localItem.updatedAt)) {
                    realm.create(
                        Item,
                        {
                            _id: serverItem._id,
                            title: serverItem.title,
                            description: serverItem.description,
                            isCompleted: serverItem.isCompleted,
                            createdAt: new Date(serverItem.createdAt),
                            updatedAt: new Date(serverItem.updatedAt),
                            isSynced: true, // Step 5: mark synced
                        },
                        Realm.UpdateMode.Modified
                    );
                }
            }
        });

        dispatch(syncSucceeded());
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Sync failed';
        dispatch(syncFailed(message));
    }
}
