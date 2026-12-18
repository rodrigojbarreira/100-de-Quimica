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

/** Minúsculas, sem acentos, sem pontuação, sem artigos (a não ser que a resposta seja só isso, como "Na"). */
function normalize(s) {
  const words = String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const main = words.filter((w) => !STOP_WORDS.has(w));
  return (main.length ? main : words).join(' ');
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
 * Números têm de estar certos, e escrever várias hipóteses de seguida não vale.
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
    if (!/\d/.test(a + t) && levenshtein(a, t) <= tolerance(t.length)) return true;
    // "é um boneco de neve" contém "boneco neve": aceita-se uma palavra a mais, mas não uma lista
    const extra = a.split(' ').length - t.split(' ').length;
    if (t.length >= 4 && extra <= 1 && !/[,;/|]/.test(answer) && (' ' + a + ' ').includes(' ' + t + ' ')) return true;
  }
  return false;
}

// palavras comuns que não chegam para duas respostas serem parecidas ("arroz com pato" / "massa com atum")
const FILLER = new Set(['com', 'sem', 'para', 'por', 'que', 'ser', 'ter', 'ver', 'ir', 'meu', 'minha', 'muito', 'mais', 'qualquer', 'coisa']);

/** Semelhança entre duas respostas livres: 2 = iguais, 1 = parecidas, 0 = diferentes. */
function similarity(x, y) {
  const a = normalize(x);
  const b = normalize(y);
  if (!a || !b) return 0;
  if (a === b || matches(a, b) || matches(b, a)) return 2;
  const wa = new Set(a.split(' ').filter((w) => w.length >= 3 && !FILLER.has(w)));
  const wb = b.split(' ').filter((w) => w.length >= 3 && !FILLER.has(w));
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

/** Parte dos pontos que depende da rapidez: 80% pela resposta certa, até 20% por responder cedo.
 *  "grace" é a fração inicial do tempo em que ainda se ganha o máximo. */
function speedPoints(share, remainingMs, totalSeconds, grace = 0.2) {
  const left = clamp(remainingMs / (totalSeconds * 1000), 0, 1);
  return Math.round(share * (0.8 + 0.2 * Math.min(1, left / (1 - grace))));
}

/** A frase escrita é (quase) a frase certa? Tolera erros de escrita e uma ou outra palavra trocada. */
function samePhrase(x, y) {
  const a = normalize(x).split(' ').filter(Boolean);
  const b = normalize(y).split(' ').filter(Boolean);
  if (!a.length || !b.length) return false;
  const rest = b.slice();
  let hits = 0;
  for (const w of a) {
    const i = rest.findIndex((r) => levenshtein(w, r) <= tolerance(Math.max(w.length, r.length)));
    if (i >= 0) {
      rest.splice(i, 1);
      hits++;
    }
  }
  return (2 * hits) / (a.length + b.length) >= 0.65;
}

module.exports = { speedPoints, samePhrase, tolerance, roomCode, token, shortId, shuffle, normalize, levenshtein, matches, similarity, clamp, cleanText };
