/* 100% de Química — controlos do anfitrião (na TV e no comando do telemóvel). */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const THEMES = [
    { id: 'natal', name: 'Natal' },
    { id: 'neutro', name: 'Neutro' },
  ];

  let v = null;
  let remote = false;
  let dock = null;
  let idleTimer = null;

  function btn(label, icon, onclick, cls = '') {
    return h('button.dock-btn', { class: cls, onclick, title: label }, h('span.dock-ico', { 'aria-hidden': 'true' }, icon), h('span.dock-label', label));
  }

  function modal(title, body, onClose) {
    const close = () => {
      ov.remove();
      document.removeEventListener('keydown', esc);
      onClose && onClose();
    };
    const esc = (e) => e.key === 'Escape' && close();
    const ov = h(
      'div.overlay',
      { onclick: (e) => e.target === ov && close() },
      h('div.modal.pop', { role: 'dialog', 'aria-label': title }, h('h2', title), body, h('div.row.modal-foot', h('span.grow'), h('button.btn', { onclick: close }, 'Fechar')))
    );
    document.addEventListener('keydown', esc);
    document.body.append(ov);
    return close;
  }

  function adjustModal() {
    const list = h('div.adjust-list');
    const fill = () =>
      list.replaceChildren(
        ...v.teams.map((t) =>
          h(
            'div.adjust-row',
            { style: { '--team': t.color } },
            h('span.dot'),
            h('span.grow', t.name),
            h('b.display.adj-score', t.score),
            ...[-10, -5, 5, 10].map((d) => h('button.btn.small', { class: d > 0 ? 'gold' : 'ghost', onclick: () => Q.host('adjust', { teamId: t.id, pts: d }).then(() => setTimeout(fill, 150)) }, (d > 0 ? '+' : '') + d))
          )
        )
      );
    fill();
    const iv = setInterval(fill, 1000);
    modal('Ajustar pontos', h('div', h('p.muted', 'Para resolver discussões ou dar pontos de desafios feitos fora do telemóvel.'), list), () => clearInterval(iv));
  }

  function correctionModal() {
    const gv = v.game.view;
    const list = h('div.adjust-list');
    const fill = () => {
      const g = v.game && v.game.view;
      if (!g || (!g.results && !g.corrections)) return list.replaceChildren(h('p.muted', 'Já não há respostas para corrigir.'));
      // minijogos com várias respostas por equipa enviam uma lista "corrections" genérica
      if (g.corrections) {
        return list.replaceChildren(
          ...g.corrections.map((c) => {
            const t = v.teams.find((x) => x.id === c.teamId) || { name: '?', color: '#888' };
            return h(
              'div.adjust-row',
              { style: { '--team': t.color } },
              h('span.dot'),
              h('div.grow', h('div', t.name, h('span.muted', ' · ' + c.label)), h('div.muted', c.answer)),
              h('span', { class: c.ok ? 'ok-txt' : 'bad-txt' }, c.ok ? '✓ ' + c.pts : '✗'),
              h('button.btn.small.gold', { onclick: () => Q.action('game', { type: 'toggle', payload: { teamId: c.teamId, key: c.key } }).then(() => setTimeout(fill, 200)) }, 'Mudar')
            );
          })
        );
      }
      list.replaceChildren(
        ...g.results.map((r) => {
          const t = v.teams.find((x) => x.id === r.teamId) || { name: '?', color: '#888' };
          const ok = v.game.id === 'quiz' ? r.ok : r.level > 0;
          const ans = v.game.id === 'quiz' ? r.answer || '(sem resposta)' : `${r.a || '—'} / ${r.b || '—'}`;
          return h(
            'div.adjust-row',
            { style: { '--team': t.color } },
            h('span.dot'),
            h('div.grow', h('div', t.name), h('div.muted', ans)),
            h('span', { class: ok ? 'ok-txt' : 'bad-txt' }, ok ? '✓ ' + r.pts : '✗'),
            h('button.btn.small.gold', { onclick: () => Q.action('game', { type: 'toggle', payload: { teamId: r.teamId } }).then(() => setTimeout(fill, 200)) }, 'Mudar')
          );
        })
      );
    };
    fill();
    const iv = setInterval(fill, 800);
    modal('Corrigir respostas', h('div', h('p.muted', v.game.id === 'sintonia' ? 'Cada toque muda entre: parecidas, iguais e diferentes.' : 'Toca em Mudar para trocar entre certa e errada.'), list), () => clearInterval(iv));
    return gv;
  }

  function remoteModal() {
    const url = location.origin + '/comando/' + Q.session.code + '#t=' + Q.session.token;
    modal(
      'Comando no telemóvel',
      h(
        'div.stack',
        h('p', 'Lê este código com o telemóvel do anfitrião para controlar o jogo à distância. Não o mostres às equipas!'),
        h('img.qr.qr-modal', { src: '/api/qr?d=' + encodeURIComponent(url), alt: 'QR Code do comando do anfitrião' })
      )
    );
  }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
  }

  function toggleMute() {
    Q.setMuted(!Q.muted);
    Q.toast(Q.muted ? 'Som desligado' : 'Som ligado');
    renderDock();
  }

  function next() {
    Q.unlockAudio();
    Q.host('next');
  }

  function renderDock() {
    if (!dock || !v) return;
    const inGame = v.phase === 'game' || v.phase === 'standings';
    const canCorrect = v.phase === 'game' && v.game && v.game.view && (!!v.game.view.corrections || (v.game.view.stage === 'reveal' && (v.game.id === 'quiz' || v.game.id === 'sintonia')));
    const items = [];
    if (inGame) {
      items.push(btn('Avançar', '⏭', next, 'main'));
      items.push(v.paused ? btn('Retomar', '▶', () => Q.host('resume'), 'warn') : btn('Pausar', '⏸', () => Q.host('pause')));
      if (canCorrect) items.push(btn('Corrigir', '✔', correctionModal, 'gold'));
      items.push(btn('Pontos', '±', adjustModal));
      if (v.phase === 'game') items.push(btn('Saltar jogo', '⤼', () => confirm('Saltar o resto deste jogo? Os pontos já ganhos ficam.') && Q.host('skip')));
      items.push(btn('Terminar', '🏁', () => confirm('Terminar o jogo agora e mostrar os resultados finais?') && Q.host('end')));
    }
    if (v.phase === 'final' && remote) items.push(btn('Jogar outra vez', '↺', () => Q.host('reset'), 'main'));
    if (!remote) {
      items.push(btn('Comando', '📱', remoteModal));
      items.push(btn('Ecrã inteiro', '⛶', fullscreen));
    }
    items.push(btn(Q.muted ? 'Som desligado' : 'Som', Q.muted ? '🔇' : '🔊', toggleMute));
    dock.replaceChildren(...items);
  }

  function wake() {
    if (!dock || remote) return;
    dock.classList.remove('idle');
    document.body.classList.remove('cursor-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (dock.contains(document.activeElement)) return;
      dock.classList.add('idle');
      document.body.classList.add('cursor-idle');
    }, 4000);
  }

  function update(nv, role, isRemote) {
    v = nv;
    remote = isRemote;
    if (role !== 'host') {
      if (dock) dock.remove();
      dock = null;
      return;
    }
    if (!dock) {
      dock = h('nav.dock', { 'aria-label': 'Controlos do anfitrião' });
      document.body.append(dock);
      if (!remote) {
        ['mousemove', 'pointerdown', 'keydown'].forEach((e) => window.addEventListener(e, wake, { passive: true }));
        wake();
      }
      window.addEventListener('keydown', (e) => {
        if (!v || /input|select|textarea/i.test((e.target && e.target.tagName) || '')) return;
        if ((e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') && (v.phase === 'game' || v.phase === 'standings')) {
          e.preventDefault();
          next();
        } else if (e.key === 'p' || e.key === 'P') Q.host(v.paused ? 'resume' : 'pause');
        else if (e.key === 'f' || e.key === 'F') fullscreen();
        else if (e.key === 'm' || e.key === 'M') toggleMute();
      });
    }
    renderDock();
  }

  // ---------- Configuração na sala de espera ----------
  function settingsPanel(nv) {
    const s = nv.settings;
    const send = (patch) => Q.host('settings', patch);
    const catalog = nv.catalog || [];
    const byId = Object.fromEntries(catalog.map((c) => [c.id, c]));
    const n = nv.teams.length;
    const skipped = (def) =>
      s.noTv && def.needsTv
        ? h('small.muted', ' · precisa de TV, vai ser saltado')
        : def.minTeams > Math.max(1, n)
          ? h('small.muted', ` · só com ${def.minTeams} ou mais equipas`)
          : null;

    const maxPts = (def) => h('small.muted', ` · até ${Math.round(s.gamePoints * (def.chemistry ? 1.5 : 1))} pontos`);

    const modeBtns = h(
      'div.seg',
      [...Object.entries(nv.modes).map(([id, m]) => [id, m.label, m.hint]), ['personalizado', 'Personalizado', 'tu escolhes']].map(([id, label, hint]) =>
        h('button.seg-btn', { class: s.mode === id ? 'on' : '', 'aria-pressed': String(s.mode === id), onclick: () => send({ mode: id }) }, h('b', label), h('small', hint))
      )
    );

    const plan = s.mode === 'personalizado' ? s.custom : nv.modes[s.mode].plan;
    let planBox;
    if (s.mode === 'personalizado') {
      const custom = s.custom.map((x) => ({ id: x.id, opts: { ...x.opts } }));
      let debounce = null;
      const push = (delay) => {
        clearTimeout(debounce);
        debounce = setTimeout(() => send({ custom }), delay || 0);
      };
      const rows = custom.map((item, i) => {
        const def = byId[item.id];
        if (!def) return null;
        return h(
          'div.plan-row.editable',
          h('span.plan-ico', def.icon),
          h('div.grow', h('div.plan-name', def.name, maxPts(def), skipped(def)), h(
            'div.plan-opts',
            def.options.map((o) =>
              h(
                'label.opt',
                o.label,
                h('input.input.opt-input', {
                  type: 'number',
                  min: o.min,
                  max: o.max,
                  step: o.step || 1,
                  value: item.opts[o.key] != null ? item.opts[o.key] : o.default,
                  oninput: (e) => {
                    item.opts[o.key] = Number(e.target.value);
                    push(600);
                  },
                })
              )
            )
          )),
          h(
            'div.plan-move',
            h('button.icon-btn', { 'aria-label': 'Subir', disabled: i === 0, onclick: () => { [custom[i - 1], custom[i]] = [custom[i], custom[i - 1]]; push(); } }, '▲'),
            h('button.icon-btn', { 'aria-label': 'Descer', disabled: i === custom.length - 1, onclick: () => { [custom[i + 1], custom[i]] = [custom[i], custom[i + 1]]; push(); } }, '▼'),
            h('button.icon-btn', { 'aria-label': 'Retirar ' + def.name, onclick: () => { custom.splice(i, 1); push(); } }, '✕')
          )
        );
      });
      const sel = h('select.input', catalog.map((c) => h('option', { value: c.id }, `${c.icon} ${c.name}${s.noTv && c.needsTv ? ' (precisa de TV)' : ''}`)));
      planBox = h(
        'div.plan',
        rows.length ? rows : h('p.muted', 'Ainda não escolheste nenhum jogo.'),
        h('div.row.add-row', sel, h('button.btn.gold', { onclick: () => { const def = byId[sel.value]; const opts = {}; def.options.forEach((o) => (opts[o.key] = o.default)); custom.push({ id: def.id, opts }); push(); } }, 'Adicionar jogo'))
      );
    } else {
      planBox = h('div.plan', plan.map((p) => (byId[p.id] ? h('div.plan-row', h('span.plan-ico', byId[p.id].icon), h('span.plan-name', byId[p.id].name, maxPts(byId[p.id]), skipped(byId[p.id]))) : null)));
    }

    const themeBtns = h('div.seg.small', THEMES.map((t) => h('button.seg-btn', { class: s.theme === t.id ? 'on' : '', 'aria-pressed': String(s.theme === t.id), onclick: () => send({ theme: t.id }) }, h('b', t.name))));

    const points = h(
      'label.opt.game-points',
      'Pontos máximos de cada jogo (os de dupla valem 1,5 vezes mais)',
      h('input.input.opt-input', { type: 'number', min: 20, max: 1000, step: 10, value: s.gamePoints, onchange: (e) => send({ gamePoints: Number(e.target.value) }) })
    );

    const needMore = plan.map((p) => byId[p.id]).filter((d, i, a) => d && d.minTeams > Math.max(1, n) && a.indexOf(d) === i);
    return h(
      'div.settings',
      h('h2.section-title', 'Preparar o jogo'),
      modeBtns,
      h('label.toggle', h('input', { type: 'checkbox', checked: s.random, onchange: (e) => send({ random: e.target.checked }) }), h('span', 'Baralhar a ordem dos jogos')),
      h('label.toggle', h('input', { type: 'checkbox', checked: !!s.noTv, onchange: (e) => send({ noTv: e.target.checked }) }), h('span', 'Sem TV: cada telemóvel tem um botão 📺 Ecrã para ver a pergunta, os desenhos e a classificação')),
      planBox,
      h('div.row.theme-row', h('span', 'Tema'), themeBtns),
      points,
      needMore.length && n ? h('p.muted', `${needMore.map((d) => d.name).join(' e ')}: só com ${Math.max(...needMore.map((d) => d.minTeams))} ou mais equipas, porque há votação. ${needMore.length > 1 ? 'Vão ser saltados' : 'Vai ser saltado'}.`) : null,
      h('button.btn.primary.big.block.start-btn', { disabled: !n || !plan.length, onclick: () => { Q.unlockAudio(); Q.sfx('start'); Q.host('start'); } }, n ? `Começar o jogo com ${Q.plural(n, 'equipa', 'equipas')}` : 'À espera de equipas para começar')
    );
  }

  Q.Host = { update, settingsPanel };
})();
