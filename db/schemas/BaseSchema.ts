// src/realm/schemas/BaseSchema.ts
// Every Realm schema must extend these fields for sync compatibility

export interface IBaseSchema {
    _id: string;         // Primary key — use generateId() from utils/id.ts
    createdAt: Date;     // Set once on creation, never changed
    updatedAt: Date;     // Updated every time the record changes
    isSynced: boolean;   // false = pending upload to server
}
