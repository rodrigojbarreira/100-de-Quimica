'use strict';
const { shuffle, cleanText, samePhrase } = require('../util');
const juri = require('../juri');

/*
 * 📼 Nostalgia: uma roleta escolhe um desenho animado e toca um bocado do genérico (vídeo do YouTube).
 * A música pára e cada equipa escreve a frase seguinte. Depois o vídeo continua e revela a resposta.
 * Se a música tiver "frase" preenchida, o jogo corrige sozinho; se não, cada equipa diz se as outras acertaram.
 * As músicas (vídeo e segundos) estão em server/nostalgia.js.
 */

const SPIN_SECONDS = 6;
const LOAD_SECONDS = 3; // margem para o vídeo carregar
const DEFAULT_CLIP = 15;
const DEFAULT_REVEAL = 8;
const JUDGE_SECONDS = 15; // tempo extra para as equipas votarem
const VERDICT_SECONDS = 6;
const WHEEL_SIZE = 5;

function songs() {
  // NOSTALGIA_FILE permite aos testes usar músicas de exemplo
  return require(process.env.NOSTALGIA_FILE || '../nostalgia');
}

function isReady(m) {
  return !!(m && typeof m.video === 'string' && m.video.trim() && Number(m.para) > 0);
}

function clip(m) {
  const stop = Number(m.para);
  const start = m.inicio != null && Number(m.inicio) >= 0 && Number(m.inicio) < stop ? Number(m.inicio) : Math.max(0, stop - DEFAULT_CLIP);
  const reveal = Number(m.revela) > 0 ? Number(m.revela) : DEFAULT_REVEAL;
  return { video: m.video.trim(), start, stop, reveal };
}

function spin(s, ctx) {
  s.stage = 'spin';
  s.closing = false;
  s.jury = null;
  s.answers = {};
  const song = s.songs[s.i];
  const others = shuffle(songs().filter((m) => m.nome !== song.nome).map((m) => m.nome)).slice(0, WHEEL_SIZE - 1);
  s.wheel = shuffle([song.nome, ...others]);
  s.target = s.wheel.indexOf(song.nome);
  ctx.setTimer(SPIN_SECONDS, () => listen(s, ctx));
}

function listen(s, ctx) {
  if (s.stage !== 'spin') return;
  s.stage = 'listen';
  const c = clip(s.songs[s.i]);
  ctx.setTimer(c.stop - c.start + LOAD_SECONDS, () => answer(s, ctx));
  ctx.update();
}

function answer(s, ctx) {
  if (s.stage !== 'listen') return;
  s.stage = 'answer';
  ctx.setTimer(s.time, () => reveal(s, ctx));
  ctx.update();
}

function reveal(s, ctx) {
  if (s.stage !== 'answer') return;
  s.stage = 'reveal';
  const song = s.songs[s.i];
  s.force = {}; // correções do anfitrião
  s.auto = !!cleanText(song.frase);
  const written = ctx.teams.filter((t) => s.answers[t.id]);
  if (s.auto) for (const t of written) s.answers[t.id].ok = samePhrase(s.answers[t.id].text, song.frase);
  s.jury = !s.auto && ctx.teams.length > 1 && written.length ? juri.create(written.map((t) => ({ teamId: t.id, label: song.nome, text: s.answers[t.id].text }))) : null;
  // com uma só equipa e sem "frase", é o anfitrião que marca
  s.revealTime = clip(song).reveal + LOAD_SECONDS + (written.length && !s.auto ? JUDGE_SECONDS : 0);
  ctx.setTimer(s.revealTime, () => verdict(s, ctx));
  ctx.update();
}

/** Decisão atual: correção do anfitrião, votos das equipas ou correção automática. */
function isOk(s, teamId) {
  if (!s.answers[teamId]) return false;
  if (teamId in s.force) return s.force[teamId];
  const it = s.jury && s.jury.items.find((x) => x.teamId === teamId);
  return it ? juri.tally(s.jury, it.key).ok : !!s.answers[teamId].ok;
}

function verdict(s, ctx) {
  if (s.stage !== 'reveal') return;
  s.stage = 'verdict';
  for (const t of ctx.teams) {
    const a = s.answers[t.id];
    if (!a) continue;
    a.ok = isOk(s, t.id);
    a.pts = a.ok ? s.each : 0;
    if (a.pts) ctx.award(t.id, a.pts, 'Nostalgia');
  }
  ctx.setTimer(VERDICT_SECONDS, () => next(s, ctx));
  ctx.update();
}

function next(s, ctx) {
  if (s.stage !== 'verdict') return;
  s.i++;
  if (s.i >= s.songs.length) return ctx.finish();
  spin(s, ctx);
  ctx.update();
}

function total(s) {
  const c = clip(s.songs[s.i]);
  if (s.stage === 'spin') return SPIN_SECONDS;
  if (s.stage === 'listen') return c.stop - c.start + LOAD_SECONDS;
  if (s.stage === 'answer') return s.time;
  return s.stage === 'reveal' ? s.revealTime : VERDICT_SECONDS;
}

function base(s, ctx) {
  const song = s.songs[s.i];
  const c = clip(song);
  const v = {
    key: `nostalgia-${s.i}-${s.stage}`,
    stage: s.stage,
    i: s.i,
    n: s.songs.length,
    deadline: ctx.deadline(),
    total: total(s),
    wheel: s.wheel,
    target: s.target,
    pointsEach: s.each,
  };
  if (s.stage !== 'spin') v.name = song.nome;
  if (s.stage === 'listen') v.clip = { video: c.video, start: c.start, end: c.stop };
  if (s.stage === 'reveal') v.clip = { video: c.video, start: c.stop, end: c.stop + c.reveal };
  return v;
}

module.exports = {
  id: 'nostalgia',
  name: 'Nostalgia',
  icon: '📼',
  category: 'Conhecimento',
  description: 'A roleta escolhe um desenho animado, toca o genérico e vocês escrevem a frase que vem a seguir.',
  rules: [
    'A roleta escolhe um desenho animado e toca um bocado do genérico.',
    'A música pára: escrevam no telemóvel a frase que vem a seguir.',
    'Depois a música continua e ouvem a resposta. Cada equipa diz se as outras acertaram.',
    'Cantar em voz alta é permitido (e recomendado)!',
  ],
  minTeams: 1,
  options: [
    { key: 'count', label: 'Número de músicas', min: 1, max: 8, step: 1, default: 3 },
    { key: 'time', label: 'Segundos para escrever', min: 15, max: 60, step: 5, default: 30 },
  ],

  /** Devolve o motivo se não houver músicas preenchidas (o jogo é saltado). */
  unavailable() {
    return songs().some(isReady) ? null : 'ainda não há músicas com o segundo de paragem em server/nostalgia.js.';
  },

  start(ctx, opts) {
    const ready = songs().filter(isReady).map((m) => ({ ...m, id: m.video }));
    const list = ctx.pickFrom('nostalgia', ready, opts.count);
    const s = { songs: list, each: ctx.share(list.length), i: 0, time: opts.time, stage: 'spin', answers: {} };
    spin(s, ctx);
    return s;
  },

  onTeam(s, ctx, team, type, p) {
    if (type === 'judge' && s.stage === 'reveal' && s.jury && p.i === s.i) {
      juri.vote(s.jury, team.id, p.key, p.yes);
      // todos votaram: só se espera que o vídeo acabe
      if (juri.complete(s.jury, ctx.teams) && !s.closing) {
        s.closing = true;
        ctx.setTimer(Math.max(2, ctx.remaining() / 1000 - JUDGE_SECONDS), () => verdict(s, ctx));
      }
      return;
    }
    if (type !== 'answer' || s.stage !== 'answer' || p.i !== s.i || s.answers[team.id]) return;
    const text = cleanText(p.text, 80);
    if (!text) return;
    s.answers[team.id] = { text, ok: false, pts: 0 };
    if (ctx.teams.every((t) => s.answers[t.id])) ctx.setTimer(1, () => reveal(s, ctx));
  },

  onHost(s, ctx, type, p) {
    if (type === 'next') {
      if (s.stage === 'spin') listen(s, ctx);
      else if (s.stage === 'listen') answer(s, ctx);
      else if (s.stage === 'answer') reveal(s, ctx);
      else if (s.stage === 'reveal') verdict(s, ctx);
      else next(s, ctx);
    }
    if (type === 'toggle' && p && s.answers[p.teamId]) {
      const a = s.answers[p.teamId];
      if (s.stage === 'reveal' || s.stage === 'verdict') s.force[p.teamId] = !isOk(s, p.teamId);
      if (s.stage === 'verdict') {
        // os pontos já tinham sido dados
        if (a.pts) ctx.award(p.teamId, -a.pts, 'Correção do anfitrião');
        a.ok = isOk(s, p.teamId);
        a.pts = a.ok ? s.each : 0;
        if (a.pts) ctx.award(p.teamId, a.pts, 'Correção do anfitrião');
      }
    }
    ctx.update();
  },

  screen(s, ctx) {
    const v = base(s, ctx);
    v.answered = Object.keys(s.answers);
    if (s.stage === 'reveal' || s.stage === 'verdict') {
      v.auto = s.auto;
      v.results = ctx.teams.map((t) => {
        const a = s.answers[t.id];
        const it = s.jury && s.jury.items.find((x) => x.teamId === t.id);
        const votes = it ? juri.tally(s.jury, it.key) : null;
        return { teamId: t.id, text: a ? a.text : null, ok: isOk(s, t.id), pts: a ? a.pts : 0, yes: votes ? votes.yes : 0, no: votes ? votes.no : 0 };
      });
      v.corrections = v.results.filter((r) => r.text).map((r) => ({ teamId: r.teamId, key: 0, label: v.name, answer: r.text, ok: r.ok, pts: s.each }));
    }
    return v;
  },

  team(s, ctx, team) {
    const v = base(s, ctx);
    const a = s.answers[team.id];
    if (a && s.stage === 'answer') v.key += '-sent';
    v.mine = a ? a.text : null;
    if (s.stage === 'reveal') {
      v.auto = s.auto;
      v.jury = s.jury ? juri.teamView(s.jury, team.id) : [];
    }
    if (s.stage === 'verdict') {
      v.ok = !!(a && a.ok);
      v.pts = a ? a.pts : 0;
    }
    return v;
  },
};
