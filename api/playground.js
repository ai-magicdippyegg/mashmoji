import { getEmojis, getCombinations, combine } from './v1/mashmoji.js';
const left = document.getElementById('apiLeft'), right = document.getElementById('apiRight'), output = document.getElementById('apiOutput');
let recipes = [];
function showResult() {
  if (!left.value || !right.value) return;
  const result = combine(left.value, right.value, recipes);
  output.textContent = JSON.stringify(result, null, 2);
}
Promise.all([getEmojis(), getCombinations()]).then(([emojis, combinations]) => {
  recipes = combinations;
  const options = emojis.map(item => '<option value="' + item.emoji + '">' + item.emoji + '  ' + item.label + '</option>').join('');
  left.innerHTML = options; right.innerHTML = options;
  left.value = '🐱'; right.value = '🍓'; showResult();
}).catch(error => { output.textContent = error.message; });
document.getElementById('tryCombine').addEventListener('click', showResult);