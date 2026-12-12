'use strict';
const { cleanText, normalize, similarity } = require('../util');

const READY_SECONDS = 6;
const STOP_SECONDS = 10;
const REVEAL_SECONDS = 18;

function prepare(s, ctx) {
  s.stage = 'ready';
  s.letter = ctx.pick('letras', 1)[0].l;
  s.cats = ctx.pick('categorias', s.count).map((x) => x.c);
  s.stopBy = null;
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { answers: s.cats.map(() => ''), done: false, marks: null, pts: 0 };
  ctx.setTimer(READY_SECONDS, () => play(s, ctx));
}

function play(s, ctx) {
  if (s.stage !== 'ready') return;
  s.stage = 'play';
  ctx.setTimer(s.time, () => reveal(s, ctx));
  ctx.update();
}

/** A resposta começa pela letra certa? (ignora acentos, maiúsculas e artigos) */
function validStart(text, letter) {
  const n = normalize(text);
  return n.length >= 2 && n[0] === letter.toLowerCase();
}

function answerPoints(ctx, m) {
  return m.ok ? ctx.points('categoria') + (m.unique ? ctx.points('categoriaUnique') : 0) : 0;
}

function reveal(s, ctx) {
  if (s.stage !== 'play') return;
  s.stage = 'reveal';
  const teams = ctx.teams;
  for (const t of teams) {
    const per = s.per[t.id];
    per.marks = per.answers.map((a) => ({ text: a, ok: !!a && validStart(a, s.letter), unique: false, pts: 0 }));
  }
  s.cats.forEach((_, ci) => {
    for (const t of teams) {
      const m = s.per[t.id].marks[ci];
      if (!m.ok) continue;
      m.unique = !teams.some((o) => o.id !== t.id && s.per[o.id].marks[ci].ok && similarity(s.per[o.id].marks[ci].text, m.text) === 2);
    }
  });
  for (const t of teams) {
    const per = s.per[t.id];
    for (const m of per.marks) m.pts = answerPoints(ctx, m);
    per.pts = per.marks.reduce((a, m) => a + m.pts, 0);
    if (per.pts) ctx.award(t.id, per.pts, 'Desafio de categorias');
  }
  ctx.setTimer(REVEAL_SECONDS, () => next(s, ctx));
  ctx.update();
}

function next(s, ctx) {
  if (s.stage !== 'reveal') return;
  s.round++;
  if (s.round >= s.rounds) return ctx.finish();
  prepare(s, ctx);
  ctx.update();
}

module.exports = {
  id: 'categorias',
  name: 'Desafio de categorias',
  icon: '🔤',
  category: 'Rapidez',
  description: 'Uma letra, várias categorias. Escrevam uma palavra para cada uma antes do tempo acabar!',
  rules: [
    'Todas as palavras têm de começar pela letra sorteada.',
    'A dupla escreve em conjunto no mesmo telemóvel.',
    'Resposta certa dá pontos. Se mais nenhuma equipa escreveu o mesmo, há bónus!',
    'Quem preencher tudo pode carregar em STOP: as outras equipas ficam só com 10 segundos.',
  ],
  minTeams: 1,
  options: [
    { key: 'rounds', label: 'Rondas (uma letra por ronda)', min: 1, max: 5, step: 1, default: 2 },
    { key: 'count', label: 'Categorias por ronda', min: 3, max: 8, step: 1, default: 5 },
    { key: 'time', label: 'Segundos por ronda', min: 30, max: 180, step: 10, default: 90 },
  ],

  start(ctx, opts) {
    const s = { round: 0, rounds: opts.rounds, count: opts.count, time: opts.time, stage: 'ready', per: {} };
    prepare(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (s.stage !== 'play' || p.round !== s.round) return;
    const per = s.per[team.id];
    if (!per || per.done) return;
    if (Array.isArray(p.answers)) per.answers = s.cats.map((_, i) => cleanText(p.answers[i], 30));
    if (type === 'stop' || type === 'done') {
      if (type === 'stop' && per.answers.some((a) => !a)) return;
      per.done = true;
      if (type === 'stop' && !s.stopBy) {
        s.stopBy = team.id;
        if (ctx.remaining() > STOP_SECONDS * 1000) ctx.setTimer(STOP_SECONDS, () => reveal(s, ctx));
      }
      if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].done)) ctx.setTimer(1.5, () => reveal(s, ctx));
    }
  },

  onHost(s, ctx, type, p) {
    if (type === 'next') {
      if (s.stage === 'ready') play(s, ctx);
      else if (s.stage === 'play') reveal(s, ctx);
      else next(s, ctx);
    }
    if (type === 'toggle' && s.stage === 'reveal') {
      const per = s.per[p.teamId];
      const m = per && per.marks && per.marks[Number(p.key)];
      if (!m || !m.text) return;
      if (m.pts) ctx.award(p.teamId, -m.pts, 'Correção do anfitrião');
      per.pts -= m.pts;
      m.ok = !m.ok;
      m.pts = answerPoints(ctx, m);
      per.pts += m.pts;
      if (m.pts) ctx.award(p.teamId, m.pts, 'Correção do anfitrião');
    }
    ctx.update();
  },

  screen(s, ctx) {
    const v = {
      key: `categorias-${s.round}-${s.stage}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      letter: s.letter,
      cats: s.cats,
      stopBy: s.stopBy,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.stopBy ? STOP_SECONDS : s.time,
      progress: ctx.teams.map((t) => {
        const per = s.per[t.id] || { answers: [] };
        return { teamId: t.id, filled: per.answers.filter(Boolean).length, done: !!per.done };
      }),
    };
    if (s.stage === 'reveal') {
      v.results = ctx.teams.map((t) => {
        const per = s.per[t.id] || {};
        return { teamId: t.id, marks: per.marks || [], pts: per.pts || 0 };
      });
      v.corrections = [];
      for (const r of v.results) {
        r.marks.forEach((m, ci) => {
          if (m.text) v.corrections.push({ teamId: r.teamId, key: ci, label: s.cats[ci], answer: m.text, ok: m.ok, pts: m.pts });
        });
      }
    }
    return v;
  },

  team(s, ctx, team) {
    const per = s.per[team.id] || { answers: [], done: false };
    const v = {
      key: `categorias-${s.round}-${s.stage}-${per.done ? 1 : 0}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      letter: s.letter,
      cats: s.cats,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.stopBy ? STOP_SECONDS : s.time,
      done: !!per.done,
      stopBy: s.stopBy ? (ctx.team(s.stopBy) || {}).name : null,
      stoppedByMe: s.stopBy === team.id,
    };
    if (s.stage === 'play') v.answers = per.answers;
    if (s.stage === 'reveal') {
      v.marks = per.marks || [];
      v.pts = per.pts || 0;
    }
    return v;
  },
};
