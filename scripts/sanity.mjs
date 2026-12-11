import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { combine } from '../api/v1/mashmoji.js';

const emojis = JSON.parse(await readFile(new URL('../api/v1/emojis.json', import.meta.url), 'utf8'));
const recipes = JSON.parse(await readFile(new URL('../api/v1/combinations.json', import.meta.url), 'utf8'));
const health = JSON.parse(await readFile(new URL('../api/v1/health.json', import.meta.url), 'utf8'));
const known = new Set(emojis.map(item => item.emoji));

assert.equal(health.ok, true, 'health endpoint should report ok');
assert.ok(emojis.length >= 50, 'emoji catalogue should contain at least 50 entries');
assert.ok(recipes.length >= 15, 'curated recipe list should contain at least 15 entries');
for (const recipe of recipes) {
  assert.ok(known.has(recipe.left), 'missing left emoji for recipe ' + recipe.name);
  assert.ok(known.has(recipe.right), 'missing right emoji for recipe ' + recipe.name);
}
const curated = combine('🐱', '🍓', recipes);
assert.equal(curated.name, 'Strawberry Cat');
assert.equal(curated.curated, true);
const fallback = combine('🐸', '🧊', recipes);
assert.equal(fallback.curated, false);
assert.ok(fallback.name.length > 0);
const duplicate = combine('🐱', '🐱', recipes);
assert.equal(duplicate.curated, false);
console.log('Mashmoji checks passed: ' + emojis.length + ' emojis, ' + recipes.length + ' recipes.');
