/* 100% de Química — ecrã da TV (e comando do anfitrião). */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  const app = Q.$('#app');
  let view = null;
  let role = null;
  let isRemote = false;
  let lastPhase = null;
  let lastTeamIds = new Set();
  const T = {};

  const top = h('header.tv-top');
  const stageEl = h('main.tv-stage', { id: 'stage' });
  const board = h('footer.tv-board');
  const stage = new Q.Slot(stageEl);
  app.append(top, stageEl, board);

  const ctx = {
    role: 'tv',
    team: (id) => T[id] || { name: '?', color: '#888', players: ['', ''] },
    get teams() {
      return view ? view.teams : [];
    },
    get isHost() {
      return role === 'host';
    },
    hostGame: (type, payload) => Q.action('game', { type, payload }),
  };
  Q.tvCtx = ctx;

  // ---------- Arranque ----------
  async function boot() {
    const m = location.pathname.match(/^\/(tv|comando)\/([A-Za-z]{4})$/);
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('q-host') || 'null');
    } catch (_) {}

    // "?ver=1": só mostrar a sala (botão 📺 Ecrã dos telemóveis), sem controlos nem sons
    if (m && new URLSearchParams(location.search).has('ver')) {
      document.body.classList.add('viewer');
      Q.sfx = () => {};
      return start(m[2].toUpperCase(), null);
    }

    if (m) {
      const code = m[2].toUpperCase();
      isRemote = m[1] === 'comando';
      const hashT = new URLSearchParams(location.hash.slice(1)).get('t');
      if (hashT) {
        saved = { code, hostToken: hashT };
        localStorage.setItem('q-host', JSON.stringify(saved));
        history.replaceState(null, '', location.pathname);
      }
      const token = saved && saved.code === code ? saved.hostToken : null;
      if (isRemote && !token) return fatal('Este link de comando não é válido. Lê outra vez o QR Code do anfitrião na TV.');
      return start(code, token);
    }

    if (saved) {
      try {
        const info = await Q.api(`/api/rooms/${saved.code}`);
        return chooseRoom(saved, info);
      } catch (_) {}
    }
    createRoom();
  }

  async function createRoom() {
    try {
      const r = await Q.api('/api/rooms', { seen: Q.loadSeen() });
      localStorage.setItem('q-host', JSON.stringify({ code: r.code, hostToken: r.hostToken }));
      history.replaceState(null, '', '/tv/' + r.code);
      start(r.code, r.hostToken);
    } catch (e) {
      fatal('Não foi possível criar a sala: ' + e.message);
    }
  }

  function chooseRoom(saved, info) {
    Q.setTheme('natal');
    stageEl.replaceChildren(
      h(
        'div.choose.rise',
        h('h1.display.logo-big', logo()),
        h('p.lead', `Já tens uma sala aberta (${saved.code}) com ${Q.plural(info.teams, 'equipa', 'equipas')}.`),
        h(
          'div.row.center-row',
          h('button.btn.gold.big', {
            onclick: () => {
              history.replaceState(null, '', '/tv/' + saved.code);
              start(saved.code, saved.hostToken);
            },
          }, `Continuar a sala ${saved.code}`),
          h('button.btn.ghost.big', { onclick: createRoom }, 'Criar sala nova')
        )
      )
    );
  }

  function fatal(msg) {
    Q.setTheme('natal');
    stageEl.replaceChildren(h('div.choose', h('h1.display.logo-big', logo()), h('p.lead', msg), h('a.btn.gold.big', { href: '/' }, 'Voltar ao início')));
  }

  function start(code, token) {
    Q.session = { code, token };
    document.body.classList.toggle('remote', isRemote);
    Q.connect({
      state: onState,
      invalid: () => {
        localStorage.removeItem('q-host');
        Q.session.token = null;
        start(code, null);
      },
      gone: () => {
        localStorage.removeItem('q-host');
        fatal('Esta sala já não existe (o servidor pode ter sido reiniciado).');
      },
    });
  }

  // ---------- Estado ----------
  function onState(v, r) {
    view = v;
    role = r;
    Q.last = v;
    Q.setTheme(v.theme);
    for (const t of v.teams) T[t.id] = t;
    document.body.dataset.phase = v.phase;
    document.body.classList.toggle('is-host', role === 'host');
    render();
    if (Q.Host) Q.Host.update(v, role, isRemote);
    if (role === 'host' && v.seen) Q.saveSeen(v.seen);
    pausedOverlay(v.paused);
  }

  function logo() {
    return [h('span.l100', '100%'), h('span.lde', ' de '), h('span.lq', 'Química')];
  }

  function renderTop(v) {
    const parts = [h('div.top-logo.display', logo())];
    if (v.phase === 'game' && v.game) {
      parts.push(
        h(
          'div.top-game',
          h('span.top-icon', v.game.icon),
          h('span.top-name', v.game.name),
          v.game.tiebreak ? null : h('span.chip', `Jogo ${v.planIndex + 1} de ${v.plan.length}`)
        )
      );
    } else parts.push(h('div.grow'));
    const join = v.joinBase ? v.joinBase.replace(/^https?:\/\//, '') + '/j/' + v.code : '';
    parts.push(h('div.top-code', h('span.muted', join), h('span.chip.code-chip', 'Sala ', h('b', v.code))));
    top.replaceChildren(...parts);
  }

  function render() {
    const v = view;
    renderTop(v);
    if (lastPhase !== v.phase) {
      if (lastPhase && v.phase === 'game') Q.sfx('whoosh');
      lastPhase = v.phase;
    }
    if (isRemote) return renderRemote(v);
    if (v.phase === 'lobby') stage.render('lobby', () => Lobby(v), v);
    else if (v.phase === 'game' && v.game) {
      if (v.game.intro) stage.render('intro-' + v.planIndex + (v.game.tiebreak ? 't' : ''), () => Intro(v), v.game.deadline);
      else if (v.game.view) {
        const r = Q.games[v.game.id];
        if (r && r.tv) stage.render('g-' + v.game.id + '-' + v.game.view.key, (gv) => r.tv(gv, ctx), v.game.view);
      }
    } else if (v.phase === 'standings') stage.render('standings-' + v.planIndex, () => Standings(v), v.standings);
    else if (v.phase === 'final') stage.render('final', () => Final(v), v.final.list);
    renderBoard(v);
  }

  // ---------- Placar ----------
  const shownScores = {};
  function renderBoard(v) {
    const show = v.phase === 'game' || v.phase === 'standings';
    board.hidden = !show;
    if (!show) return;
    const chips = v.teams.map((t) => {
      const el = h(
        'div.board-team',
        { style: { '--team': t.color } },
        h('span.bt-rank', Q.ordinal(t.rank)),
        Q.face(t),
        h('span.bt-name', t.name),
        h('span.bt-score.display', t.score),
        t.connected ? null : h('span.bt-off', { title: 'Telemóvel desligado' }, '⚠')
      );
      const before = shownScores[t.id];
      if (before != null && t.score !== before) {
        const diff = t.score - before;
        el.append(h('span.bt-delta', { class: diff < 0 ? 'neg' : '' }, (diff > 0 ? '+' : '') + diff));
      }
      shownScores[t.id] = t.score;
      return el;
    });
    board.replaceChildren(...chips);
  }

  // ---------- Sala de espera ----------
  function Lobby(v) {
    const joinUrl = (v.joinBase || location.origin) + '/j/' + v.code;
    const teamsBox = h('div.lobby-teams');
    const settingsBox = h('div.lobby-settings');
    const left = h(
      'section.lobby-join',
      h('h1.display.logo-big', logo()),
      h('p.lobby-tag', 'O jogo de festa para duplas. Amigos, irmãos, namorados, colegas: todos jogam!'),
      h(
        'div.join-card',
        h('img.qr', { src: '/api/qr?d=' + encodeURIComponent(joinUrl), alt: 'QR Code para entrar no jogo' }),
        h(
          'div.join-text',
          h('p', 'Uma equipa = duas pessoas e um telemóvel.'),
          h('p.muted', 'Leiam o QR Code ou abram'),
          h('p.join-url', joinUrl.replace(/^https?:\/\//, '')),
          h('div.join-code', h('span.muted', 'Código da sala'), h('span.display.code-big', v.code))
        )
      )
    );
    const el = h('div.lobby', left, h('section.lobby-mid', h('h2.section-title', 'Equipas'), teamsBox), role === 'host' ? settingsBox : null);

    let settingsJson = null;
    function update(nv) {
      const ids = new Set(nv.teams.map((t) => t.id));
      const fresh = nv.teams.filter((t) => !lastTeamIds.has(t.id));
      if (fresh.length && lastTeamIds.size + fresh.length === ids.size && lastTeamIds.size) Q.sfx('join');
      lastTeamIds = ids;
      teamsBox.replaceChildren(
        ...(nv.teams.length
          ? nv.teams
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((t) =>
                h(
                  'div.team-card',
                  { class: fresh.includes(t) ? 'pop' : '', style: { '--team': t.color } },
                  Q.face(t),
                  h(
                    'div.tc-text',
                    h('div.tc-name', h('span.dot', { class: t.connected ? '' : 'off' }), t.name),
                    h('div.tc-players', t.players[0], ' & ', t.players[1])
                  ),
                  role === 'host'
                    ? h('button.tc-kick', { 'aria-label': 'Remover ' + t.name, title: 'Remover equipa', onclick: () => confirm(`Remover a equipa ${t.name}?`) && Q.host('kick', { teamId: t.id }) }, '✕')
                    : null
                )
              )
          : [h('div.empty-teams', h('p.display', 'À espera das equipas…'), h('p.muted', 'Cada dupla entra com um telemóvel. Podem ser até 10 equipas.'))])
      );
      if (role === 'host' && Q.Host) {
        const j = JSON.stringify([nv.settings, nv.teams.length]);
        const ae = document.activeElement;
        const typing = ae && settingsBox.contains(ae) && ae.tagName === 'INPUT' && ae.type === 'number';
        if (j !== settingsJson && !typing) {
          settingsJson = j;
          settingsBox.replaceChildren(Q.Host.settingsPanel(nv));
        }
      }
    }
    update(v);
    return { el, update };
  }

  // ---------- Apresentação de cada jogo ----------
  function Intro(v) {
    const g = v.game;
    Q.sfx('reveal');
    const timer = Q.timer(g.deadline, 15, { size: '6rem' });
    const next = v.plan[v.planIndex + 1];
    return {
      el: h(
        'div.intro',
        h('div.ribbon-band'),
        h(
          'div.intro-card.pop',
          v.notice ? h('p.chip.notice', 'ℹ️ ', v.notice) : null,
          h('div.intro-count', g.tiebreak ? 'Desempate!' : `Jogo ${v.planIndex + 1} de ${v.plan.length} · vale até ${g.points} pontos`),
          h('div.intro-icon', g.icon),
          h('h1.display.intro-name', g.name),
          h('p.intro-desc', g.description),
          h('ul.intro-rules', g.rules.map((r) => h('li', r))),
          h(
            'div.intro-foot',
            h('div.row', timer, h('span.muted', 'Começa automaticamente.', role === 'host' ? ' Carrega em Avançar para começar já.' : '')),
            !g.tiebreak && next ? h('span.chip', 'A seguir: ', next.icon, ' ', next.name) : null
          )
        )
      ),
      update: () => timer._timer.set(view.game.deadline),
    };
  }

  // ---------- Classificação entre jogos ----------
  function Standings(v) {
    const s = v.standings;
    const max = Math.max(1, ...s.list.map((t) => t.score));
    const next = v.plan[v.planIndex + 1];
    Q.sfx('reveal');
    const rows = s.list.map((t, i) => {
      const prev = t.score - t.gained;
      const bar = h('i', { style: { width: (Math.max(0, prev) / max) * 100 + '%' } });
      const moved = t.prevRank - t.rank;
      const row = h(
        'div.st-row',
        { style: { '--team': t.color, animationDelay: i * 0.08 + 's' } },
        h('span.st-rank.display', t.rank),
        h('div.st-who', Q.face(t), h('div.st-text', h('div.st-name', t.name), h('div.st-players.muted', t.players.join(' & ')))),
        h('div.st-bar', bar),
        h('span.st-gain', t.gained ? '+' + t.gained : ''),
        h('span.st-move', { class: moved > 0 ? 'up' : moved < 0 ? 'down' : '' }, moved > 0 ? '▲' + moved : moved < 0 ? '▼' + -moved : ''),
        h('span.st-score.display', t.score)
      );
      row.classList.add('rise');
      setTimeout(() => (bar.style.width = (t.score / max) * 100 + '%'), 450 + i * 80);
      return row;
    });
    const timer = Q.timer(s.deadline, 30, { size: '4.2rem' });
    return {
      el: h(
        'div.standings',
        h('div.st-head', h('h1.display', 'Classificação'), h('span.muted', `Depois de ${s.icon} ${s.gameName}`)),
        h('div.st-list', rows),
        h(
          'div.st-foot',
          timer,
          h('span', s.isLast ? 'A seguir: resultados finais!' : next ? `A seguir: ${next.icon} ${next.name}` : ''),
          role === 'host' ? h('span.muted', 'Carrega em Avançar para continuar.') : null
        )
      ),
      update: () => timer._timer.set(view.standings.deadline),
    };
  }

  // ---------- Final ----------
  function Final(v) {
    const f = v.final;
    const list = f.list;
    setTimeout(() => {
      Q.sfx('fanfare');
      Q.confetti(6000);
    }, 600);
    const podiumOrder = [list[1], list[0], list[2]].filter(Boolean);
    const podium = h(
      'div.podium',
      podiumOrder.map((t) =>
        h(
          'div.pod',
          { class: 'p' + t.rank, style: { '--team': t.color } },
          Q.face(t),
          h('div.pod-name', t.rank === 1 ? '👑 ' : '', t.name),
          h('div.pod-players.muted', t.players.join(' & ')),
          h('div.pod-block', h('span.display.pod-rank', t.rank), h('span.display.pod-score', t.score + ' pts'))
        )
      )
    );
    const rest = list.slice(3).map((t) => h('div.fin-row', { style: { '--team': t.color } }, h('span.display', t.rank), Q.face(t) || h('span.dot'), h('span.grow', t.name), h('b', t.score)));
    const chem = list.filter((t) => t.chemistry != null).sort((a, b) => b.chemistry - a.chemistry);
    const chemBox = chem.length
      ? h(
          'div.chem-box',
          h('h2.section-title', 'Percentagem de química'),
          chem.map((t) => {
            const fill = h('i');
            setTimeout(() => (fill.style.width = t.chemistry + '%'), 900);
            return h(
              'div.chem-row',
              { style: { '--team': t.color } },
              h('div.chem-who', h('b', t.players.join(' & ')), h('small.muted', t.name)),
              h('div.chem-bar', fill),
              h('span.display.chem-pct', t.chemistry + '%')
            );
          }),
          h('p.muted', (chem[1] && chem[1].chemistry === chem[0].chemistry ? '' : chem[0].players.join(' & ') + ': ') + Q.chemistryText(chem[0].chemistry))
        )
      : null;
    return {
      el: h(
        'div.final',
        h('div.fin-head', h('p.fin-kicker', 'E os vencedores são…'), h('h1.display.fin-winner', list[0] ? list[0].name : '')),
        h('div.fin-body', h('div.fin-left', podium, rest.length ? h('div.fin-rest', rest) : null), h('div.fin-right', chemBox, h('h2.section-title', 'Como foi o jogo'), evolutionChart(f))),
        role === 'host' ? h('div.fin-actions', h('button.btn.gold', { onclick: () => Q.host('reset') }, 'Jogar outra vez com as mesmas equipas')) : null
      ),
    };
  }

  function evolutionChart(f) {
    const snaps = f.snapshots;
    const W = 600;
    const H = 320;
    const pad = { l: 40, r: 16, t: 16, b: 70 };
    const max = Math.max(10, ...snaps.flatMap((s) => Object.values(s.scores)));
    const x = (i) => pad.l + (i / Math.max(1, snaps.length - 1)) * (W - pad.l - pad.r);
    const y = (val) => H - pad.b - (val / max) * (H - pad.t - pad.b);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('class', 'evo');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Evolução da pontuação de cada equipa ao longo dos jogos');
    const add = (tag, attrs, text) => {
      const e = document.createElementNS(ns, tag);
      for (const [k, val] of Object.entries(attrs)) e.setAttribute(k, val);
      if (text != null) e.textContent = text;
      svg.append(e);
      return e;
    };
    for (let k = 0; k <= 4; k++) {
      const val = Math.round((max * k) / 4);
      add('line', { x1: pad.l, x2: W - pad.r, y1: y(val), y2: y(val), class: 'grid' });
      add('text', { x: pad.l - 8, y: y(val) + 4, 'text-anchor': 'end', class: 'tick' }, val);
    }
    snaps.forEach((s, i) => {
      const label = s.label.length > 14 ? s.label.slice(0, 13) + '…' : s.label;
      add('text', { x: x(i), y: H - pad.b + 18, 'text-anchor': 'end', class: 'tick', transform: `rotate(-35 ${x(i)} ${H - pad.b + 18})` }, label);
    });
    for (const t of f.list) {
      const pts = snaps.map((s, i) => `${x(i)},${y(s.scores[t.id] || 0)}`).join(' ');
      add('polyline', { points: pts, fill: 'none', stroke: t.color, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      const last = snaps.length - 1;
      add('circle', { cx: x(last), cy: y(snaps[last].scores[t.id] || 0), r: 6, fill: t.color });
    }
    const legend = h('div.legend', f.list.map((t) => h('span.chip', { style: { '--team': t.color } }, h('span.dot'), t.name)));
    return h('div.evo-box', svg, legend);
  }

  // ---------- Comando no telemóvel do anfitrião ----------
  function renderRemote(v) {
    board.hidden = true;
    if (v.phase === 'lobby') return stage.render('lobby', () => Lobby(v), v);
    const key = [v.phase, v.planIndex, v.game && v.game.intro, v.game && v.game.view && v.game.view.key].join('|');
    stage.render('remote-' + key, () => {
      const box = h('div.remote-status');
      const fill = (nv) => {
        const g = nv.game;
        let title = '';
        let sub = '';
        if (nv.phase === 'game' && g) {
          title = `${g.icon} ${g.name}`;
          sub = g.intro ? 'Apresentação das regras' : stageLabel(g);
        } else if (nv.phase === 'standings') {
          title = 'Classificação';
          sub = nv.standings.isLast ? 'A seguir: resultados finais' : 'Entre jogos';
        } else if (nv.phase === 'final') {
          title = 'Resultados finais';
          sub = nv.final.list[0] ? 'Vencedora: ' + nv.final.list[0].name : '';
        }
        const deadline = nv.phase === 'standings' ? nv.standings.deadline : g ? (g.intro ? g.deadline : g.view && g.view.deadline) : null;
        box.replaceChildren(
          h('h1.display', title),
          h('p.muted', sub),
          deadline ? Q.timer(deadline, (g && g.view && g.view.total) || 30, { size: '5rem' }) : null,
          h(
            'div.remote-scores',
            nv.teams.map((t) => h('div.fin-row', { style: { '--team': t.color } }, h('span.display', t.rank), h('span.dot', { class: t.connected ? '' : 'off' }), h('span.grow', t.name), h('b', t.score)))
          )
        );
      };
      fill(v);
      return { el: box, update: fill };
    }, v);
  }

  function stageLabel(g) {
    const s = g.view && g.view.stage;
    return (
      {
        question: 'Pergunta em curso',
        answer: 'Equipas a responder',
        reveal: 'Revelação das respostas',
        ready: 'A preparar o turno',
        play: 'Jogo em curso',
        judge: 'As equipas decidem',
        verdict: 'Decisão',
        draw: 'A desenhar',
        results: 'Resultados',
        step: 'Etapa em curso',
        vote: 'Votação',
      }[s] || ''
    );
  }

  // ---------- Pausa ----------
  let pauseEl = null;
  function pausedOverlay(on) {
    if (on && !pauseEl) {
      const isHost = role === 'host';
      pauseEl = h(
        'div.overlay.paused',
        h(
          'div',
          h('div.display.pause-title', 'Pausa'),
          h('p.muted', isHost ? (isRemote ? 'Carrega em Retomar para continuar.' : 'Carrega em Retomar ou na tecla P para continuar.') : 'O jogo continua quando o anfitrião retomar.'),
          isHost ? h('button.btn.gold.big', { onclick: () => Q.host('resume') }, '▶ Retomar') : null
        )
      );
      document.body.append(pauseEl);
    } else if (!on && pauseEl) {
      pauseEl.remove();
      pauseEl = null;
    }
  }

  boot();
})();
