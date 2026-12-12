'use strict';
const { matches, cleanText } = require('../util');

const REVEAL_SECONDS = 7;
const DIFF = { 1: 'Fácil', 2: 'Média', 3: 'Difícil' };

function publicQuestion(q) {
  return {
    cat: q.cat,
    diff: q.diff,
    diffLabel: DIFF[q.diff],
    type: q.type,
    text: q.q,
    options: q.type === 'vf' ? ['Verdadeiro', 'Falso'] : q.type === 'mc' ? q.options : null,
  };
}

function correctText(q) {
  if (q.type === 'txt') return q.answer[0];
  if (q.type === 'vf') return q.answer === 0 ? 'Verdadeiro' : 'Falso';
  return q.options[q.answer];
}

function answerText(q, a) {
  if (a == null) return null;
  if (q.type === 'txt') return a;
  const opts = q.type === 'vf' ? ['Verdadeiro', 'Falso'] : q.options;
  return opts[a] != null ? opts[a] : null;
}

function scoreFor(ctx, s, q, ans) {
  if (!ans.ok) return 0;
  const base = ctx.points('quizCorrect') + (q.diff === 3 ? ctx.points('quizHardBonus') : 0);
  const bonus = Math.round(ctx.points('speedBonus') * Math.max(0, 1 - ans.elapsed / (s.time * 1000)));
  return base + bonus;
}

function ask(s, ctx) {
  s.stage = 'question';
  s.answers = {};
  s.askedAt = Date.now();
  ctx.setTimer(s.time, () => reveal(s, ctx));
}

function reveal(s, ctx) {
  if (s.stage !== 'question') return;
  s.stage = 'reveal';
  const q = s.qs[s.i];
  for (const t of ctx.teams) {
    const a = s.answers[t.id];
    if (!a) continue;
    a.pts = scoreFor(ctx, s, q, a);
    if (a.pts) ctx.award(t.id, a.pts, 'Conhecimento geral');
  }
  ctx.setTimer(REVEAL_SECONDS, () => advance(s, ctx));
}

function advance(s, ctx) {
  if (s.stage !== 'reveal') return;
  s.i++;
  if (s.i >= s.qs.length) return ctx.finish();
  ask(s, ctx);
  ctx.update();
}

module.exports = {
  id: 'quiz',
  name: 'Conhecimento geral',
  icon: '🧠',
  category: 'Conhecimento',
  description: 'Perguntas de cultura geral. Respondam juntos e depressa!',
  rules: [
    'Todas as equipas respondem ao mesmo tempo no telemóvel.',
    'Só há uma resposta por equipa: pensem antes de tocar.',
    'Quanto mais depressa acertarem, mais pontos de bónus.',
    'As perguntas difíceis valem pontos extra.',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 3, max: 20, step: 1, default: 6 },
    { key: 'time', label: 'Segundos por pergunta', min: 10, max: 45, step: 5, default: 20 },
    { key: 'level', label: 'Dificuldade (1 fácil, 2 normal, 3 difícil)', min: 1, max: 3, step: 1, default: 2 },
  ],

  start(ctx, opts) {
    // 1: fáceis e médias · 2: médias e difíceis · 3: só difíceis (completa com médias se faltarem)
    let qs;
    if (opts.level === 1) qs = ctx.pick('quiz', opts.count, (q) => q.diff <= 2);
    else if (opts.level === 3) {
      qs = ctx.pick('quiz', opts.count, (q) => q.diff === 3);
      if (qs.length < opts.count) qs = qs.concat(ctx.pick('quiz', opts.count - qs.length, (q) => q.diff === 2));
    } else qs = ctx.pick('quiz', opts.count, (q) => q.diff >= 2);
    // começa pelas mais fáceis e vai subindo
    qs.sort((a, b) => a.diff - b.diff);
    const s = { qs, i: 0, time: opts.time, stage: 'question', answers: {}, askedAt: 0 };
    ask(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (type !== 'answer' || s.stage !== 'question') return;
    if (p.i !== s.i || s.answers[team.id]) return; // resposta duplicada ou atrasada
    const q = s.qs[s.i];
    let value;
    let ok;
    if (q.type === 'txt') {
      value = cleanText(p.value, 60);
      if (!value) return;
      ok = matches(value, q.answer);
    } else {
      value = Number(p.value);
      const n = q.type === 'vf' ? 2 : q.options.length;
      if (!Number.isInteger(value) || value < 0 || value >= n) return;
      ok = value === q.answer;
    }
    s.answers[team.id] = { value, ok, elapsed: Date.now() - s.askedAt, pts: 0 };
    if (ctx.teams.every((t) => s.answers[t.id])) {
      ctx.setTimer(1.2, () => reveal(s, ctx));
    }
  },

  onHost(s, ctx, type, p) {
    if (type === 'next') {
      if (s.stage === 'question') reveal(s, ctx);
      else advance(s, ctx);
      ctx.update();
    }
    if (type === 'toggle' && s.stage === 'reveal') {
      // o anfitrião pode corrigir a validação automática de respostas escritas
      const a = s.answers[p.teamId];
      if (!a) return;
      const q = s.qs[s.i];
      if (a.pts) ctx.award(p.teamId, -a.pts, 'Correção do anfitrião');
      a.ok = !a.ok;
      a.pts = a.ok ? ctx.points('quizCorrect') + (q.diff === 3 ? ctx.points('quizHardBonus') : 0) : 0;
      if (a.pts) ctx.award(p.teamId, a.pts, 'Correção do anfitrião');
      ctx.update();
    }
  },

  screen(s, ctx) {
    const q = s.qs[s.i];
    const v = {
      key: `quiz-${s.i}-${s.stage}`,
      stage: s.stage,
      i: s.i,
      n: s.qs.length,
      q: publicQuestion(q),
      deadline: ctx.deadline(),
      total: s.time,
      answered: Object.keys(s.answers),
    };
    if (s.stage === 'reveal') {
      v.correct = q.type === 'txt' ? null : q.answer;
      v.correctText = correctText(q);
      v.results = ctx.teams.map((t) => {
        const a = s.answers[t.id];
        return { teamId: t.id, answer: a ? answerText(q, a.value) : null, ok: !!(a && a.ok), pts: a ? a.pts : 0 };
      });
    }
    return v;
  },

  team(s, ctx, team) {
    const q = s.qs[s.i];
    const a = s.answers[team.id];
    const v = {
      key: `quiz-${s.i}-${s.stage}`,
      stage: s.stage,
      i: s.i,
      n: s.qs.length,
      q: publicQuestion(q),
      deadline: ctx.deadline(),
      total: s.time,
      mine: a ? { value: a.value, text: answerText(q, a.value) } : null,
    };
    if (s.stage === 'reveal') {
      v.correctText = correctText(q);
      v.ok = !!(a && a.ok);
      v.pts = a ? a.pts : 0;
    }
    return v;
  },
};
