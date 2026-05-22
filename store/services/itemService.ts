// src/services/itemService.ts
// API calls for the Item entity — no Realm logic here, pure I/O

import { apiRequest } from './api';

/** Shape of data returned by the server */
export interface ServerItem {
    _id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: string;   // ISO string from server
    updatedAt: string;   // ISO string from server
}

/** Fetch all items from the server */
export async function fetchItems(token: string): Promise<ServerItem[]> {
    return apiRequest<ServerItem[]>('/items', { token });
}

/** Post a new item to the server */
export async function postItem(
    item: Omit<ServerItem, '_id' | 'createdAt' | 'updatedAt'>,
    token: string
): Promise<ServerItem> {
    return apiRequest<ServerItem>('/items', {
        method: 'POST',
        body: JSON.stringify(item),
        token,
    });
}
