'use strict';
const util = require('../util');

const READY_SECONDS = 8;
const RESULTS_SECONDS = 15;
const COLORS = ['#d7263d', '#1f8a4c', '#1e6fd9', '#f2a81d', '#8b4bd8', '#1d1d1d'];
const GRID = 12;

const did = (s, teamId) => `mestre-${s.round}-${teamId}`;

// ---------- Figuras ----------

function poly(points, close) {
  const pts = [];
  for (const [x, y] of points) pts.push(x, y);
  if (close) pts.push(points[0][0], points[0][1]);
  return pts;
}

const SHAPES = {
  circulo: (cx, cy, r) => poly(Array.from({ length: 28 }, (_, i) => [cx + r * Math.cos((i / 28) * 2 * Math.PI), cy + r * Math.sin((i / 28) * 2 * Math.PI)]), true),
  quadrado: (cx, cy, r) => poly([[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]], true),
  triangulo: (cx, cy, r) => poly([[cx, cy - r], [cx + r, cy + r * 0.8], [cx - r, cy + r * 0.8]], true),
  estrela: (cx, cy, r) =>
    poly(Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    }), true),
  coracao: (cx, cy, r) =>
    poly(Array.from({ length: 30 }, (_, i) => {
      const t = (i / 30) * 2 * Math.PI;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [cx + (x / 17) * r, cy - (y / 17) * r];
    }), true),
  onda: (cx, cy, r) => poly(Array.from({ length: 21 }, (_, i) => [cx - r + (i / 20) * 2 * r, cy + Math.sin((i / 20) * 4 * Math.PI) * r * 0.35])),
  seta: (cx, cy, r) => poly([[cx - r, cy], [cx + r, cy], [cx + r * 0.45, cy - r * 0.5], [cx + r, cy], [cx + r * 0.45, cy + r * 0.5]]),
  casa: (cx, cy, r) => poly([[cx - r, cy + r], [cx - r, cy - r * 0.1], [cx, cy - r], [cx + r, cy - r * 0.1], [cx + r, cy + r]], true),
  espiral: (cx, cy, r) => poly(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * 5 * Math.PI;
    const rr = (i / 40) * r;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  })),
};

/** Cria uma figura com n formas espalhadas pela grelha 3×3, sem se sobreporem. */
function makeFigure(n) {
  const cells = util.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n);
  const kinds = util.shuffle(Object.keys(SHAPES));
  return cells.map((cell, i) => {
    const cx = (cell % 3) / 3 + 1 / 6;
    const cy = Math.floor(cell / 3) / 3 + 1 / 6;
    const r = 0.1 + Math.random() * 0.045;
    const jx = (Math.random() - 0.5) * 0.06;
    const jy = (Math.random() - 0.5) * 0.06;
    const pts = SHAPES[kinds[i % kinds.length]](cx + jx, cy + jy, r).map((v) => Math.round(util.clamp(v, 0.02, 0.98) * 1000) / 1000);
    return { sid: 'f' + i, c: COLORS[i % COLORS.length], w: 0.018, pts };
  });
}

// ---------- Semelhança ----------

/** Converte traços numa grelha de células ocupadas. */
function cellsOf(strokes) {
  const set = new Set();
  const mark = (x, y) => set.add(Math.min(GRID - 1, Math.floor(x * GRID)) * GRID + Math.min(GRID - 1, Math.floor(y * GRID)));
  for (const s of strokes) {
    const p = s.pts;
    if (p.length >= 2) mark(p[0], p[1]);
    for (let i = 2; i + 1 < p.length; i += 2) {
      const x0 = p[i - 2];
      const y0 = p[i - 1];
      const dx = p[i] - x0;
      const dy = p[i + 1] - y0;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.02));
      for (let k = 1; k <= steps; k++) mark(x0 + (dx * k) / steps, y0 + (dy * k) / steps);
    }
  }
  return set;
}

function dilate(set) {
  const out = new Set();
  for (const c of set) {
    const x = Math.floor(c / GRID);
    const y = c % GRID;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < GRID && ny < GRID) out.add(nx * GRID + ny);
      }
    }
  }
  return out;
}

/** 0 a 1: quanto o desenho se parece com a figura (posição e forma, ignorando as cores). */
function similarity(target, drawing) {
  const T = cellsOf(target);
  const D = cellsOf(drawing);
  if (!T.size || !D.size) return 0;
  const dT = dilate(T);
  const dD = dilate(D);
  let inT = 0;
  for (const c of D) if (dT.has(c)) inT++;
  let inD = 0;
  for (const c of T) if (dD.has(c)) inD++;
  const precision = inT / D.size;
  const recall = inD / T.size;
  return precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
}

// ---------- Jogo ----------

function prepare(s, ctx) {
  s.stage = 'ready';
  s.figure = makeFigure(Math.min(5, 2 + s.round));
  s.submitted = {};
  s.scores = {};
  ctx.setTimer(READY_SECONDS, () => build(s, ctx));
}

function build(s, ctx) {
  if (s.stage !== 'ready') return;
  s.stage = 'build';
  ctx.setTimer(s.time, () => results(s, ctx));
  ctx.update();
}

function results(s, ctx) {
  if (s.stage !== 'build') return;
  s.stage = 'results';
  for (const t of ctx.teams) {
    const d = did(s, t.id);
    ctx.lockDrawing(d);
    const score = similarity(s.figure, ctx.drawing(d).strokes);
    const pct = Math.round(score * 100);
    const pts = Math.round(ctx.points('mestre') * score);
    s.scores[t.id] = { pct, pts };
    if (pts) ctx.award(t.id, pts, 'Mestre e construtor');
  }
  ctx.setTimer(RESULTS_SECONDS, () => next(s, ctx));
  ctx.update();
}

function next(s, ctx) {
  if (s.stage !== 'results') return;
  s.round++;
  if (s.round >= s.rounds) return ctx.finish();
  prepare(s, ctx);
  ctx.update();
}

module.exports = {
  id: 'mestre',
  name: 'Mestre e construtor',
  icon: '📐',
  category: 'Comunicação',
  description: 'O mestre vê a figura na TV e descreve-a. O construtor desenha-a sem nunca a ver.',
  rules: [
    'O construtor fica com o telemóvel e vira as costas à TV.',
    'O mestre olha para a figura na TV e explica-a só por palavras: formas, tamanhos e posições.',
    'O mestre pode ver o desenho no telemóvel e corrigir, mas não pode pegar nele nem apontar.',
    'Quanto mais parecido (forma e posição), mais pontos. Na ronda seguinte trocam de papéis.',
  ],
  minTeams: 1,
  needsTv: true, // a figura só pode aparecer num ecrã que o construtor não vê
  options: [
    { key: 'rounds', label: 'Rondas (alternam os papéis)', min: 1, max: 4, step: 1, default: 2 },
    { key: 'time', label: 'Segundos por figura', min: 40, max: 180, step: 10, default: 90 },
  ],

  // exportado para os testes
  _similarity: similarity,
  _makeFigure: makeFigure,

  start(ctx, opts) {
    const s = { round: 0, rounds: opts.rounds, time: opts.time, stage: 'ready', figure: [], submitted: {}, scores: {} };
    prepare(s, ctx);
    return s;
  },

  canDraw(s, ctx, team, d) {
    return s.stage === 'build' && !s.submitted[team.id] && d === did(s, team.id);
  },

  onTeam(s, ctx, team, type, p) {
    if (type !== 'submit' || s.stage !== 'build' || p.round !== s.round || s.submitted[team.id]) return;
    s.submitted[team.id] = true;
    ctx.lockDrawing(did(s, team.id));
    if (ctx.teams.every((t) => s.submitted[t.id])) ctx.setTimer(1.2, () => results(s, ctx));
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'ready') build(s, ctx);
    else if (s.stage === 'build') results(s, ctx);
    else next(s, ctx);
    ctx.update();
  },

  screen(s, ctx) {
    return {
      key: `mestre-${s.round}-${s.stage}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      // a figura só aparece quando os construtores já estão de costas
      figure: s.stage === 'ready' ? null : s.figure,
      teams: ctx.teams.map((t) => ({
        teamId: t.id,
        did: did(s, t.id),
        builder: t.players[s.round % 2],
        master: t.players[1 - (s.round % 2)],
        done: !!s.submitted[t.id],
        pct: s.scores[t.id] ? s.scores[t.id].pct : null,
        pts: s.scores[t.id] ? s.scores[t.id].pts : null,
      })),
    };
  },

  team(s, ctx, team) {
    const sc = s.scores[team.id];
    return {
      key: `mestre-${s.round}-${s.stage}${s.submitted[team.id] ? '-done' : ''}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      did: did(s, team.id),
      builder: team.players[s.round % 2],
      master: team.players[1 - (s.round % 2)],
      submitted: !!s.submitted[team.id],
      pct: sc ? sc.pct : null,
      pts: sc ? sc.pts : null,
      figure: s.stage === 'results' ? s.figure : null,
    };
  },
};
