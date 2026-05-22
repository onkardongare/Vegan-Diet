// src/services/api.ts
// Base API wrapper — all HTTP calls go through here
// Never import Realm here. Only plain data I/O.

const DEFAULT_TIMEOUT_MS = 10_000;

/** Replace with your actual API base URL */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';

interface RequestOptions extends RequestInit {
    token?: string;
}

/**
 * Core fetch wrapper with:
 * - Auth header injection
 * - Timeout handling
 * - Normalized error messages
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    const { token, ...fetchOptions } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...fetchOptions,
            signal: controller.signal,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...fetchOptions.headers,
            },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`API error ${response.status}: ${errorBody}`);
        }

        return response.json() as Promise<T>;
    } catch (err) {
        clearTimeout(timeoutId);
        if (err instanceof Error && err.name === 'AbortError') {
            throw new Error('Request timed out. Please check your connection.');
        }
        throw err;
    }
}
