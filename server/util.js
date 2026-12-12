'use strict';
const crypto = require('crypto');

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sem I e O para evitar confusões

function roomCode(len = 4) {
  let s = '';
  for (let i = 0; i < len; i++) s += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
  return s;
}

function token() {
  return crypto.randomBytes(16).toString('hex');
}

function shortId() {
  return crypto.randomBytes(4).toString('hex');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const STOP_WORDS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das', 'e', 'em', 'no', 'na', 'nos', 'nas', 'the']);

/** Minúsculas, sem acentos, sem pontuação, sem artigos. */
function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP_WORDS.has(w))
    .join(' ');
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

function tolerance(len) {
  if (len >= 9) return 2;
  if (len >= 5) return 1;
  return 0;
}

/**
 * Verifica se uma resposta escrita corresponde a alguma das respostas aceites.
 * Tolera acentos, maiúsculas, artigos, pequenos erros de escrita e plurais simples.
 */
function matches(answer, accepted) {
  const a = normalize(answer);
  if (!a) return false;
  const list = Array.isArray(accepted) ? accepted : [accepted];
  for (const raw of list) {
    const t = normalize(raw);
    if (!t) continue;
    if (a === t) return true;
    const aSing = a.replace(/s\b/g, '');
    const tSing = t.replace(/s\b/g, '');
    if (aSing === tSing) return true;
    if (levenshtein(a, t) <= tolerance(t.length)) return true;
    // "e um boneco de neve" contém "boneco neve"
    if (t.length >= 4 && (' ' + a + ' ').includes(' ' + t + ' ')) return true;
  }
  return false;
}

/** Semelhança entre duas respostas livres: 2 = iguais, 1 = parecidas, 0 = diferentes. */
function similarity(x, y) {
  const a = normalize(x);
  const b = normalize(y);
  if (!a || !b) return 0;
  if (a === b || matches(a, b)) return 2;
  const wa = new Set(a.split(' ').filter((w) => w.length >= 3));
  const wb = b.split(' ').filter((w) => w.length >= 3);
  for (const w of wb) {
    for (const v of wa) {
      if (w === v || levenshtein(w, v) <= tolerance(Math.max(w.length, v.length))) return 1;
    }
  }
  return 0;
}

function clamp(n, lo, hi) {
  n = Number(n);
  if (!Number.isFinite(n)) n = lo;
  return Math.max(lo, Math.min(hi, n));
}

function cleanText(s, max = 80) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

module.exports = { roomCode, token, shortId, shuffle, normalize, levenshtein, matches, similarity, clamp, cleanText };
