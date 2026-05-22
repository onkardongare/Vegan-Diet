// src/hooks/useItems.ts
// Realm live query hook for Item entity.
// Rule: UI always reads from Realm — never from API directly.

import { useQuery, useRealm } from '@realm/react';
import { useDispatch, useSelector } from 'react-redux';
import { Item } from '../db/schemas/ExampleSchema';
import { generateId } from '../utils/id';
import { now } from '../utils/date';
import type { AppDispatch, RootState } from '../store';

export function useItems() {
    const realm = useRealm();
    const dispatch = useDispatch<AppDispatch>();

    // Live query — component re-renders automatically when data changes
    const items = useQuery(Item);
    const isSyncing = useSelector((state: RootState) => state.sync.isSyncing);

    /** Create a new item locally. Marked isSynced=false until background sync. */
    function createItem(title: string, description = '') {
        realm.write(() => {
            realm.create(Item, {
                _id: generateId(),
                title,
                description,
                isCompleted: false,
                createdAt: now(),
                updatedAt: now(),
                isSynced: false,  // Will be synced on next cycle
            });
        });
    }

    /** Toggle completion state */
    function toggleItem(id: string) {
        realm.write(() => {
            const item = realm.objectForPrimaryKey(Item, id);
            if (item) {
                item.isCompleted = !item.isCompleted;
                item.updatedAt = now();
                item.isSynced = false;
            }
        });
    }

    /** Soft update an item's title */
    function updateItem(id: string, title: string) {
        realm.write(() => {
            const item = realm.objectForPrimaryKey(Item, id);
            if (item) {
                item.title = title;
                item.updatedAt = now();
                item.isSynced = false;
            }
        });
    }

    /** Delete an item locally */
    function deleteItem(id: string) {
        realm.write(() => {
            const item = realm.objectForPrimaryKey(Item, id);
            if (item) realm.delete(item);
        });
    }

    return {
        items,          // Realm Results<Item> — live, reactive
        isSyncing,      // From Redux syncSlice
        createItem,
        toggleItem,
        updateItem,
        deleteItem,
    };
}
