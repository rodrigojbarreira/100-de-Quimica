'use strict';
const { matches, cleanText } = require('../util');

const READY_SECONDS = 7;
const RESULTS_SECONDS = 12;

/**
 * "Desenha e adivinha" e "Desenho às cegas" partilham as regras:
 * a variante às cegas só muda o que o telemóvel mostra (o desenho fica escondido
 * e o colega adivinha a olhar para a TV) e a pontuação.
 */
function makeGame(cfg) {
  const did = (s, teamId) => `${cfg.id}-${s.round}-${teamId}`;

  function prepare(s, ctx) {
    s.stage = 'ready';
    s.per = {};
    const words = ctx.pick('desenho', ctx.teams.length);
    ctx.teams.forEach((t, i) => {
      s.per[t.id] = { word: words[i % words.length], solved: false, pts: 0, guesses: [] };
    });
    ctx.setTimer(READY_SECONDS, () => draw(s, ctx));
  }

  function draw(s, ctx) {
    if (s.stage !== 'ready') return;
    s.stage = 'draw';
    s.startedAt = Date.now();
    ctx.setTimer(s.time, () => results(s, ctx));
    ctx.update();
  }

  function results(s, ctx) {
    if (s.stage !== 'draw') return;
    s.stage = 'results';
    for (const t of ctx.teams) ctx.lockDrawing(did(s, t.id));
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

  return {
    id: cfg.id,
    name: cfg.name,
    icon: cfg.icon,
    category: 'Desenho',
    description: cfg.description,
    rules: cfg.rules,
    minTeams: 1,
    needsTv: !!cfg.blind, // às cegas, o colega precisa de ver o desenho noutro ecrã
    options: [
      { key: 'rounds', label: 'Rondas (alternam quem desenha)', min: 2, max: 6, step: 2, default: 2 },
      { key: 'time', label: 'Segundos por desenho', min: 30, max: 120, step: 10, default: cfg.defaultTime },
    ],

    start(ctx, opts) {
      const s = { round: 0, rounds: opts.rounds, time: opts.time, stage: 'ready', per: {}, startedAt: 0 };
      prepare(s, ctx);
      return s;
    },

    canDraw(s, ctx, team, d) {
      const per = s.per[team.id];
      return s.stage === 'draw' && per && !per.solved && d === did(s, team.id);
    },

    onTeam(s, ctx, team, type, p) {
      if (type !== 'guess' || s.stage !== 'draw' || p.round !== s.round) return;
      const per = s.per[team.id];
      const text = cleanText(p.text, 40);
      if (!per || per.solved || !text) return;
      if (per.guesses.length >= 40) return;
      per.guesses.push(text);
      if (matches(text, per.word.accept)) {
        per.solved = true;
        const frac = Math.max(0, 1 - (Date.now() - s.startedAt) / (s.time * 1000));
        per.pts = ctx.points(cfg.points) + Math.round(ctx.points(cfg.speedPoints) * frac);
        per.time = Math.round((Date.now() - s.startedAt) / 1000);
        ctx.award(team.id, per.pts, cfg.name);
        ctx.lockDrawing(did(s, team.id));
        if (ctx.teams.every((t) => s.per[t.id] && s.per[t.id].solved)) ctx.setTimer(2, () => results(s, ctx));
      }
    },

    onHost(s, ctx, type) {
      if (type !== 'next') return;
      if (s.stage === 'ready') draw(s, ctx);
      else if (s.stage === 'draw') results(s, ctx);
      else next(s, ctx);
      ctx.update();
    },

    screen(s, ctx) {
      return {
        key: `${cfg.id}-${s.round}-${s.stage}`,
        blind: !!cfg.blind,
        stage: s.stage,
        round: s.round,
        rounds: s.rounds,
        deadline: ctx.deadline(),
        total: s.stage === 'ready' ? READY_SECONDS : s.time,
        teams: ctx.teams.map((t) => {
          const per = s.per[t.id] || {};
          return {
            teamId: t.id,
            did: did(s, t.id),
            drawer: t.players[s.round % 2],
            guesser: t.players[1 - (s.round % 2)],
            solved: !!per.solved,
            time: per.time,
            tries: (per.guesses || []).length,
            pts: per.pts || 0,
            word: s.stage === 'results' && per.word ? per.word.w : undefined,
          };
        }),
      };
    },

    team(s, ctx, team) {
      const per = s.per[team.id] || {};
      return {
        key: `${cfg.id}-${s.round}-${s.stage}`,
        blind: !!cfg.blind,
        stage: s.stage,
        round: s.round,
        rounds: s.rounds,
        deadline: ctx.deadline(),
        total: s.stage === 'ready' ? READY_SECONDS : s.time,
        did: did(s, team.id),
        drawer: team.players[s.round % 2],
        guesser: team.players[1 - (s.round % 2)],
        word: per.word ? per.word.w : '',
        solved: !!per.solved,
        pts: per.pts || 0,
        lastGuesses: (per.guesses || []).slice(-3),
      };
    },
  };
}

module.exports = [
  makeGame({
    id: 'pictionary',
    name: 'Desenha e adivinha',
    icon: '🎨',
    description: 'Um desenha a palavra secreta, o outro escreve o que acha que é.',
    rules: [
      'Quem desenha vê a palavra (carregando no olho). O colega não pode espreitar!',
      'Proibido escrever letras ou números no desenho.',
      'O colega escreve as tentativas na caixa de texto do mesmo telemóvel.',
      'Os desenhos de todas as equipas aparecem em direto na TV. Na ronda seguinte trocam de papéis.',
    ],
    defaultTime: 60,
    points: 'pictionary',
    speedPoints: 'pictionarySpeed',
  }),
  makeGame({
    id: 'cegas',
    name: 'Desenho às cegas',
    icon: '🙈',
    blind: true,
    description: 'Quem desenha não vê o que está a desenhar. O colega adivinha a olhar para a TV!',
    rules: [
      'Quem desenha vê a palavra (carregando no olho) e desenha no telemóvel… sem ver o desenho!',
      'O colega olha para a TV, onde o desenho aparece em direto, e escreve as tentativas no telemóvel.',
      'Quem desenha não pode falar. Proibido escrever letras ou números.',
      'Na ronda seguinte trocam de papéis.',
    ],
    defaultTime: 70,
    points: 'cegas',
    speedPoints: 'cegasSpeed',
  }),
];
