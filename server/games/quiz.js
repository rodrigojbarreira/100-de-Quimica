'use strict';
const { matches, cleanText, shuffle, speedPoints } = require('../util');
const content = require('../content');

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

function scoreFor(s, ans) {
  return ans.ok ? speedPoints(s.each, ans.left, s.time) : 0;
}

/**
 * Baralha as opções de cada pergunta de escolha múltipla, para a letra certa não se adivinhar.
 * A letra certa nunca calha três vezes seguidas na mesma posição.
 */
function shuffleOptions(qs) {
  const last = [];
  return qs.map((q) => {
    if (q.type !== 'mc') return q;
    const right = q.options[q.answer];
    let options;
    do options = shuffle(q.options);
    while (last.length === 2 && last.every((x) => x === options.indexOf(right)));
    const answer = options.indexOf(right);
    last.push(answer);
    if (last.length > 2) last.shift();
    return { ...q, options, answer };
  });
}

/**
 * Há mais afirmações verdadeiras do que falsas no banco. Em cada jogo ficam de fora as verdadeiras
 * a mais (sorteadas), para "Verdadeiro" não ser sempre a melhor aposta.
 */
function balancedTrueFalse(level) {
  const vf = content.quiz.filter((q) => q.type === 'vf' && level(q));
  const trues = shuffle(vf.filter((q) => q.answer === 0));
  const out = new Set(trues.slice(vf.length - trues.length).map((q) => q.id));
  return (q) => level(q) && !out.has(q.id);
}

function ask(s, ctx) {
  s.stage = 'question';
  s.answers = {};
  ctx.setTimer(s.time, () => reveal(s, ctx));
}

function reveal(s, ctx) {
  if (s.stage !== 'question') return;
  s.stage = 'reveal';
  for (const t of ctx.teams) {
    const a = s.answers[t.id];
    if (!a) continue;
    a.pts = scoreFor(s, a);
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
    'Todas as perguntas valem o mesmo. Quem acerta depressa ganha um pouco mais.',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de perguntas', min: 3, max: 20, step: 1, default: 6 },
    { key: 'time', label: 'Segundos por pergunta', min: 10, max: 45, step: 5, default: 20 },
    { key: 'level', label: 'Dificuldade (1 fácil, 2 normal, 3 difícil)', min: 1, max: 3, step: 1, default: 2 },
  ],

  start(ctx, opts) {
    // 1: fáceis e médias · 2: médias e difíceis · 3: só difíceis
    const level = { 1: (q) => q.diff <= 2, 2: (q) => q.diff >= 2, 3: (q) => q.diff === 3 }[opts.level];
    const qs = ctx.pick('quiz', opts.count, balancedTrueFalse(level), 'cat');
    // começa pelas mais fáceis e vai subindo
    qs.sort((a, b) => a.diff - b.diff);
    const s = { qs: shuffleOptions(qs), i: 0, time: opts.time, each: ctx.share(qs.length), stage: 'question', answers: {} };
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
    s.answers[team.id] = { value, ok, left: ctx.remaining(), pts: 0 };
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
      if (a.pts) ctx.award(p.teamId, -a.pts, 'Correção do anfitrião');
      a.ok = !a.ok;
      a.pts = scoreFor(s, a);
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
