import { getEmojis, getCombinations, combine } from './api/v1/mashmoji.js';

const $ = (id) => document.getElementById(id);
const state = { emojis: [], combinations: [], left: null, right: null, activeSlot: 'left', category: 'All' };
let toastTimer;
const categories = ['All', 'Smiles', 'Animals', 'Food', 'Nature', 'Objects', 'Symbols'];

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}
function currentRecipe() {
  return state.left && state.right ? combine(state.left, state.right, state.combinations) : null;
}
function renderPicker() {
  const search = $('emojiSearch').value.trim().toLowerCase();
  const filtered = state.emojis.filter(item => {
    const categoryMatch = state.category === 'All' || item.group === state.category;
    const searchMatch = !search || item.label.toLowerCase().includes(search) || item.emoji.includes(search) || item.keywords.some(word => word.includes(search));
    return categoryMatch && searchMatch;
  });
  $('emojiCount').textContent = filtered.length + ' EMOJIS';
  $('emojiGrid').innerHTML = filtered.length ? filtered.map(item => {
    const chosen = state.left?.id === item.id || state.right?.id === item.id;
    return '<button class="emoji-option' + (chosen ? ' chosen' : '') + '" type="button" data-emoji="' + item.id + '" aria-label="' + item.label + '" title="' + item.label + '">' + item.emoji + '</button>';
  }).join('') : '<div class="empty-grid">No emojis found. Try another search.</div>';
  $('categories').innerHTML = categories.map(category => '<button type="button" class="category' + (state.category === category ? ' active' : '') + '" data-category="' + category + '">' + category + '</button>').join('');
}
function renderSlots() {
  for (const side of ['left', 'right']) {
    const item = state[side];
    $(side + 'Preview').textContent = item ? item.emoji : '＋';
    $(side + 'Hint').textContent = item ? item.label : 'Pick an emoji';
    $('' + side + 'Slot').classList.toggle('selected', state.activeSlot === side);
  }
  $('pickedCount').textContent = (state.left ? 1 : 0) + (state.right ? 1 : 0) + ' / 2';
}
function renderResult() {
  const recipe = currentRecipe();
  const sticker = $('sticker');
  $('downloadButton').disabled = !recipe;
  $('copyButton').disabled = !recipe;
  if (!recipe) {
    sticker.className = 'sticker';
    sticker.innerHTML = '<span class="sticker-placeholder">?</span>';
    $('recipeTag').textContent = 'WAITING FOR INPUT';
    $('resultName').textContent = 'The mystery mash-up';
    $('resultDescription').textContent = 'Choose two emojis and let the kitchen do its thing.';
    return;
  }
  sticker.className = 'sticker layout-' + recipe.layout;
  sticker.innerHTML = '<span class="primary-emoji">' + recipe.left.emoji + '</span><span class="secondary-emoji">' + recipe.right.emoji + '</span><span class="sticker-accent">' + recipe.accent + '</span>';
  $('recipeTag').textContent = recipe.curated ? 'SECRET RECIPE FOUND' : 'FRESHLY MASHED';
  $('resultName').textContent = recipe.name;
  $('resultDescription').textContent = recipe.description;
}
function update() { renderSlots(); renderPicker(); renderResult(); }
function chooseEmoji(id) {
  const item = state.emojis.find(entry => entry.id === id);
  if (!item) return;
  if (state.activeSlot === 'left') {
    state.left = item;
    state.activeSlot = state.right ? 'right' : 'right';
  } else {
    state.right = item;
    state.activeSlot = 'left';
  }
  update();
}
function randomPair() {
  if (state.emojis.length < 2) return;
  let a = Math.floor(Math.random() * state.emojis.length);
  let b = Math.floor(Math.random() * (state.emojis.length - 1));
  if (b >= a) b++;
  state.left = state.emojis[a]; state.right = state.emojis[b]; state.activeSlot = 'left';
  update();
}
function downloadSticker() {
  const recipe = currentRecipe();
  if (!recipe) return;
  const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(70, 70, 570, 570);
  gradient.addColorStop(0, '#fff0bd'); gradient.addColorStop(.55, '#ffc1d9'); gradient.addColorStop(1, '#bdb0ff');
  ctx.fillStyle = '#2d263f'; ctx.fillRect(0, 0, 640, 640);
  ctx.fillStyle = '#ffffff0c'; ctx.beginPath(); ctx.arc(320, 310, 270, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(320, 310); ctx.rotate(-.11); ctx.fillStyle = gradient; ctx.beginPath(); ctx.ellipse(0, 0, 218, 224, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 15; ctx.strokeStyle = '#fffaf0'; ctx.stroke(); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText(recipe.left.emoji, 235, 270);
  ctx.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText(recipe.right.emoji, 400, 390);
  ctx.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText(recipe.accent, 445, 172);
  ctx.fillStyle = '#e8dff5'; ctx.font = '500 16px "DM Mono",monospace'; ctx.fillText('MADE IN THE MASHMOJI LAB', 320, 585);
  const link = document.createElement('a'); link.download = 'mashmoji-sticker.png'; link.href = canvas.toDataURL('image/png'); link.click();
  toast('Sticker saved as a PNG ✨');
}
function init() {
  $('emojiSearch').addEventListener('input', renderPicker);
  $('emojiGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-emoji]');
    if (button) chooseEmoji(button.dataset.emoji);
  });
  $('categories').addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (button) { state.category = button.dataset.category; renderPicker(); }
  });
  document.querySelectorAll('[data-slot]').forEach(button => button.addEventListener('click', () => {
    state.activeSlot = button.dataset.slot; renderSlots();
  }));
  $('swapButton').addEventListener('click', () => { [state.left, state.right] = [state.right, state.left]; update(); });
  $('clearButton').addEventListener('click', () => { state.left = null; state.right = null; state.activeSlot = 'left'; update(); });
  $('randomButton').addEventListener('click', randomPair);
  $('downloadButton').addEventListener('click', downloadSticker);
  $('copyButton').addEventListener('click', async () => {
    const recipe = currentRecipe(); if (!recipe) return;
    const text = recipe.left.emoji + ' + ' + recipe.right.emoji + ' = ' + recipe.name;
    try { await navigator.clipboard.writeText(text); toast('Combo copied!'); }
    catch { toast(text); }
  });
  Promise.all([getEmojis(), getCombinations()]).then(([emojis, combinations]) => {
    state.emojis = emojis; state.combinations = combinations; update();
  }).catch(error => {
    $('emojiGrid').innerHTML = '<div class="empty-grid">Could not load the emoji drawer. Try refreshing the page.</div>';
    console.error(error);
  });
}
init();