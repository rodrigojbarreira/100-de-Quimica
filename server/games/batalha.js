'use strict';

const READY_SECONDS = 7;
const VOTE_SECONDS = 30;
const RESULTS_SECONDS = 12;

const did = (s, teamId) => `batalha-${s.round}-${teamId}`;

function prepare(s, ctx) {
  s.stage = 'ready';
  s.theme = ctx.pick('frases', 1)[0].f;
  s.submitted = {};
  s.votes = {};
  s.tally = null;
  ctx.setTimer(READY_SECONDS, () => draw(s, ctx));
}

function draw(s, ctx) {
  if (s.stage !== 'ready') return;
  s.stage = 'draw';
  ctx.setTimer(s.time, () => vote(s, ctx));
  ctx.update();
}

/** Só entram na votação os desenhos que têm pelo menos um traço. */
function entries(s, ctx) {
  return ctx.teams.filter((t) => ctx.drawingSize(did(s, t.id)) > 0).map((t) => ({ teamId: t.id, did: did(s, t.id) }));
}

function vote(s, ctx) {
  if (s.stage !== 'draw') return;
  for (const t of ctx.teams) ctx.lockDrawing(did(s, t.id));
  const list = entries(s, ctx);
  if (list.length < 2) return results(s, ctx, true);
  s.stage = 'vote';
  s.entries = list;
  ctx.setTimer(VOTE_SECONDS, () => results(s, ctx));
  ctx.update();
}

/** Quem pode votar: tem de haver pelo menos um desenho de outra equipa. */
function canVote(s, teamId) {
  return (s.entries || []).some((e) => e.teamId !== teamId);
}

function results(s, ctx, skipped) {
  if (s.stage === 'results') return;
  s.stage = 'results';
  const count = {};
  for (const teamId of Object.values(s.votes)) count[teamId] = (count[teamId] || 0) + 1;
  s.tally = (skipped ? entries(s, ctx) : s.entries || [])
    .map((e) => ({ ...e, votes: count[e.teamId] || 0 }))
    .sort((a, b) => b.votes - a.votes);
  const best = s.tally.length ? s.tally[0].votes : 0;
  for (const e of s.tally) {
    e.pts = e.votes * ctx.points('batalhaVote') + (best > 0 && e.votes === best ? ctx.points('batalhaWin') : 0);
    if (e.pts) ctx.award(e.teamId, e.pts, 'Batalha de desenhos');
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
  id: 'batalha',
  name: 'Batalha de desenhos',
  icon: '⚔️',
  category: 'Desenho',
  description: 'Todas as equipas desenham o mesmo tema. Depois votam no melhor desenho!',
  rules: [
    'O tema aparece na TV e no telemóvel. Todas as equipas desenham ao mesmo tempo.',
    'Desenha quem o telemóvel indicar, mas o colega pode dar ideias.',
    'No fim, cada equipa vota no melhor desenho (não vale votar no vosso).',
    'Cada voto dá pontos e o desenho mais votado ganha um bónus.',
  ],
  minTeams: 2,
  options: [
    { key: 'rounds', label: 'Rondas (alternam quem desenha)', min: 1, max: 4, step: 1, default: 2 },
    { key: 'time', label: 'Segundos para desenhar', min: 30, max: 150, step: 10, default: 70 },
  ],

  start(ctx, opts) {
    const s = { round: 0, rounds: opts.rounds, time: opts.time, stage: 'ready', theme: '', submitted: {}, votes: {}, entries: [], tally: null };
    prepare(s, ctx);
    return s;
  },

  canDraw(s, ctx, team, d) {
    return s.stage === 'draw' && !s.submitted[team.id] && d === did(s, team.id);
  },

  onTeam(s, ctx, team, type, p) {
    if (p.round !== s.round) return;
    if (type === 'submit' && s.stage === 'draw' && !s.submitted[team.id]) {
      s.submitted[team.id] = true;
      ctx.lockDrawing(did(s, team.id));
      if (ctx.teams.every((t) => s.submitted[t.id])) ctx.setTimer(1.2, () => vote(s, ctx));
    }
    if (type === 'vote' && s.stage === 'vote' && !s.votes[team.id]) {
      const e = s.entries.find((x) => x.teamId === p.teamId);
      if (!e || e.teamId === team.id) return; // não se vota no próprio desenho
      s.votes[team.id] = e.teamId;
      if (ctx.teams.every((t) => s.votes[t.id] || !canVote(s, t.id))) ctx.setTimer(1.5, () => results(s, ctx));
    }
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'ready') draw(s, ctx);
    else if (s.stage === 'draw') vote(s, ctx);
    else if (s.stage === 'vote') results(s, ctx);
    else next(s, ctx);
    ctx.update();
  },

  screen(s, ctx) {
    const v = {
      key: `batalha-${s.round}-${s.stage}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      theme: s.theme,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.stage === 'vote' ? VOTE_SECONDS : s.time,
    };
    if (s.stage === 'ready' || s.stage === 'draw') {
      v.teams = ctx.teams.map((t) => ({ teamId: t.id, did: did(s, t.id), drawer: t.players[s.round % 2], done: !!s.submitted[t.id] }));
    }
    if (s.stage === 'vote') {
      v.entries = s.entries;
      v.voted = Object.keys(s.votes).length;
    }
    if (s.stage === 'results') v.tally = s.tally;
    return v;
  },

  team(s, ctx, team) {
    const v = {
      key: `batalha-${s.round}-${s.stage}`,
      stage: s.stage,
      round: s.round,
      rounds: s.rounds,
      theme: s.theme,
      deadline: ctx.deadline(),
      total: s.stage === 'ready' ? READY_SECONDS : s.stage === 'vote' ? VOTE_SECONDS : s.time,
      drawer: team.players[s.round % 2],
      helper: team.players[1 - (s.round % 2)],
    };
    if (s.stage === 'draw') {
      v.did = did(s, team.id);
      v.submitted = !!s.submitted[team.id];
      v.key += v.submitted ? '-done' : '';
    }
    if (s.stage === 'vote') {
      v.voted = !!s.votes[team.id];
      v.options = v.voted ? [] : s.entries.filter((e) => e.teamId !== team.id);
      v.key += v.voted ? '-done' : '';
    }
    if (s.stage === 'results') {
      const mine = (s.tally || []).find((e) => e.teamId === team.id);
      v.votes = mine ? mine.votes : 0;
      v.pts = mine ? mine.pts : 0;
      v.winner = !!(mine && mine.votes > 0 && s.tally[0].votes === mine.votes);
    }
    return v;
  },
};
