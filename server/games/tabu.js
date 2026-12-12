'use strict';

const READY_SECONDS = 7;
const RESULTS_SECONDS = 12;
const MAX_PASSES = 3;

function prepare(s, ctx) {
  s.stage = 'ready';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { deck: ctx.pick('tabu', 10), idx: 0, got: [], passed: [], banned: [], passes: 0, pts: 0 };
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
  if (per.idx >= per.deck.length) per.deck.push(...ctx.pick('tabu', 6));
  return per.deck[per.idx];
}

module.exports = {
  id: 'tabu',
  name: 'Palavra proibida',
  icon: '🤐',
  category: 'Comunicação',
  description: 'Descreve a palavra sem dizer nenhuma das palavras proibidas.',
  rules: [
    'Quem descreve fica com o telemóvel e vê a palavra e as palavras proibidas.',
    'Não se pode dizer a palavra, nenhuma proibida, nem partes delas. Gestos também não!',
    'Se escapar uma proibida, toquem em "Disse uma proibida": perdem pontos e passa à seguinte.',
    'Podem passar até 3 palavras. No turno seguinte trocam de papéis.',
  ],
  minTeams: 1,
  options: [
    { key: 'turns', label: 'Turnos (alternam quem descreve)', min: 2, max: 6, step: 2, default: 2 },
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
      per.pts += ctx.points('tabu');
      ctx.award(team.id, ctx.points('tabu'), 'Palavra proibida');
      per.idx++;
    } else if (type === 'pass') {
      if (per.passes >= MAX_PASSES) return;
      per.passes++;
      per.passed.push(word.w);
      per.idx++;
    } else if (type === 'banned') {
      per.banned.push(word.w);
      const pen = ctx.points('tabuPenalty');
      if (pen) {
        per.pts -= pen;
        ctx.award(team.id, -pen, 'Palavra proibida (penalização)');
      }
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
      key: `tabu-${s.turn}-${s.stage}`,
      stage: s.stage,
      turn: s.turn,
      turns: s.turns,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      teams: ctx.teams.map((t) => {
        const per = s.per[t.id] || { got: [], passed: [], banned: [], pts: 0 };
        return {
          teamId: t.id,
          speaker: t.players[s.turn % 2],
          guesser: t.players[1 - (s.turn % 2)],
          count: per.got.length,
          slips: per.banned.length,
          pts: per.pts,
          got: s.stage === 'results' ? per.got : undefined,
          passed: s.stage === 'results' ? per.passed : undefined,
          banned: s.stage === 'results' ? per.banned : undefined,
        };
      }),
    };
  },

  team(s, ctx, team) {
    const per = s.per[team.id];
    const v = {
      key: `tabu-${s.turn}-${s.stage}`,
      stage: s.stage,
      turn: s.turn,
      turns: s.turns,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.time,
      speaker: team.players[s.turn % 2],
      guesser: team.players[1 - (s.turn % 2)],
      count: per ? per.got.length : 0,
      pointsEach: ctx.points('tabu'),
      penalty: ctx.points('tabuPenalty'),
    };
    if (per && s.stage === 'play') {
      const w = current(per, ctx);
      v.word = w.w;
      v.banned = w.banned;
      v.idx = per.idx;
      v.passesLeft = MAX_PASSES - per.passes;
    }
    if (per && s.stage === 'results') {
      v.got = per.got;
      v.passed = per.passed;
      v.slips = per.banned;
      v.pts = per.pts;
    }
    return v;
  },
};
