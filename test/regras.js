'use strict';
/**
 * Testes rápidos às regras: sorteio de perguntas, opções baralhadas, pontuação igual entre jogos,
 * validação das categorias, semelhança no Mestre e jogos que precisam de 3 equipas.
 *   node test/regras.js
 */
const assert = require('assert');
const { Room, MODES, CHEMISTRY_WEIGHT } = require('../server/room');
const games = require('../server/games');
const content = require('../server/content');
const { matches, similarity } = require('../server/util');
const mestre = games.get('mestre');

const room = (n) => {
  const r = new Room('TEST');
  for (let i = 0; i < n; i++) r.addTeam('Equipa ' + i, ['A' + i, 'B' + i]);
  return r;
};
const begin = (r, id, opts) => {
  r.startGame({ id, opts });
  r.beginGame(r.game.uid);
  return r.game;
};
const each = (r, fn) => r.teams.forEach(fn);

// ids únicos e respostas válidas
for (const [bank, list] of Object.entries(content)) {
  assert.strictEqual(new Set(list.map((x) => x.id)).size, list.length, 'ids repetidos em ' + bank);
}
for (const q of content.quiz) if (q.type === 'mc') assert(q.options[q.answer] && new Set(q.options).size === q.options.length, 'opções erradas em ' + q.id);

// a letra certa espalha-se pelas 4 posições e a resposta continua a ser a mesma
const pos = [0, 0, 0, 0];
const byId = Object.fromEntries(content.quiz.map((q) => [q.id, q]));
for (let k = 0; k < 400; k++) {
  const r = room(1);
  for (const q of begin(r, 'quiz', { count: 10, time: 20 }).state.qs) {
    if (q.type !== 'mc') continue;
    pos[q.answer]++;
    assert.strictEqual(q.options[q.answer], byId[q.id].options[byId[q.id].answer]);
  }
  r.destroy();
}
const sum = pos.reduce((a, b) => a + b, 0);
console.log('Posição da resposta certa:', pos.map((p, i) => 'ABCD'[i] + ' ' + Math.round((100 * p) / sum) + '%').join(' · '));
assert(pos.every((p) => p / sum > 0.2 && p / sum < 0.3), 'a resposta certa não está bem distribuída');

// uma sala nova que recebe o histórico não repete perguntas enquanto houver novas
{
  const a = room(1);
  const first = a.pick('tabu', 50).map((x) => x.id);
  const b = room(1);
  b.importSeen(JSON.parse(JSON.stringify(a.exportSeen())));
  assert(!b.pick('tabu', 50).some((x) => first.includes(x.id)), 'repetiu palavras de outra noite');
  a.importSeen({ tabu: 'lixo', quiz: [1, null, {}] });
}

// pontuação: jogar na perfeição dá (quase) o mesmo em todos os jogos
const perfect = {
  quiz: (r, g) => each(r, (t) => { const q = g.state.qs[g.state.i]; r.teamAction(t, 'answer', { i: g.state.i, value: q.type === 'txt' ? q.answer[0] : q.answer }); }),
  dupla: (r, g) => each(r, (t) => { const f = g.state.i % 2; r.teamAction(t, 'pick', { i: g.state.i, who: f, value: 0 }); r.teamAction(t, 'pick', { i: g.state.i, who: 1 - f, value: 0 }); }),
  sintonia: (r, g) => each(r, (t) => { r.teamAction(t, 'say', { i: g.state.i, who: 0, text: ['praia', 'pizza', 'domingo', 'gato', 'azul'][g.state.i] }); r.teamAction(t, 'say', { i: g.state.i, who: 1, text: ['Praia', 'uma pizza', 'Domingo', 'gatos', 'azul'][g.state.i] }); }),
  mimica: (r, g) => each(r, (t) => { for (let i = 0; i < 9; i++) r.teamAction(t, 'got', { turn: g.state.turn, idx: i }); }),
  tabu: (r, g) => each(r, (t) => { for (let i = 0; i < 9; i++) r.teamAction(t, 'got', { turn: g.state.turn, idx: i }); }),
  pictionary: (r, g) => each(r, (t) => r.teamAction(t, 'guess', { round: g.state.round, text: g.state.per[t.id].word.w })),
  mestre: (r, g) => each(r, (t) => { r.getDrawing(`mestre-${g.state.round}-${t.id}`).strokes = g.state.figure; }),
};
const ready = new Set(['ready']);
for (const [id, play] of Object.entries(perfect)) {
  const def = games.get(id);
  const opts = (MODES.completo.plan.find((p) => p.id === id) || {}).opts || {};
  const r = room(3);
  const g = begin(r, id, opts);
  for (let k = 0; k < 60 && r.game === g; k++) {
    if (!ready.has(g.state.stage) && !['reveal', 'results'].includes(g.state.stage)) play(r, g);
    r.hostAction('next');
  }
  const got = r.teams[0].score;
  console.log(`  ${def.name}: ${got} pontos no máximo · química ${r.chemistryOf(r.teams[0].id)}%`);
  const want = def.chemistry ? 100 * CHEMISTRY_WEIGHT : 100;
  assert(got >= want * 0.96 && got <= want * 1.05, `${id}: o máximo devia ser cerca de ${want} e foi ${got}`);
  assert.strictEqual(r.chemistryOf(r.teams[0].id), 100, id + ': uma dupla perfeita devia ter 100% de química');
  r.destroy();
}

// categorias: palavras verdadeiras passam sozinhas, invenções não dão pontos sem os votos das outras
{
  const r = room(2);
  const g = begin(r, 'categorias', { rounds: 1, count: 3, time: 60 });
  Object.assign(g.state, { letter: 'C', cats: ['Animal', 'Cor', 'Profissão'] });
  r.hostAction('next');
  const [a, b] = r.teams;
  r.teamAction(a, 'done', { round: 0, answers: ['Cão', 'castanhu', 'cxpto'] });
  r.teamAction(b, 'done', { round: 0, answers: ['cavalos', 'Verde', 'Coreógrafo'] });
  r.hostAction('next');
  assert.strictEqual(g.state.stage, 'judge');
  assert.deepStrictEqual(g.state.jury.items.map((x) => x.text), ['cxpto', 'Coreógrafo'], 'só as palavras desconhecidas vão a votos');
  r.teamAction(a, 'judge', { round: 0, key: 0, yes: true }); // não pode votar na própria resposta
  r.teamAction(a, 'judge', { round: 0, key: 1, yes: true });
  r.hostAction('next');
  assert.deepStrictEqual(g.state.per[a.id].marks.map((m) => m.ok), [true, true, false]);
  assert.deepStrictEqual(g.state.per[b.id].marks.map((m) => m.ok), [true, false, true]);
  r.destroy();
}

// Mestre: figura igual 100%, rabisco 0%
for (let k = 0; k < 50; k++) {
  const fig = mestre._makeFigure(3);
  assert.strictEqual(Math.round(mestre._similarity(fig, fig) * 100), 100);
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push(i % 2 ? 0.98 : 0.02, i / 24);
  assert(mestre._similarity(fig, [{ pts }]) < 0.05, 'um rabisco não devia dar pontos');
}

// com 2 equipas, os jogos de votação são saltados
for (const id of ['gartic']) {
  const r = room(2);
  r.plan = [{ id, opts: {} }, { id: 'quiz', opts: {} }];
  r.planIndex = 0;
  r.startGame(r.plan[0]);
  assert.strictEqual(r.game.def.id, 'quiz', id + ' devia ser saltado com 2 equipas');
  assert(/pelo menos 3 equipas/.test(r.notice));
  r.destroy();
}

// respostas escritas: todas as aceites passam; listas de hipóteses e números errados não
for (const q of content.quiz) if (q.type === 'txt') for (const a of q.answer) assert(matches(a, q.answer), `"${a}" devia ser aceite em ${q.id}`);
assert(matches('foi o Newton', ['Newton']) && matches('Niuton', ['Newton']) === false && matches('Nwton', ['Newton']));
for (const t of ['Galileu Einstein Newton Darwin', 'Galileu, Newton', 'Newton ou Galileu']) assert(!matches(t, ['Newton']), 'aceitou uma lista: ' + t);
assert(!matches('10001', ['10000']) && matches('1440', ['1440']));
assert.strictEqual(similarity('arroz com pato', 'massa com atum'), 0);
assert.strictEqual(similarity('praia', 'ir à praia'), similarity('ir à praia', 'praia'));

// verdadeiro ou falso: nenhuma das duas respostas é a aposta segura
{
  const n = [0, 0];
  for (let k = 0; k < 600; k++) {
    const r = room(1);
    for (const q of begin(r, 'quiz', { count: 10, time: 20 }).state.qs) if (q.type === 'vf') n[q.answer]++;
    r.destroy();
  }
  const pct = Math.round((100 * n[0]) / (n[0] + n[1]));
  console.log(`Verdadeiro ou falso: "Verdadeiro" está certo em ${pct}% das vezes`);
  assert(pct > 40 && pct < 60);
}

// Em sintonia: combinar uma palavra e repeti-la não dá pontos
{
  const r = room(1);
  const g = begin(r, 'sintonia', { count: 4, time: 30 });
  for (let k = 0; k < 8 && r.game === g; k++) {
    if (g.state.stage === 'answer') for (const who of [0, 1]) r.teamAction(r.teams[0], 'say', { i: g.state.i, who, text: 'banana' });
    r.hostAction('next');
  }
  assert.strictEqual(r.teams[0].score, g.state.each, 'a mesma palavra só devia contar uma vez');
  r.destroy();
}

// opção às cegas: só com ecrã partilhado
for (const noTv of [false, true]) {
  const r = room(1);
  r.settings.noTv = noTv;
  assert.strictEqual(begin(r, 'pictionary', { rounds: 2, time: 60, blind: 1 }).state.blind, !noTv);
  r.destroy();
}

// Nostalgia: o anfitrião ainda pode corrigir depois da decisão, e os pontos acompanham
{
  const r = room(2);
  const g = begin(r, 'nostalgia', { count: 1, time: 30 });
  r.hostAction('next');
  r.hostAction('next');
  for (const t of r.teams) r.teamAction(t, 'answer', { i: 0, text: 'uma frase' });
  r.hostAction('next');
  r.hostAction('next');
  assert.strictEqual(g.state.stage, 'verdict');
  const [a] = r.teams;
  assert.strictEqual(a.score, 0);
  r.hostAction('game', { type: 'toggle', payload: { teamId: a.id, key: 0 } });
  assert.strictEqual(a.score, 100);
  r.hostAction('game', { type: 'toggle', payload: { teamId: a.id, key: 0 } });
  assert.strictEqual(a.score, 0);
  r.destroy();
}

// Telefone estragado: desenhos em branco não vão a votos
{
  const r = room(3);
  const g = begin(r, 'gartic', { steps: 3 });
  for (const t of r.teams.slice(0, 2)) {
    const did = g.def.team(g.state, g.ctx, t).did;
    r.teamAction(t, 'draw', { did, op: 'seg', sid: 'a', w: 0.02, pts: [0.1, 0.1, 0.9, 0.9] });
  }
  for (let k = 0; k < 40 && g.state.stage !== 'vote'; k++) r.hostAction('next');
  assert.strictEqual(g.def.screen(g.state, g.ctx).drawings.length, 2);
  r.destroy();
}

// modo completo: um só quiz, e todos os jogos do plano existem
assert.strictEqual(MODES.completo.plan.filter((p) => p.id === 'quiz').length, 1);
for (const m of Object.values(MODES)) for (const p of m.plan) assert(games.get(p.id), p.id + ' não existe');

console.log('✅ Regras verificadas.');
process.exit(0);
