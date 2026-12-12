'use strict';

const READY_SECONDS = 7;
const RESULTS_SECONDS = 12;
const MAX_PASSES = 3;

function prepare(s, ctx) {
  s.stage = 'ready';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { deck: ctx.pick('mimica', 12), idx: 0, got: [], passed: [], passes: 0 };
  ctx.setTimer(READY_SECONDS, () => play(s, ctx));
}

function play(s, ctx) {
  if (s.stage !== 'ready') return;
  s.stage = 'play';
  ctx.setTimer(s.time, () => results(s, ctx));
  ctx.update();
}

function results(s, ctx) {
  if (s.stage !== 'play') return;
  s.stage = 'results';
  ctx.setTimer(RESULTS_SECONDS, () => next(s, ctx));
  ctx.update();
}

function next(s, ctx) {
  if (s.stage !== 'results') return;
  s.turn++;
  if (s.turn >= s.turns) return ctx.finish();
  prepare(s, ctx);
  ctx.update();
}

function current(per, ctx) {
  if (per.idx >= per.deck.length) per.deck.push(...ctx.pick('mimica', 6));
  return per.deck[per.idx];
}

module.exports = {
  id: 'mimica',
  name: 'Mímica',
  icon: '🎭',
  category: 'Comunicação',
  description: 'Um representa sem falar, o outro adivinha. Contra o relógio!',
  rules: [
    'Quem faz mímica fica com o telemóvel e vê a palavra.',
    'Proibido falar, escrever ou apontar para objetos com a resposta.',
    'Quando o colega acertar, toquem em "Acertou!". Podem passar até 3 palavras.',
    'No turno seguinte trocam de papéis. Todas as equipas jogam ao mesmo tempo!',
  ],
  minTeams: 1,
  options: [
    { key: 'turns', label: 'Turnos (alternam o ator)', min: 2, max: 6, step: 2, default: 2 },
    { key: 'time', label: 'Segundos por turno', min: 30, max: 120, step: 15, default: 60 },
  ],

  start(ctx, opts) {
    const s = { turn: 0, turns: opts.turns, time: opts.time, stage: 'ready', per: {} };
    prepare(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (s.stage !== 'play' || p.turn !== s.turn) return;
    const per = s.per[team.id];
    if (!per || p.idx !== per.idx) return; // evita toques repetidos
    const word = current(per, ctx);
    if (type === 'got') {
      per.got.push(word.w);
      ctx.award(team.id, ctx.points('mimica'), 'Mímica');
      per.idx++;
    } else if (type === 'pass') {
      if (per.passes >= MAX_PASSES) return;
      per.passes++;
      per.passed.push(word.w);
      per.idx++;
    }
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'ready') play(s, ctx);
    else if (s.stage === 'play') results(s, ctx);
    else next(s, ctx);
    ctx.update();
  },

  screen(s, ctx) {
    return {
      key: `mimica-${s.turn}-${s.stage}`,
      stage: s.stage,
      turn: s.turn,
      turns: s.turns,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      teams: ctx.teams.map((t) => {
        const per = s.per[t.id] || { got: [], passed: [] };
        return {
          teamId: t.id,
          actor: t.players[s.turn % 2],
          guesser: t.players[1 - (s.turn % 2)],
          count: per.got.length,
          got: s.stage === 'results' ? per.got : undefined,
          passed: s.stage === 'results' ? per.passed : undefined,
        };
      }),
    };
  },

  team(s, ctx, team) {
    const per = s.per[team.id];
    const v = {
      key: `mimica-${s.turn}-${s.stage}`,
      stage: s.stage,
      turn: s.turn,
      turns: s.turns,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      actor: team.players[s.turn % 2],
      guesser: team.players[1 - (s.turn % 2)],
      count: per ? per.got.length : 0,
      pointsEach: ctx.points('mimica'),
    };
    if (per && s.stage === 'play') {
      const w = current(per, ctx);
      v.word = w.w;
      v.cat = w.cat;
      v.idx = per.idx;
      v.passesLeft = MAX_PASSES - per.passes;
    }
    if (per && s.stage === 'results') {
      v.got = per.got;
      v.passed = per.passed;
    }
    return v;
  },
};
