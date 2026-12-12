'use strict';
const { cleanText, similarity } = require('../util');

const REVEAL_SECONDS = 9;

// ---------------- Quanto conheces a tua dupla ----------------

function duplaAsk(s, ctx) {
  s.stage = 'answer';
  s.per = {};
  for (const t of ctx.teams) s.per[t.id] = { subject: null, guess: null };
  ctx.setTimer(s.time, () => duplaReveal(s, ctx));
}

function duplaReveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  for (const t of ctx.teams) {
    const p = s.per[t.id];
    p.ok = p.subject != null && p.guess != null && p.subject === p.guess;
    p.pts = p.ok ? ctx.points('dupla') : 0;
    if (p.pts) ctx.award(t.id, p.pts, 'Quanto conheces a tua dupla');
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

const dupla = {
  id: 'dupla',
  name: 'Quanto conheces a tua dupla?',
  icon: '💞',
  category: 'Cumplicidade',
  description: 'Um responde em segredo sobre si próprio. O outro tenta adivinhar.',
  rules: [
    'O telemóvel diz quem responde primeiro. O colega não pode espreitar!',
    'Depois passam o telemóvel e o outro tenta adivinhar a resposta.',
    'Se coincidirem, ganham pontos. As respostas aparecem na TV.',
    'Em cada pergunta os papéis trocam.',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 2, max: 12, step: 1, default: 4 },
    { key: 'time', label: 'Segundos por pergunta', min: 30, max: 120, step: 5, default: 60 },
  ],

  start(ctx, opts) {
    const s = { qs: ctx.pick('dupla', opts.count), i: 0, time: opts.time, stage: 'answer', per: {} };
    duplaAsk(s, ctx);
    return s;
  },

  roles(s, team) {
    const subj = s.i % 2;
    return { subjectName: team.players[subj], guesserName: team.players[1 - subj] };
  },

  onTeam(s, ctx, team, type, p) {
    if (s.stage !== 'answer' || p.i !== s.i) return;
    const per = s.per[team.id];
    const q = s.qs[s.i];
    const v = Number(p.value);
    if (!per || !Number.isInteger(v) || v < 0 || v >= q.options.length) return;
    if (type === 'subject' && per.subject == null) per.subject = v;
    else if (type === 'guess' && per.subject != null && per.guess == null) per.guess = v;
    else return;
    if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].guess != null)) ctx.setTimer(1.5, () => duplaReveal(s, ctx));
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
      text: q.other.replace('de {n}', 'da tua dupla').replace('{n}', 'a tua dupla'),
      options: q.options,
      deadline: ctx.deadline(),
      total: s.time,
      progress: ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        return { teamId: t.id, step: p.guess != null ? 2 : p.subject != null ? 1 : 0 };
      }),
    };
    if (s.stage === 'reveal') {
      v.results = ctx.teams.map((t) => {
        const p = s.per[t.id] || {};
        const r = dupla.roles(s, t);
        return {
          teamId: t.id,
          subjectName: r.subjectName,
          guesserName: r.guesserName,
          question: q.other.replace('{n}', r.subjectName),
          subject: p.subject != null ? q.options[p.subject] : null,
          guess: p.guess != null ? q.options[p.guess] : null,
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
    const r = dupla.roles(s, team);
    const step = s.stage === 'reveal' ? 'reveal' : p.subject == null ? 'subject' : p.guess == null ? 'guess' : 'done';
    const v = {
      key: `dupla-${s.i}-${step}`,
      stage: s.stage,
      step,
      i: s.i,
      n: s.qs.length,
      deadline: ctx.deadline(),
      total: s.time,
      ...r,
      options: q.options,
      selfText: q.self,
      otherText: q.other.replace('{n}', r.subjectName),
    };
    if (s.stage === 'reveal') {
      v.subject = p.subject != null ? q.options[p.subject] : null;
      v.guess = p.guess != null ? q.options[p.guess] : null;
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

function sinPoints(ctx, level) {
  return level === 2 ? ctx.points('sintonia') : level === 1 ? ctx.points('sintoniaPartial') : 0;
}

function sinReveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  for (const t of ctx.teams) {
    const p = s.per[t.id];
    p.level = p.a && p.b ? similarity(p.a, p.b) : 0;
    p.pts = sinPoints(ctx, p.level);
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
  description: 'Os dois respondem à mesma pergunta, cada um sem ver o outro. Pensam igual?',
  rules: [
    'Primeiro responde um, escrevendo a resposta. O colega não espreita.',
    'Depois responde o outro, sem ver o que foi escrito.',
    'Respostas iguais valem a pontuação máxima. Parecidas valem metade.',
    'O anfitrião pode corrigir a decisão se a máquina se enganar.',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 2, max: 10, step: 1, default: 4 },
    { key: 'time', label: 'Segundos por pergunta', min: 30, max: 120, step: 5, default: 50 },
  ],

  start(ctx, opts) {
    const s = { qs: ctx.pick('sintonia', opts.count), i: 0, time: opts.time, stage: 'answer', per: {} };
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
      per.level = per.level === 2 ? 0 : per.level === 1 ? 2 : 1;
      per.pts = sinPoints(ctx, per.level);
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
        return { teamId: t.id, names: t.players, a: p.a, b: p.b, level: p.level || 0, pts: p.pts || 0 };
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
    if (s.stage === 'reveal') Object.assign(v, { a: p.a, b: p.b, level: p.level || 0, pts: p.pts || 0 });
    return v;
  },
};

module.exports = [dupla, sintonia];
