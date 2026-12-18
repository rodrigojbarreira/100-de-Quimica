'use strict';
const { cleanText } = require('../util');

const revealSeconds = (s) => (s.chains.length > 5 ? 3 : 4.5); // com muitas equipas, a revelação anda mais depressa
const VOTE_SECONDS = 35;
const RESULTS_SECONDS = 14;
const EMPTY_TEXT = '(ficou em branco)';

const stepType = (k) => (k % 2 === 0 ? 'draw' : 'text');
const did = (c, k) => `gartic-${c}-${k}`;

function chainFor(s, teamIndex) {
  const n = s.order.length;
  return (((teamIndex - s.k) % n) + n) % n;
}

function startStep(s, ctx) {
  s.stage = 'step';
  s.submitted = {};
  s.drafts = {};
  ctx.setTimer(stepType(s.k) === 'draw' ? s.drawTime : s.writeTime, () => commit(s, ctx));
}

function commit(s, ctx) {
  if (s.stage !== 'step') return;
  const type = stepType(s.k);
  s.order.forEach((teamId, j) => {
    const c = chainFor(s, j);
    const chain = s.chains[c];
    if (type === 'draw') {
      const d = did(c, s.k);
      ctx.lockDrawing(d);
      chain.items.push({ type: 'draw', teamId, did: d, empty: !ctx.drawingSize(d) });
      if (ctx.drawingSize(d) > 0) ctx.award(teamId, s.stepPts, 'Telefone estragado');
    } else {
      const text = s.submitted[teamId] || cleanText(s.drafts[teamId], 60) || EMPTY_TEXT;
      chain.items.push({ type: 'text', teamId, text });
      if (text !== EMPTY_TEXT) ctx.award(teamId, s.stepPts, 'Telefone estragado');
    }
  });
  s.k++;
  if (s.k >= s.S) {
    s.stage = 'reveal';
    s.reveal = { c: 0, k: 0 };
    ctx.setTimer(revealSeconds(s), () => revealNext(s, ctx));
  } else startStep(s, ctx);
  ctx.update();
}

function revealNext(s, ctx) {
  if (s.stage !== 'reveal') return;
  const chain = s.chains[s.reveal.c];
  if (s.reveal.k < chain.items.length - 1) s.reveal.k++;
  else if (s.reveal.c < s.chains.length - 1) s.reveal = { c: s.reveal.c + 1, k: 0 };
  else return startVote(s, ctx);
  const isEnd = s.reveal.k === s.chains[s.reveal.c].items.length - 1;
  ctx.setTimer(revealSeconds(s) + (isEnd ? 3 : 0), () => revealNext(s, ctx));
  ctx.update();
}

/** Desenhos que vão a votos (os que ficaram em branco não entram). */
function drawingsFor(s) {
  const list = [];
  s.chains.forEach((chain) => {
    chain.items.forEach((it, k) => {
      if (it.type === 'draw' && !it.empty) list.push({ did: it.did, teamId: it.teamId, prompt: chain.items[k - 1].text });
    });
  });
  return list;
}

function startVote(s, ctx) {
  const list = drawingsFor(s);
  const authors = new Set(list.map((d) => d.teamId));
  if (authors.size < 2) return showResults(s, ctx);
  s.stage = 'vote';
  s.votes = {};
  ctx.setTimer(VOTE_SECONDS, () => showResults(s, ctx));
  ctx.update();
}

function showResults(s, ctx) {
  if (s.stage === 'results') return;
  s.stage = 'results';
  const count = {};
  for (const d of Object.values(s.votes || {})) count[d] = (count[d] || 0) + 1;
  s.tally = drawingsFor(s)
    .map((d) => ({ ...d, votes: count[d.did] || 0 }))
    .sort((a, b) => b.votes - a.votes);
  // a equipa com mais votos ganha o máximo da votação; as outras, em proporção
  const byTeam = {};
  for (const d of s.tally) byTeam[d.teamId] = (byTeam[d.teamId] || 0) + d.votes;
  const best = Math.max(0, ...Object.values(byTeam));
  s.votePts = {};
  for (const [teamId, votes] of Object.entries(byTeam)) {
    if (!votes) continue;
    s.votePts[teamId] = Math.round((s.voteMax * votes) / best);
    ctx.award(teamId, s.votePts[teamId], 'Votos no Telefone estragado');
  }
  ctx.setTimer(RESULTS_SECONDS, () => ctx.finish());
  ctx.update();
}

module.exports = {
  id: 'gartic',
  name: 'Telefone estragado',
  icon: '📞',
  category: 'Desenho coletivo',
  description: 'Frases viram desenhos, desenhos viram frases… e passam de equipa em equipa!',
  rules: [
    'Cada equipa recebe uma frase e desenha-a.',
    'O desenho passa à equipa seguinte, que escreve o que acha que é.',
    'Essa frase passa à seguinte, que a desenha… e assim por diante.',
    'No fim, a TV mostra como cada frase se transformou. Depois votam no melhor desenho!',
  ],
  minTeams: 3, // com 2 equipas cada uma só podia votar na outra
  options: [
    { key: 'steps', label: 'Etapas máximas (limitado ao nº de equipas)', min: 2, max: 8, step: 1, default: 6 },
    { key: 'drawTime', label: 'Segundos para desenhar', min: 30, max: 120, step: 10, default: 60 },
    { key: 'writeTime', label: 'Segundos para escrever', min: 15, max: 60, step: 5, default: 35 },
  ],

  start(ctx, opts) {
    const order = ctx.teams.map((t) => t.id);
    const phrases = ctx.pick('frases', order.length);
    const s = {
      order,
      S: Math.max(2, Math.min(opts.steps, order.length)),
      k: 0,
      drawTime: opts.drawTime,
      writeTime: opts.writeTime,
      stage: 'step',
      chains: order.map((teamId, i) => ({ origin: teamId, items: [{ type: 'text', teamId: null, text: phrases[i % phrases.length].f }] })),
      submitted: {},
      drafts: {},
      reveal: null,
      votes: {},
      tally: null,
    };
    // metade dos pontos por completar as etapas, metade pela votação
    const max = ctx.share(1);
    s.stepPts = Math.floor(max / 2 / s.S);
    s.voteMax = max - s.stepPts * s.S;
    startStep(s, ctx);
    return s;
  },

  canDraw(s, ctx, team, d) {
    if (s.stage !== 'step' || stepType(s.k) !== 'draw' || s.submitted[team.id]) return false;
    const j = s.order.indexOf(team.id);
    return j >= 0 && d === did(chainFor(s, j), s.k);
  },

  onTeam(s, ctx, team, type, p) {
    if (s.stage === 'step' && p.k === s.k) {
      if (s.submitted[team.id]) return;
      if (type === 'draft') s.drafts[team.id] = cleanText(p.text, 60);
      if (type === 'submit') {
        if (stepType(s.k) === 'text') {
          const text = cleanText(p.text, 60);
          if (!text) return;
          s.submitted[team.id] = text;
        } else s.submitted[team.id] = true;
        if (s.order.every((id) => s.submitted[id] || !ctx.team(id))) ctx.setTimer(1.2, () => commit(s, ctx));
      }
      return;
    }
    if (s.stage === 'vote' && type === 'vote' && !s.votes[team.id]) {
      const d = drawingsFor(s).find((x) => x.did === p.did);
      if (!d || d.teamId === team.id) return; // não se vota no próprio desenho
      s.votes[team.id] = d.did;
      if (s.order.every((id) => s.votes[id] || !ctx.team(id))) ctx.setTimer(1.5, () => showResults(s, ctx));
    }
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'step') commit(s, ctx);
    else if (s.stage === 'reveal') revealNext(s, ctx);
    else if (s.stage === 'vote') showResults(s, ctx);
    else ctx.finish();
    ctx.update();
  },

  screen(s, ctx) {
    const v = { stage: s.stage, k: s.k, S: s.S, deadline: ctx.deadline(), key: `gartic-${s.stage}-${s.k}` };
    if (s.stage === 'step') {
      v.type = stepType(s.k);
      v.total = v.type === 'draw' ? s.drawTime : s.writeTime;
      v.done = Object.keys(s.submitted);
      v.teams = s.order;
      if (v.type === 'draw') v.live = s.order.map((teamId, j) => ({ teamId, did: did(chainFor(s, j), s.k) }));
    }
    if (s.stage === 'reveal') {
      const chain = s.chains[s.reveal.c];
      v.key = `gartic-reveal-${s.reveal.c}`;
      v.chainIndex = s.reveal.c;
      v.chains = s.chains.length;
      v.items = chain.items.slice(0, s.reveal.k + 1);
      v.length = chain.items.length;
      v.origin = chain.origin;
    }
    if (s.stage === 'vote') {
      v.total = VOTE_SECONDS;
      v.voted = Object.keys(s.votes);
      v.drawings = drawingsFor(s);
    }
    if (s.stage === 'results') v.tally = s.tally;
    return v;
  },

  team(s, ctx, team) {
    const j = s.order.indexOf(team.id);
    const v = { stage: s.stage, k: s.k, S: s.S, deadline: ctx.deadline(), key: `gartic-${s.stage}-${s.k}` };
    if (s.stage === 'step') {
      v.key = `gartic-step-${s.k}-${s.submitted[team.id] ? 1 : 0}`;
      const c = chainFor(s, j);
      const chain = s.chains[c];
      v.type = stepType(s.k);
      v.total = v.type === 'draw' ? s.drawTime : s.writeTime;
      v.player = team.players[s.k % 2];
      v.submitted = !!s.submitted[team.id];
      if (v.type === 'draw') {
        v.prompt = chain.items[s.k].text;
        v.did = did(c, s.k);
      } else {
        v.promptDid = chain.items[s.k].did;
        v.draft = s.drafts[team.id] || '';
      }
    }
    if (s.stage === 'reveal') v.key = 'gartic-reveal';
    if (s.stage === 'vote') {
      v.total = VOTE_SECONDS;
      v.voted = s.votes[team.id] || null;
      v.options = drawingsFor(s)
        .filter((d) => d.teamId !== team.id)
        .map((d) => ({ did: d.did, prompt: d.prompt }));
      v.key = `gartic-vote-${v.voted ? 'done' : 'open'}`;
    }
    if (s.stage === 'results') {
      const mine = (s.tally || []).filter((d) => d.teamId === team.id);
      v.votesReceived = mine.reduce((a, d) => a + d.votes, 0);
      v.pts = (s.votePts && s.votePts[team.id]) || 0;
    }
    return v;
  },
};
