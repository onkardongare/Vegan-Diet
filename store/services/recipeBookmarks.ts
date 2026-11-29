import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'recipe-bookmarks';
const INITIAL_BOOKMARKS = ['1', '3', '5', '7', '9'];

async function readBookmarkIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw !== null) {
    try {
      const ids: unknown = JSON.parse(raw);
      if (Array.isArray(ids)) return ids.filter((id): id is string => typeof id === 'string');
    } catch {
      // Start from the sample selection if a previously stored value is malformed.
    }
  }
  return INITIAL_BOOKMARKS;
}

// Serialize reads and writes so fast taps and screen remounts observe the last saved selection.
let pendingOperation = Promise.resolve();
function accessBookmarks(action: (ids: string[]) => string[] | Promise<string[]>): Promise<string[]> {
  const result = pendingOperation.then(readBookmarkIds).then(action);
  pendingOperation = result.then(() => undefined, () => undefined);
  return result;
}

export function loadRecipeBookmarks() {
  return accessBookmarks(ids => ids);
}

export function toggleRecipeBookmark(id: string) {
  return accessBookmarks(async ids => {
    const next = ids.includes(id) ? ids.filter(savedId => savedId !== id) : [...ids, id];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  });
}
