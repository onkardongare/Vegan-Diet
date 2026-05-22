// src/realm/schemas/ExampleSchema.ts
// Blueprint: Example entity — rename/copy this for each domain model
// Rule: Every schema MUST have _id, createdAt, updatedAt, isSynced

import Realm from 'realm';
import { IBaseSchema } from './BaseSchema';

// TypeScript interface — describes the shape of one Item
export interface IItem extends IBaseSchema {
    title: string;
    description: string;
    isCompleted: boolean;
}

// Realm ObjectSchema — describes how Realm stores the object
export class Item extends Realm.Object<Item> implements IItem {
    _id!: string;
    title!: string;
    description!: string;
    isCompleted!: boolean;
    createdAt!: Date;
    updatedAt!: Date;
    isSynced!: boolean;

    static schema: Realm.ObjectSchema = {
        name: 'Item',
        primaryKey: '_id',
        properties: {
            _id: 'string',
            title: 'string',
            description: { type: 'string', default: '' },
            isCompleted: { type: 'bool', default: false },
            createdAt: 'date',
            updatedAt: 'date',
            isSynced: { type: 'bool', default: false },
        },
    };
}
