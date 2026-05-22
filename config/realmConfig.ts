// config/realmConfig.ts
// Blueprint: Realm config — update schema list as you add new schemas
// Now managed via db/RealmProvider.tsx using @realm/react
// This file is kept as reference for advanced/manual Realm usage

import { Item } from '../db/schemas/ExampleSchema';

/**
 * Add new schema classes to this array when you create them.
 * Also update schemaVersion and add migration logic when schemas change.
 */
export const REALM_SCHEMA = [Item];

export const REALM_SCHEMA_VERSION = 1;

export const REALM_DB_PATH = 'myapp.realm';

// Migration template — increment schemaVersion and add logic here when schemas change
// onMigration: (oldRealm, newRealm) => {
//   if (oldRealm.schemaVersion < 2) {
//     // e.g. rename a field, add a default, etc.
//   }
// }
