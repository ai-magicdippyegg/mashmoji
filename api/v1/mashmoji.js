const base = new URL('./', import.meta.url);
async function readJson(file) {
  const response = await fetch(new URL(file, base));
  if (!response.ok) throw new Error('Mashmoji API request failed: ' + response.status);
  return response.json();
}
export function getEmojis() { return readJson('emojis.json'); }
export function getCombinations() { return readJson('combinations.json'); }
function asEmoji(value) {
  if (typeof value === 'string') return { emoji: value, label: value, id: value };
  if (value && typeof value.emoji === 'string') return value;
  throw new TypeError('Expected an emoji string or an emoji object.');
}
function pairKey(a, b) { return [a, b].sort((x, y) => x.localeCompare(y)).join('|'); }
export function combine(first, second, recipes = []) {
  const left = asEmoji(first), right = asEmoji(second);
  if (left.emoji === right.emoji) {
    return { left, right, name: left.label + '²', description: 'Double the ' + left.label.toLowerCase() + ', double the chaos.', accent: '✨', layout: 'stack', curated: false, key: pairKey(left.emoji, right.emoji) };
  }
  const key = pairKey(left.emoji, right.emoji);
  const recipe = recipes.find(item => pairKey(item.left, item.right) === key);
  if (recipe) {
    const orderedLeft = recipe.left === left.emoji ? left : right;
    const orderedRight = recipe.left === left.emoji ? right : left;
    return { ...recipe, left: orderedLeft, right: orderedRight, curated: true, key };
  }
  const accents = ['✨', '💫', '⭐', '🫧', '💖', '⚡'];
  const layouts = ['diagonal', 'orbit', 'stack', 'hug'];
  const hash = Array.from(key).reduce((sum, char) => (sum * 31 + char.codePointAt(0)) >>> 0, 7);
  return {
    left, right, name: left.label + ' × ' + right.label,
    description: 'An original Mashmoji pairing, freshly mashed. No recipe card needed for this one.',
    accent: accents[hash % accents.length], layout: layouts[(hash >>> 3) % layouts.length],
    curated: false, key
  };
}