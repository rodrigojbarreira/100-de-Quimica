'use strict';

const TIME = 30;

function reveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  const list = ctx.teams
    .map((t) => ({ teamId: t.id, ...(s.answers[t.id] || {}) }))
    .map((a) => ({ ...a, diff: a.value == null ? Infinity : Math.abs(a.value - s.q.answer) }))
    .sort((a, b) => a.diff - b.diff || (a.at || Infinity) - (b.at || Infinity));
  s.results = list;
  s.winner = list[0] && list[0].diff !== Infinity ? list[0].teamId : list[0] && list[0].teamId;
  if (s.winner) ctx.award(s.winner, 1, 'Desempate');
  ctx.setTimer(10, () => ctx.finish());
}

module.exports = {
  id: 'desempate',
  name: 'Pergunta de desempate',
  icon: '⚖️',
  category: 'Final',
  description: 'Há um empate no primeiro lugar! Quem ficar mais perto da resposta certa ganha.',
  rules: ['Só as equipas empatadas respondem.', 'Escrevam um número. Ganha quem ficar mais perto.', 'Se houver empate, ganha quem respondeu primeiro.'],
  hidden: true,
  minTeams: 2,
  options: [],

  start(ctx) {
    const [q] = ctx.pick('tiebreak', 1);
    const s = { q, stage: 'answer', answers: {}, results: null, winner: null };
    ctx.setTimer(TIME, () => reveal(s, ctx));
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (type !== 'answer' || s.stage !== 'answer' || s.answers[team.id]) return;
    const value = Number(String(p.value).replace(',', '.'));
    if (!Number.isFinite(value)) return;
    s.answers[team.id] = { value, at: Date.now() };
    if (ctx.teams.every((t) => s.answers[t.id])) ctx.setTimer(1.2, () => reveal(s, ctx));
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'answer') reveal(s, ctx);
    else ctx.finish();
    ctx.update();
  },

  screen(s, ctx) {
    return {
      key: `desempate-${s.stage}`,
      stage: s.stage,
      text: s.q.q,
      deadline: ctx.deadline(),
      total: TIME,
      answered: Object.keys(s.answers),
      answer: s.stage === 'reveal' ? s.q.answer : undefined,
      results: s.stage === 'reveal' ? s.results.map((r) => ({ teamId: r.teamId, value: r.value })) : undefined,
      winner: s.winner,
    };
  },

  team(s, ctx, team) {
    const a = s.answers[team.id];
    return {
      key: `desempate-${s.stage}-${a ? 1 : 0}`,
      stage: s.stage,
      text: s.q.q,
      deadline: ctx.deadline(),
      total: TIME,
      mine: a ? a.value : null,
      answer: s.stage === 'reveal' ? s.q.answer : undefined,
      won: s.winner === team.id,
    };
  },
};
