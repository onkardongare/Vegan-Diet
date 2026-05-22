// src/utils/id.ts
// Generates unique string IDs using expo-crypto (no external deps needed)

import * as Crypto from 'expo-crypto';

/**
 * Generate a unique UUID string.
 * Use this as the _id for new Realm objects.
 */
export function generateId(): string {
    return Crypto.randomUUID();
}
