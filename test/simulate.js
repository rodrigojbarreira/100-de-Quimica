'use strict';
/**
 * Simulação automática de um jogo completo: 1 TV + 3 equipas "robô".
 * Corre todos os minijogos, força um empate no fim e confirma que o desempate e a final funcionam.
 *   node test/simulate.js
 */
const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3900 + Math.floor(Math.random() * 90);
const BASE = `http://127.0.0.1:${PORT}`;

function request(method, p, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(BASE + p, { method, headers: { 'Content-Type': 'application/json' } }, (res) => {
      let s = '';
      res.on('data', (c) => (s += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(s));
        } catch (_) {
          resolve(s);
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function stream(code, token, onEvent) {
  const req = http.get(`${BASE}/api/rooms/${code}/stream?token=${token || ''}`, (res) => {
    let buf = '';
    res.on('data', (c) => {
      buf += c;
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i);
        buf = buf.slice(i + 2);
        let ev = 'message';
        let data = '';
        for (const line of chunk.split('\n')) {
          if (line.startsWith('event: ')) ev = line.slice(7);
          if (line.startsWith('data: ')) data += line.slice(6);
        }
        if (data) onEvent(ev, JSON.parse(data));
      }
    });
  });
  return req;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: { ...process.env, PORT: String(PORT), NOSTALGIA_FILE: path.join(__dirname, 'nostalgia-exemplo.js') } });
  let errors = '';
  srv.stderr.on('data', (d) => (errors += d));
  await sleep(600);

  const { code, hostToken } = await request('POST', '/api/rooms');
  console.log('Sala', code);
  let screen = null;
  const seenGames = new Set();
  const seenStages = new Set();
  let draws = 0;
  let catResults = null;
  let mestreTeams = null;
  const nostalgiaOk = {};
  stream(code, hostToken, (ev, d) => {
    if (ev === 'state') {
      screen = d.view;
      if (screen.game && screen.game.view) {
        seenGames.add(screen.game.id);
        seenStages.add(screen.game.id + ':' + screen.game.view.stage);
        if (screen.game.id === 'categorias' && screen.game.view.stage === 'reveal') catResults = screen.game.view.results;
        if (screen.game.id === 'mestre' && screen.game.view.stage === 'results') mestreTeams = screen.game.view.teams;
      }
    }
    if (ev === 'draw') draws++;
  });

  const host = (type, payload) => request('POST', `/api/rooms/${code}/action`, { token: hostToken, type, payload, aid: Math.random().toString(36) });

  const teams = [];
  for (const [name, players] of [['Renas Loucas', ['Ana', 'Rui']], ['Duendes', ['Bia', 'Tó']], ['Estrelas', ['Zé', 'Mia']]]) {
    const j = await request('POST', `/api/rooms/${code}/join`, { name, players });
    const t = { ...j, name, last: null, acted: new Set() };
    teams.push(t);
    stream(code, j.token, (ev, d) => {
      if (ev === 'state') {
        t.last = d.view;
        bot(t).catch((e) => console.error(e));
      }
    });
  }
  // reentrada com o mesmo token devolve a mesma equipa
  const again = await request('POST', `/api/rooms/${code}/join`, { token: teams[0].token });
  if (again.teamId !== teams[0].teamId) throw new Error('Reentrada falhou');

  // foto da equipa: guardar, mostrar, recusar o que não é JPEG e quem não é da equipa
  const jpeg = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString('base64');
  const photo = (token, data) => request('POST', `/api/rooms/${code}/photo`, { token, photo: data });
  if (!(await photo(teams[0].token, jpeg)).ok) throw new Error('A foto não foi aceite');
  if (!(await photo(teams[0].token, 'data:image/svg+xml;base64,PHN2Zz4=')).error) throw new Error('Aceitou uma foto que não é JPEG');
  if (!(await photo('errado', jpeg)).error) throw new Error('Aceitou uma foto sem autorização');
  await sleep(200);
  const photoUrl = screen.teams.find((t) => t.id === teams[0].teamId).photo;
  const img = await fetch(BASE + photoUrl);
  if (img.headers.get('content-type') !== 'image/jpeg' || (await img.arrayBuffer()).byteLength !== 7) throw new Error('A foto não é devolvida como foi enviada');
  await photo(teams[0].token, null);
  await sleep(200);
  if (screen.teams.some((t) => t.photo)) throw new Error('A foto não foi removida');

  async function act(t, type, payload) {
    await request('POST', `/api/rooms/${code}/action`, { token: t.token, type, payload, aid: Math.random().toString(36) });
  }

  async function bot(t) {
    const v = t.last;
    if (!v || !v.game || !v.game.view) return;
    const g = v.game.view;
    const key = v.game.id + ':' + g.key;
    const once = (k) => {
      if (t.acted.has(key + k)) return false;
      t.acted.add(key + k);
      return true;
    };
    switch (v.game.id) {
      case 'quiz':
        if (g.stage === 'question' && !g.mine && once('a')) await act(t, 'answer', { i: g.i, value: g.q.type === 'txt' ? 'Vasco da Gama' : 0 });
        break;
      case 'dupla':
        if (g.step === 'first' && once('s')) await act(t, 'pick', { i: g.i, who: g.first, value: 1 });
        if (g.step === 'second' && once('g')) await act(t, 'pick', { i: g.i, who: g.second, value: t.name === 'Duendes' ? 0 : 1 });
        break;
      case 'sintonia':
        if (g.step === 'p0' && once('0')) await act(t, 'say', { i: g.i, who: 0, text: 'Bacalhau com natas' });
        if (g.step === 'p1' && once('1')) await act(t, 'say', { i: g.i, who: 1, text: t.name === 'Estrelas' ? 'bacalhau' : 'Bacalhau com natas' });
        break;
      case 'mimica':
        if (g.stage === 'play' && g.idx < 3 && once('m' + g.idx)) await act(t, g.idx === 1 ? 'pass' : 'got', { turn: g.turn, idx: g.idx });
        break;
      case 'tabu':
        // 1.ª acerta, 2.ª diz uma proibida, 3.ª passa
        if (g.stage === 'play' && g.idx < 3 && once('t' + g.idx)) await act(t, ['got', 'banned', 'pass'][g.idx], { turn: g.turn, idx: g.idx });
        break;
      case 'categorias':
        if (g.stage === 'play' && !g.done && once('c')) {
          const L = g.letter.toLowerCase();
          // Renas e Duendes repetem a 1.ª resposta (sem bónus); as Estrelas erram a letra na 1.ª
          const answers = g.cats.map((_, i) => (i === 0 ? (t.name === 'Estrelas' ? 'zzz' : L + 'amora') : L + 'ola' + t.name.slice(0, 3) + i));
          if (t.name === 'Estrelas') answers[1] = L + 'xpto';
          await act(t, 'draft', { round: g.round, answers: answers.map((a) => a.slice(0, 2)) });
          await act(t, t.name === 'Renas Loucas' ? 'stop' : 'done', { round: g.round, answers });
        }
        // as outras equipas aceitam tudo menos o "xpto"
        if (g.stage === 'judge') for (const it of g.jury) if (it.vote == null && once('j' + it.key)) await act(t, 'judge', { round: g.round, key: it.key, yes: !it.text.includes('xpto') });
        break;
      case 'nostalgia':
        if (g.stage === 'answer' && g.mine == null && once('n' + g.i)) await act(t, 'answer', { i: g.i, text: t === teams[0] ? 'a frase certa' : 'outra coisa' });
        // só a resposta da 1.ª equipa é aceite pelas outras
        if (g.stage === 'reveal') for (const it of g.jury) if (it.vote == null && once('j' + it.key)) await act(t, 'judge', { i: g.i, key: it.key, yes: it.text === 'a frase certa' });
        if (g.stage === 'verdict') nostalgiaOk[t.name] = g.ok;
        break;
      case 'mestre':
        if (g.stage === 'build' && !g.submitted && once('d')) {
          await act(t, 'draw', { did: g.did, op: 'seg', sid: 'm1', c: '#1d1d1d', w: 0.02, pts: [0.1, 0.1, 0.5, 0.5, 0.9, 0.9] });
          await act(t, 'submit', { round: g.round });
        }
        break;
      case 'pictionary':
        if (g.stage === 'draw' && once('d')) {
          await act(t, 'draw', { did: g.did, op: 'seg', sid: 's1', c: '#c0392b', w: 0.01, pts: [0.1, 0.1, 0.5, 0.5, 0.9, 0.2] });
          await act(t, 'guess', { round: g.round, text: 'qualquer coisa' });
          if (t.name !== 'Estrelas') await act(t, 'guess', { round: g.round, text: g.word.toUpperCase() });
        }
        break;
      case 'gartic':
        if (g.stage === 'step' && !g.submitted && once('st')) {
          if (g.type === 'draw') {
            await act(t, 'draw', { did: g.did, op: 'seg', sid: 'a', c: '#1d1d1d', w: 0.01, pts: [0.2, 0.2, 0.8, 0.8] });
            await act(t, 'submit', { k: g.k });
          } else {
            await act(t, 'draft', { k: g.k, text: 'Um rascunho' });
            if (t.name !== 'Estrelas') await act(t, 'submit', { k: g.k, text: 'Um gato no espaço' });
          }
        }
        if (g.stage === 'vote' && !g.voted && g.options.length && once('v')) await act(t, 'vote', { did: g.options[0].did });
        break;
      case 'desempate':
        if (g.stage === 'answer' && g.mine == null && once('x')) await act(t, 'answer', { value: t.name === 'Renas Loucas' ? 1890 : 1800 });
        break;
    }
  }

  await sleep(300);
  await host('settings', {
    mode: 'personalizado',
    custom: [
      { id: 'quiz', opts: { count: 3, time: 10 } },
      { id: 'dupla', opts: { count: 2, time: 30 } },
      { id: 'sintonia', opts: { count: 2, time: 30 } },
      { id: 'mimica', opts: { turns: 2, time: 30 } },
      { id: 'pictionary', opts: { rounds: 2, time: 30 } },
      { id: 'tabu', opts: { turns: 2, time: 30 } },
      { id: 'categorias', opts: { rounds: 1, count: 4, time: 30 } },
      { id: 'pictionary', opts: { rounds: 2, time: 30, blind: 1 } },
      { id: 'mestre', opts: { rounds: 1, time: 40 } },
      { id: 'nostalgia', opts: { count: 3, time: 10 } },
      { id: 'gartic', opts: { steps: 6, drawTime: 30, writeTime: 15 } },
    ],
  });
  await sleep(100);
  if (screen.settings.custom.length !== 11) throw new Error('Configuração personalizada não ficou guardada');
  await host('start');

  let tied = false;
  const started = Date.now();
  while (Date.now() - started < 240000) {
    await sleep(450);
    if (!screen) continue;
    if (screen.phase === 'final') break;
    if (screen.phase === 'standings' && screen.standings.isLast && !tied) {
      // forçar empate no primeiro lugar para testar o desempate
      const [a, b] = screen.teams;
      if (a.score !== b.score) await host('adjust', { teamId: b.id, pts: a.score - b.score });
      tied = true;
      await sleep(150);
    }
    // a pausa congela o tempo
    if (screen.phase === 'game' && screen.game && screen.game.id === 'mimica' && !seenStages.has('paused')) {
      await host('pause');
      await sleep(200);
      if (!screen.paused || screen.pausedRemaining <= 0) throw new Error('Pausa não funcionou');
      seenStages.add('paused');
      await host('resume');
    }
    await host('next');
  }

  const fin = screen.final;
  console.log('Fase final:', screen.phase);
  console.log('Jogos vistos:', [...seenGames].join(', '));
  console.log('Etapas vistas:', [...seenStages].sort().join(' | '));
  console.log('Eventos de desenho recebidos pela TV:', draws);
  console.log('Classificação:', fin && fin.list.map((t) => `${t.name} ${t.score}`).join(' · '));
  console.log('Pontos por jogo:', fin && JSON.stringify(fin.perGame.map((g) => g.label)));

  const must = ['quiz', 'dupla', 'sintonia', 'mimica', 'pictionary', 'tabu', 'categorias', 'mestre', 'nostalgia', 'gartic', 'desempate'];
  const missing = must.filter((m) => !seenGames.has(m));
  const problems = [];
  if (screen.phase !== 'final') problems.push('não chegou à final');
  if (missing.length) problems.push('faltaram jogos: ' + missing.join(', '));
  if (!draws) problems.push('a TV não recebeu desenhos');
  if (fin && fin.list[0].score === fin.list[1].score) problems.push('o desempate não desfez o empate');
  const stages = ['gartic:reveal', 'gartic:vote', 'gartic:results', 'quiz:reveal', 'pictionary:results', 'tabu:results', 'categorias:reveal', 'mestre:results', 'categorias:judge', 'nostalgia:verdict'];
  for (const st of stages) if (!seenStages.has(st)) problems.push('faltou a etapa ' + st);

  // Desafio de categorias: letra errada não conta, resposta repetida não tem bónus, resposta única tem
  if (catResults) {
    const byName = Object.fromEntries(catResults.map((r) => [teams.find((t) => t.teamId === r.teamId).name, r]));
    const renas = byName['Renas Loucas'].marks;
    const estrelas = byName['Estrelas'].marks;
    if (!renas[0].ok || renas[0].unique) problems.push('categorias: resposta repetida devia contar sem bónus');
    if (!renas[1].ok || !renas[1].unique) problems.push('categorias: resposta única devia ter bónus');
    if (estrelas[1].ok) problems.push('categorias: palavra recusada pelas outras equipas não devia contar');
    if (estrelas[0].ok) problems.push('categorias: resposta com a letra errada não devia contar');
  }
  if (!nostalgiaOk['Renas Loucas'] || nostalgiaOk['Duendes'] !== false) problems.push('nostalgia: os votos das equipas não decidiram bem: ' + JSON.stringify(nostalgiaOk));
  if (fin && fin.list.some((t) => !(t.chemistry >= 0 && t.chemistry <= 100))) problems.push('faltou a percentagem de química');
  console.log('Química:', fin && fin.list.map((t) => `${t.name} ${t.chemistry}%`).join(' · '));
  // Mestre e construtor: a semelhança de uma figura consigo própria é 100%
  const mestre = require('../server/games/mestre.js');
  const fig = mestre._makeFigure(3);
  if (Math.round(mestre._similarity(fig, fig) * 100) !== 100) problems.push('mestre: figura igual devia dar 100%');
  if (mestre._similarity(fig, []) !== 0) problems.push('mestre: desenho vazio devia dar 0%');
  if (!mestreTeams || mestreTeams.some((t) => t.pct == null)) problems.push('mestre: faltou a percentagem de semelhança');
  console.log('Mestre e construtor:', mestreTeams && mestreTeams.map((t) => t.pct + '%').join(' · '));
  if (errors.trim()) problems.push('erros no servidor:\n' + errors);

  srv.kill();
  if (problems.length) {
    console.error('\n❌ FALHOU:\n - ' + problems.join('\n - '));
    process.exit(1);
  }
  console.log('\n✅ Jogo completo simulado sem erros.');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
