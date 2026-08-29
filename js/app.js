// Eth Translator - UI wiring
import { translate, loadDictionary } from './translator.js';

const leftEl = document.getElementById('left');
const rightEl = document.getElementById('right');
const leftLangEl = document.getElementById('leftLang');
const rightLangEl = document.getElementById('rightLang');
const leftCountEl = document.getElementById('leftCount');
const rightCountEl = document.getElementById('rightCount');
const statusEl = document.getElementById('status');
const swapBtn = document.getElementById('swapBtn');
const clearBtn = document.getElementById('clearBtn');
const copyBtn = document.getElementById('copyBtn');
const sampleBtn = document.getElementById('sampleBtn');

let direction = 'toEth'; // toEth | toEn

function dirInfo() {
  if (direction === 'toEth') return { src: leftEl, out: rightEl, srcLang: 'English', outLang: 'Eth', fn: 'toEth' };
  return { src: leftEl, out: rightEl, srcLang: 'Eth', outLang: 'English', fn: 'toEn' };
}

function render() {
  const { srcLang, outLang } = dirInfo();
  leftLangEl.textContent = srcLang;
  rightLangEl.textContent = outLang;
  // swap placeholders
  leftEl.placeholder = srcLang === 'English' ? 'Type here...' : 'Type Eth here...';
  rightEl.placeholder = outLang === 'Eth' ? 'Translation appears here...' : 'Translation appears here...';
}

let t = null;
function schedule() {
  clearTimeout(t);
  t = setTimeout(run, 120);
}

function run() {
  const { src, out, fn } = dirInfo();
  const result = translate(src.value, fn);
  out.value = result;
  updateCounts();
}

function updateCounts() {
  const wordCount = (s) => s.trim() ? s.trim().split(/\s+/).length : 0;
  leftCountEl.textContent = wordCount(leftEl.value) + ' words';
  rightCountEl.textContent = wordCount(rightEl.value) + ' words';
}

leftEl.addEventListener('input', schedule);

swapBtn.addEventListener('click', () => {
  // swap direction and move the current output into the input
  const prevOut = rightEl.value;
  direction = direction === 'toEth' ? 'toEn' : 'toEth';
  render();
  leftEl.value = prevOut;
  rightEl.value = '';
  run();
  leftEl.focus();
});

clearBtn.addEventListener('click', () => {
  leftEl.value = ''; rightEl.value = ''; updateCounts(); leftEl.focus();
});

copyBtn.addEventListener('click', async () => {
  if (!rightEl.value) return;
  try { await navigator.clipboard.writeText(rightEl.value); flash('Copied!'); }
  catch { rightEl.select(); document.execCommand('copy'); flash('Copied!'); }
});

sampleBtn.addEventListener('click', () => {
  if (direction !== 'toEth') { direction = 'toEth'; render(); }
  leftEl.value = 'The quick brown foxes jump over the lazy dogs. Things make us happy.';
  run();
  leftEl.focus();
});

let flashT = null;
function flash(msg) {
  statusEl.textContent = msg;
  clearTimeout(flashT);
  flashT = setTimeout(() => { statusEl.textContent = ''; }, 1400);
}

// keyboard shortcut: Ctrl/Cmd+Enter to swap & translate
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); swapBtn.click(); }
});

// boot
render();
loadDictionary((n) => {
  if (n) statusEl.textContent = `Loaded ${n.toLocaleString()}-word dictionary for accurate reverse translation.`;
  else statusEl.textContent = 'Word list unavailable - reverse translation will be rule-based only.';
  // re-translate once the map is ready, in case input already exists
  if (leftEl.value) run();
  setTimeout(() => { statusEl.textContent = ''; }, 4500);
});
