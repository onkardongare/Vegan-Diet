// src/realm/schemas/UserProfileSchema.ts
// Domain model: UserProfile — stored locally in Realm, single record (singleton)

import Realm from 'realm';

export type GoalType = 'fat_loss' | 'muscle_gain' | 'maintain';
export type DietaryPreference = 'vegan' | 'vegetarian' | 'jain' | 'no_preference';

export interface IUserProfile {
    _id: string;          // Always 'LOCAL_USER' — singleton pattern
    name: string;
    weightKg: number;
    heightCm: number;
    goal: GoalType;
    dietaryPreference: DietaryPreference;
    dailyCalorieTarget: number;
    dailyProteinTarget: number;
    dailyCarbTarget: number;
    dailyFatTarget: number;
    updatedAt: Date;
}

export class UserProfile extends Realm.Object<UserProfile> implements IUserProfile {
    _id!: string;
    name!: string;
    weightKg!: number;
    heightCm!: number;
    goal!: GoalType;
    dietaryPreference!: DietaryPreference;
    dailyCalorieTarget!: number;
    dailyProteinTarget!: number;
    dailyCarbTarget!: number;
    dailyFatTarget!: number;
    updatedAt!: Date;

    // Singleton key — always one record per device
    static LOCAL_USER_ID = 'LOCAL_USER';

    static schema: Realm.ObjectSchema = {
        name: 'UserProfile',
        primaryKey: '_id',
        properties: {
            _id: 'string',
            name: { type: 'string', default: '' },
            weightKg: { type: 'double', default: 60 },
            heightCm: { type: 'double', default: 165 },
            goal: { type: 'string', default: 'maintain' },
            dietaryPreference: { type: 'string', default: 'vegan' },
            dailyCalorieTarget: { type: 'int', default: 2000 },
            dailyProteinTarget: { type: 'int', default: 80 },
            dailyCarbTarget: { type: 'int', default: 250 },
            dailyFatTarget: { type: 'int', default: 65 },
            updatedAt: 'date',
        },
    };
}
