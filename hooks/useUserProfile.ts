// src/hooks/useUserProfile.ts
// Singleton user profile — reads/writes Realm (one record per device)

import { useQuery, useRealm } from '@realm/react';
import { UserProfile, GoalType, DietaryPreference } from '../db/schemas/UserProfileSchema';
import { now } from '../utils/date';

export function useUserProfile() {
    const realm = useRealm();

    // Get the singleton record
    const profiles = useQuery(UserProfile);
    const profile = profiles[0] ?? null;

    /** Create or update the local user profile */
    function saveProfile(updates: {
        name?: string;
        weightKg?: number;
        heightCm?: number;
        goal?: GoalType;
        dietaryPreference?: DietaryPreference;
        dailyCalorieTarget?: number;
        dailyProteinTarget?: number;
        dailyCarbTarget?: number;
        dailyFatTarget?: number;
    }) {
        realm.write(() => {
            if (profile) {
                // Update existing singleton
                Object.assign(profile, updates);
                profile.updatedAt = now();
            } else {
                // Create the singleton on first use
                realm.create(UserProfile, {
                    _id: UserProfile.LOCAL_USER_ID,
                    name: updates.name ?? '',
                    weightKg: updates.weightKg ?? 60,
                    heightCm: updates.heightCm ?? 165,
                    goal: updates.goal ?? 'maintain',
                    dietaryPreference: updates.dietaryPreference ?? 'vegan',
                    dailyCalorieTarget: updates.dailyCalorieTarget ?? 2000,
                    dailyProteinTarget: updates.dailyProteinTarget ?? 80,
                    dailyCarbTarget: updates.dailyCarbTarget ?? 250,
                    dailyFatTarget: updates.dailyFatTarget ?? 65,
                    updatedAt: now(),
                });
            }
        });
    }

    return {
        profile,        // UserProfile | null
        saveProfile,
    };
}
