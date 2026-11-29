import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

function compileModule(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  return compileFunction(outputText, ['require', 'exports']);
}

const dates = {};
compileModule('../utils/mealDate.ts')(undefined, dates);
const loadService = compileModule('../store/services/mealLibrary.ts');

// A fresh module simulates a cold start. Keep its on-device storage across launches.
function launch(storage) {
  const service = {};
  loadService(name => {
    if (name === '../../utils/mealDate') return dates;
    assert.equal(name, '@react-native-async-storage/async-storage');
    return { default: storage };
  }, service);
  return service;
}

function device(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    data,
    async getItem(key) { return data.get(key) ?? null; },
    async setItem(key, value) { data.set(key, value); },
  };
}

function hydrate(service) {
  return new Promise(resolve => {
    const unsubscribe = service.subscribeMealLibrary(() => {
      const state = service.getMealLibrarySnapshot();
      if (state.ready || state.error) {
        unsubscribe();
        resolve(state);
      }
    });
    service.retryMealLibrary();
  });
}

test('first install is empty and existing numeric or string bookmarks survive new selections', async () => {
  const empty = device();
  assert.deepEqual((await hydrate(launch(empty))).savedIds, []);
  assert.equal(empty.data.size, 0);

  const local = device({ 'recipe-bookmarks': '[1,"3","recipe_002","future-id"]' });
  const app = launch(local);
  assert.deepEqual((await hydrate(app)).savedIds, ['1', '3', 'recipe_002', 'future-id']);
  await Promise.all([app.toggleSavedRecipe('1'), app.toggleSavedRecipe('recipe_006')]);
  assert.deepEqual((await hydrate(launch(local))).savedIds, ['3', 'recipe_002', 'future-id', 'recipe_006']);
  await Promise.all([app.removeSavedRecipe('recipe_006'), app.removeSavedRecipe('recipe_006')]);
  assert.deepEqual(app.getMealLibrarySnapshot().savedIds, ['3', 'recipe_002', 'future-id']);
});

test('simultaneous edits preserve other date/slot pairs, reject stale changes, and survive restart', async () => {
  const local = device();
  const app = launch(local);
  const seen = [];
  const unsubscribe = app.subscribeMealLibrary(() => seen.push(app.getMealLibrarySnapshot()));
  await Promise.all([
    app.setPlannedMeal('2028-02-29', 'Lunch', 'a', null),
    app.setPlannedMeal('2028-02-29', 'Snack', 'c'),
    app.setPlannedMeal('2028-03-01', 'Lunch', 'd'),
    app.setPlannedMeal('2028-02-29', 'Lunch', 'b', 'a'),
  ]);
  await assert.rejects(app.removePlannedMeal('2028-02-29', 'Lunch', 'a'), /changed/);
  await assert.rejects(app.setPlannedMeal('2028-02-29', 'Lunch', 'e', null), /changed/);
  await assert.rejects(app.setPlannedMeal('2027-02-29', 'Lunch', 'e'), /valid date/);
  await app.removePlannedMeal('2028-02-29', 'Snack', 'c');

  const final = app.getMealLibrarySnapshot();
  assert.deepEqual(final.plan, [
    { date: '2028-03-01', slot: 'Lunch', recipeId: 'd' },
    { date: '2028-02-29', slot: 'Lunch', recipeId: 'b' },
  ]);
  assert.equal(seen.at(-1), final);
  unsubscribe();
  assert.deepEqual((await hydrate(launch(local))).plan, final.plan);
});

test('failed loads and writes leave stored records intact and can be retried', async () => {
  const local = device({ 'recipe-bookmarks': 'bad data' });
  const app = launch(local);
  const failed = await hydrate(app);
  assert.equal(failed.ready, false);
  assert.ok(failed.error);
  await assert.rejects(app.toggleSavedRecipe('b'));
  assert.equal(local.data.get('recipe-bookmarks'), 'bad data');

  local.data.set('recipe-bookmarks', '["a"]');
  assert.deepEqual((await hydrate(app)).savedIds, ['a']);
  const write = local.setItem;
  local.setItem = async () => { throw new Error('device write failed'); };
  await assert.rejects(app.toggleSavedRecipe('b'), /write failed/);
  await assert.rejects(app.setPlannedMeal('2026-05-12', 'Dinner', 'a'), /write failed/);
  assert.deepEqual(app.getMealLibrarySnapshot().savedIds, ['a']);
  assert.deepEqual(app.getMealLibrarySnapshot().plan, []);
  local.setItem = write;
  await app.toggleSavedRecipe('a');
  assert.deepEqual((await hydrate(launch(local))).savedIds, []);
});
