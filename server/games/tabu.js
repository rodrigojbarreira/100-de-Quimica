'use strict';

const READY_SECONDS = 7;
const RESULTS_SECONDS = 12;
const MAX_PASSES = 3;
const GOAL = 5; // palavras por turno: com 5 a equipa já ganhou o máximo do turno

function prepare(s, ctx) {
  s.stage = 'ready';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { deck: [], idx: 0, got: [], passed: [], banned: [], passes: 0, pts: 0 };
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

const penalty = (s) => Math.round(s.each / 2);

function current(per, ctx) {
  if (per.idx >= per.deck.length) per.deck.push(...ctx.pick('tabu', 1)); // uma de cada vez: só conta como vista a que aparece
  return per.deck[per.idx];
}

module.exports = {
  id: 'tabu',
  name: 'Palavra proibida',
  icon: '🤐',
  category: 'Comunicação',
  chemistry: true,
  description: 'Descreve a palavra sem dizer nenhuma das palavras proibidas.',
  rules: [
    'Quem descreve fica com o telemóvel e vê a palavra e as palavras proibidas.',
    'Não se pode dizer a palavra, nenhuma proibida, nem partes delas. Gestos também não!',
    'Se escapar uma proibida, toquem em "Disse uma proibida": perdem pontos e passa à seguinte.',
    'Podem passar até 3 palavras. Com 5 certas ganham o máximo do turno. No turno seguinte trocam de papéis.',
  ],
  minTeams: 1,
  options: [
    { key: 'turns', label: 'Turnos (alternam quem descreve)', min: 2, max: 6, step: 2, default: 2 },
    { key: 'time', label: 'Segundos por turno', min: 30, max: 120, step: 15, default: 60 },
  ],

  start(ctx, opts) {
    const s = { each: ctx.share(opts.turns * GOAL), turn: 0, turns: opts.turns, time: opts.time, stage: 'ready', per: {} };
    prepare(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (s.stage !== 'play' || p.turn !== s.turn) return;
    const per = s.per[team.id];
    if (!per || per.got.length >= GOAL || p.idx !== per.idx) return; // evita toques repetidos
    const word = current(per, ctx);
    if (type === 'got') {
      per.got.push(word.w);
      per.pts += s.each;
      ctx.award(team.id, s.each, 'Palavra proibida');
      per.idx++;
      if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].got.length >= GOAL)) ctx.setTimer(1.5, () => results(s, ctx));
    } else if (type === 'pass') {
      if (per.passes >= MAX_PASSES) return;
      per.passes++;
      per.passed.push(word.w);
      per.idx++;
    } else if (type === 'banned') {
      per.banned.push(word.w);
      const pen = Math.min(per.pts, penalty(s)); // nunca fica abaixo de zero no turno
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
          goal: GOAL,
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
      pointsEach: s.each,
      penalty: penalty(s),
      goal: GOAL,
      full: !!per && per.got.length >= GOAL,
    };
    if (per && s.stage === 'play' && !v.full) {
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
