'use strict';
const { cleanText, similarity } = require('../util');

const REVEAL_SECONDS = 9;

// ---------------- Quem é mais provável…? ----------------
// Cada jogador aponta, em segredo, um dos dois nomes da equipa. Se apontarem a mesma pessoa, ganham pontos.

function duplaAsk(s, ctx) {
  s.stage = 'answer';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { a: null, b: null };
  ctx.setTimer(s.time, () => duplaReveal(s, ctx));
}

function duplaReveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  for (const t of ctx.teams) {
    const p = s.per[t.id];
    p.ok = p.a != null && p.b != null && p.a === p.b;
    p.pts = p.ok ? s.each : 0;
    if (p.pts) ctx.award(t.id, p.pts, 'Quem é mais provável?');
  }
  ctx.setTimer(REVEAL_SECONDS, () => duplaNext(s, ctx));
}

function duplaNext(s, ctx) {
  if (s.stage !== 'reveal') return;
  s.i++;
  if (s.i >= s.qs.length) return ctx.finish();
  duplaAsk(s, ctx);
  ctx.update();
}

/** Quem responde primeiro troca a cada pergunta. */
function order(s) {
  return s.i % 2 === 0 ? [0, 1] : [1, 0];
}

function pickName(team, v) {
  return v == null ? null : team.players[v];
}

const dupla = {
  id: 'dupla',
  name: 'Quem é mais provável?',
  icon: '👉',
  category: 'Cumplicidade',
  chemistry: true,
  description: 'Quem é mais provável de adormecer no sofá? Cada um aponta em segredo. Apontaram a mesma pessoa?',
  rules: [
    'Aparece uma pergunta como "Quem é mais provável de perder as chaves?".',
    'Um de cada vez, e sem o colega ver, cada um escolhe um dos dois nomes.',
    'Se os dois apontarem a mesma pessoa, ganham pontos.',
    'Sejam sinceros: a revelação mostra quem apontou quem!',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 2, max: 12, step: 1, default: 5 },
    { key: 'time', label: 'Segundos por pergunta', min: 20, max: 90, step: 5, default: 40 },
  ],

  start(ctx, opts) {
    const s = { qs: ctx.pick('dupla', opts.count), each: ctx.share(opts.count), i: 0, time: opts.time, stage: 'answer', per: {} };
    duplaAsk(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (type !== 'pick' || s.stage !== 'answer' || p.i !== s.i) return;
    const per = s.per[team.id];
    const v = Number(p.value);
    if (!per || (v !== 0 && v !== 1)) return;
    const [first, second] = order(s);
    if (p.who === first && per.a == null) per.a = v;
    else if (p.who === second && per.a != null && per.b == null) per.b = v;
    else return;
    if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].b != null)) ctx.setTimer(1.5, () => duplaReveal(s, ctx));
  },

  onHost(s, ctx, type) {
    if (type !== 'next') return;
    if (s.stage === 'answer') duplaReveal(s, ctx);
    else duplaNext(s, ctx);
    ctx.update();
  },

  screen(s, ctx) {
    const q = s.qs[s.i];
    const v = {
      key: `dupla-${s.i}-${s.stage}`,
      stage: s.stage,
      i: s.i,
      n: s.qs.length,
      text: q.q,
      deadline: ctx.deadline(),
      total: s.time,
      progress: ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        return { teamId: t.id, step: p.b != null ? 2 : p.a != null ? 1 : 0 };
      }),
    };
    if (s.stage === 'reveal') {
      v.results = ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        const [first, second] = order(s);
        return {
          teamId: t.id,
          picks: [
            { who: t.players[first], pick: pickName(t, p.a) },
            { who: t.players[second], pick: pickName(t, p.b) },
          ],
          ok: !!p.ok,
          pts: p.pts || 0,
        };
      });
    }
    return v;
  },

  team(s, ctx, team) {
    const q = s.qs[s.i];
    const p = s.per[team.id] || {};
    const [first, second] = order(s);
    const step = s.stage === 'reveal' ? 'reveal' : p.a == null ? 'first' : p.b == null ? 'second' : 'done';
    const v = {
      key: `dupla-${s.i}-${step}`,
      stage: s.stage,
      step,
      i: s.i,
      n: s.qs.length,
      deadline: ctx.deadline(),
      total: s.time,
      text: q.q,
      players: team.players,
      first,
      second,
    };
    if (s.stage === 'reveal') {
      v.picks = [
        { who: team.players[first], pick: pickName(team, p.a) },
        { who: team.players[second], pick: pickName(team, p.b) },
      ];
      v.ok = !!p.ok;
      v.pts = p.pts || 0;
    }
    return v;
  },
};

// ---------------- Em sintonia ----------------

function sinAsk(s, ctx) {
  s.stage = 'answer';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { a: null, b: null };
  ctx.setTimer(s.time, () => sinReveal(s, ctx));
}

function sinPoints(s, level) {
  return level === 2 ? s.each : level === 1 ? Math.round(s.each / 2) : 0;
}

function sinReveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  for (const t of ctx.teams) {
    const p = s.per[t.id];
    p.level = p.a && p.b ? similarity(p.a, p.b) : 0;
    // combinar uma palavra e escrevê-la sempre não vale: cada resposta só conta uma vez por jogo
    const said = (s.said[t.id] = s.said[t.id] || []);
    p.repeated = p.level > 0 && said.some((x) => similarity(x, p.a) === 2);
    if (p.repeated) p.level = 0;
    else if (p.level) said.push(p.a);
    p.pts = sinPoints(s, p.level);
    if (p.pts) ctx.award(t.id, p.pts, 'Em sintonia');
  }
  ctx.setTimer(REVEAL_SECONDS, () => sinNext(s, ctx));
}

function sinNext(s, ctx) {
  if (s.stage !== 'reveal') return;
  s.i++;
  if (s.i >= s.qs.length) return ctx.finish();
  sinAsk(s, ctx);
  ctx.update();
}

const sintonia = {
  id: 'sintonia',
  name: 'Em sintonia',
  icon: '🎯',
  category: 'Cumplicidade',
  chemistry: true,
  description: 'Os dois respondem à mesma pergunta, cada um sem ver o outro. Pensam igual?',
  rules: [
    'Primeiro responde um, escrevendo a resposta. O colega não espreita.',
    'Depois responde o outro, sem ver o que foi escrito.',
    'Respostas iguais valem a pontuação máxima. Parecidas valem metade.',
    'Não vale combinar: a mesma resposta só conta uma vez em todo o jogo.',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 2, max: 10, step: 1, default: 4 },
    { key: 'time', label: 'Segundos por pergunta', min: 30, max: 120, step: 5, default: 50 },
  ],

  start(ctx, opts) {
    const s = { qs: ctx.pick('sintonia', opts.count), each: ctx.share(opts.count), i: 0, time: opts.time, stage: 'answer', per: {}, said: {} };
    sinAsk(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (type !== 'say' || s.stage !== 'answer' || p.i !== s.i) return;
    const per = s.per[team.id];
    const text = cleanText(p.text, 40);
    if (!per || !text) return;
    if (p.who === 0 && per.a == null) per.a = text;
    else if (p.who === 1 && per.a != null && per.b == null) per.b = text;
    else return;
    if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].b != null)) ctx.setTimer(1.5, () => sinReveal(s, ctx));
  },

  onHost(s, ctx, type, p) {
    if (type === 'next') {
      if (s.stage === 'answer') sinReveal(s, ctx);
      else sinNext(s, ctx);
    }
    if (type === 'toggle' && s.stage === 'reveal') {
      const per = s.per[p.teamId];
      if (!per) return;
      if (per.pts) ctx.award(p.teamId, -per.pts, 'Correção do anfitrião');
      per.repeated = false;
      per.level = per.level === 2 ? 0 : per.level === 1 ? 2 : 1;
      per.pts = sinPoints(s, per.level);
      if (per.pts) ctx.award(p.teamId, per.pts, 'Correção do anfitrião');
    }
    ctx.update();
  },

  screen(s, ctx) {
    const q = s.qs[s.i];
    const v = {
      key: `sintonia-${s.i}-${s.stage}`,
      stage: s.stage,
      i: s.i,
      n: s.qs.length,
      text: q.q,
      deadline: ctx.deadline(),
      total: s.time,
      progress: ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        return { teamId: t.id, step: p.b != null ? 2 : p.a != null ? 1 : 0 };
      }),
    };
    if (s.stage === 'reveal') {
      v.results = ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        return { teamId: t.id, names: t.players, a: p.a, b: p.b, level: p.level || 0, repeated: !!p.repeated, pts: p.pts || 0 };
      });
    }
    return v;
  },

  team(s, ctx, team) {
    const q = s.qs[s.i];
    const p = s.per[team.id] || {};
    const step = s.stage === 'reveal' ? 'reveal' : p.a == null ? 'p0' : p.b == null ? 'p1' : 'done';
    const v = {
      key: `sintonia-${s.i}-${step}`,
      stage: s.stage,
      step,
      i: s.i,
      n: s.qs.length,
      text: q.q,
      players: team.players,
      deadline: ctx.deadline(),
      total: s.time,
    };
    if (s.stage === 'reveal') Object.assign(v, { a: p.a, b: p.b, level: p.level || 0, repeated: !!p.repeated, pts: p.pts || 0 });
    return v;
  },
};

module.exports = [dupla, sintonia];
