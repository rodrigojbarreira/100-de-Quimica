/* 100% de Química — telemóvel de cada equipa. */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  const app = Q.$('#app');
  const head = h('header.ph-head');
  const main = h('main.ph-main');
  const slot = new Q.Slot(main);
  app.append(head, main);

  let view = null;
  let conn = null;
  let lastPhase = null;
  let lastScore = null;

  const ctx = {
    role: 'phone',
    get me() {
      return view && view.me;
    },
    act: (type, payload) => Q.action(type, payload),
  };

  // ---------- Entrada ----------
  function saved() {
    try {
      return JSON.parse(localStorage.getItem('q-team') || 'null');
    } catch (_) {
      return null;
    }
  }

  async function boot() {
    Q.setTheme('natal');
    const m = location.pathname.match(/^\/j\/([A-Za-z]{4})$/);
    const urlCode = m ? m[1].toUpperCase() : new URLSearchParams(location.search).get('sala');
    const s = saved();
    if (new URLSearchParams(location.search).has('semtv')) return joinForm('', true);
    if (s && (!urlCode || urlCode.toUpperCase() === s.code)) {
      try {
        const r = await Q.api(`/api/rooms/${s.code}/join`, { token: s.token });
        return start(s.code, r.token);
      } catch (_) {
        localStorage.removeItem('q-team');
      }
    }
    joinForm(urlCode ? urlCode.toUpperCase() : '');
  }

  // ---------- Foto da equipa ----------
  const PHOTO_SIZE = 480;

  /** Corta a foto em quadrado e reduz-na, para ser rápida de enviar. Devolve um data URL JPEG. */
  function shrinkPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const size = Math.min(PHOTO_SIZE, side);
        const c = h('canvas', { width: size, height: size });
        const g = c.getContext('2d');
        g.fillStyle = '#fff'; // imagens com transparência
        g.fillRect(0, 0, size, size);
        g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Não foi possível abrir essa foto. Experimentem outra.'));
      };
      img.src = url;
    });
  }

  const sendPhoto = (code, token, photo) => Q.api(`/api/rooms/${code}/photo`, { token, photo });

  /** Tirar uma foto, escolher da galeria ou remover. "onChange" recebe o data URL (ou null) e pode ser assíncrono. */
  function photoPicker(current, onChange) {
    let shown = current;
    const preview = h('div.photo-preview');
    const change = async (getPhoto) => {
      el.classList.add('busy');
      try {
        const photo = await getPhoto();
        await onChange(photo);
        show(photo);
      } catch (e) {
        Q.toast(e.message);
      }
      el.classList.remove('busy');
    };
    const input = (label, capture) =>
      h('input', {
        type: 'file', accept: 'image/*', capture: capture || null, hidden: true, 'aria-label': label,
        onchange: (e) => {
          const file = e.target.files[0];
          e.target.value = ''; // permite escolher a mesma foto outra vez
          if (file) change(() => shrinkPhoto(file));
        },
      });
    const camera = input('Tirar foto', 'user');
    const gallery = input('Escolher da galeria');
    const remove = h('button.btn.ghost.small', { type: 'button', onclick: () => change(async () => null) }, 'Remover');
    const el = h(
      'div.photo-picker',
      preview,
      h(
        'div.photo-btns',
        h('button.btn.small', { type: 'button', onclick: () => camera.click() }, '📷 Tirar foto'),
        h('button.btn.small', { type: 'button', onclick: () => gallery.click() }, '🖼️ Galeria'),
        remove
      ),
      camera,
      gallery
    );
    function show(src) {
      shown = src;
      preview.replaceChildren(src ? h('img', { src, alt: 'Foto da equipa' }) : h('span', '👥'));
      remove.hidden = !src;
    }
    show(shown);
    return { el, set: (src) => src !== shown && show(src) };
  }

  /** Formulário de entrada. Com "create", cria primeiro uma sala só com telemóveis e este fica o anfitrião. */
  function joinForm(code, create) {
    head.replaceChildren(h('div.ph-logo.display', h('span.l100', '100%'), ' de Química'));
    const err = h('p.error', { role: 'alert' });
    const codeIn = h('input.input.code', { id: 'code', maxlength: 4, autocomplete: 'off', autocapitalize: 'characters', inputmode: 'text', value: code, placeholder: 'ABCD', 'aria-label': 'Código da sala' });
    const nameIn = h('input.input', { id: 'tname', maxlength: 24, placeholder: 'Ex.: As Renas Loucas', autocomplete: 'off' });
    const p1 = h('input.input', { id: 'p1', maxlength: 16, placeholder: 'Nome', autocomplete: 'off' });
    const p2 = h('input.input', { id: 'p2', maxlength: 16, placeholder: 'Nome', autocomplete: 'off' });
    let photo = null;
    const picker = photoPicker(null, (p) => { photo = p; });
    const go = h('button.btn.primary.big.block', { type: 'submit' }, create ? 'Criar sala e entrar' : 'Entrar no jogo');
    const form = h(
      'form.join.stack.rise',
      {
        onsubmit: async (e) => {
          e.preventDefault();
          err.textContent = '';
          let c = codeIn.value.trim().toUpperCase();
          if (!create && !/^[A-Z]{4}$/.test(c)) return (err.textContent = 'O código da sala tem 4 letras. Pede-o ao anfitrião.');
          if (!p1.value.trim() || !p2.value.trim()) return (err.textContent = 'Escrevam o nome dos dois jogadores.');
          go.disabled = true;
          try {
            if (create) {
              const room = await Q.api('/api/rooms', { noTv: true, seen: Q.loadSeen() });
              c = room.code;
              localStorage.setItem('q-host', JSON.stringify({ code: room.code, hostToken: room.hostToken }));
            }
            const r = await Q.api(`/api/rooms/${c}/join`, { name: nameIn.value, players: [p1.value, p2.value] });
            localStorage.setItem('q-team', JSON.stringify({ code: c, token: r.token }));
            // sem foto joga-se na mesma: se falhar, podem tentar outra vez na sala de espera
            if (photo) await sendPhoto(c, r.token, photo).catch(() => Q.toast('A foto não foi enviada. Tentem outra vez.'));
            history.replaceState(null, '', '/j/' + c);
            Q.unlockAudio();
            start(c, r.token);
          } catch (ex) {
            err.textContent = ex.message;
            go.disabled = false;
          }
        },
      },
      h('h1.display.join-title', create ? 'Jogar só com telemóveis' : 'Entrar na sala'),
      create
        ? h('p.muted', 'Vais criar a sala e ficar como anfitrião. As outras equipas entram com o código ou o QR Code que aparece a seguir.')
        : h('div.field', h('label', { for: 'code' }, 'Código da sala'), codeIn),
      h('div.field', h('label', { for: 'tname' }, 'Nome da equipa'), nameIn),
      h('div.row.two', h('div.field.grow', h('label', { for: 'p1' }, 'Jogador 1'), p1), h('div.field.grow', h('label', { for: 'p2' }, 'Jogador 2'), p2)),
      h('div.field', h('label', 'Foto da equipa (opcional)'), picker.el),
      err,
      go,
      h('p.muted.small-print', 'Uma equipa são duas pessoas a partilhar este telemóvel.')
    );
    main.replaceChildren(form);
    slot.key = null;
    (code || create ? nameIn : codeIn).focus();
  }

  function start(code, token) {
    Q.session = { code, token };
    if (conn) conn.close();
    conn = Q.connect({
      state: onState,
      kicked: () => {
        localStorage.removeItem('q-team');
        Q.toast('A vossa equipa foi removida pelo anfitrião.');
        joinForm(code);
      },
      invalid: () => {
        localStorage.removeItem('q-team');
        joinForm(code);
      },
      gone: () => {
        localStorage.removeItem('q-team');
        Q.toast('Esta sala já não existe.');
        joinForm('');
      },
    });
  }

  // ---------- Estado ----------
  function onState(v) {
    view = v;
    Q.last = v;
    Q.setTheme(v.theme);
    document.body.dataset.phase = v.phase;
    renderHead(v);
    if (lastPhase !== v.phase) {
      if (lastPhase && v.phase === 'game') Q.buzz(60);
      lastPhase = v.phase;
    }
    render(v);
    renderNoTv(v);
    pausedOverlay(v.paused);
  }

  function renderHead(v) {
    const me = v.me;
    const score = h('span.ph-score.display', me.score);
    if (lastScore != null && me.score > lastScore) {
      score.classList.add('pop');
      const delta = h('span.ph-delta', '+' + (me.score - lastScore));
      head.append(delta);
      setTimeout(() => delta.remove(), 1700);
    }
    lastScore = me.score;
    head.style.setProperty('--team', me.color);
    // o "+pontos" fica a acabar a animação enquanto o resto é refeito
    for (const c of [...head.children]) if (!c.classList.contains('ph-delta')) c.remove();
    head.prepend(
      h('div.ph-team', Q.face(me) || h('span.dot'), h('div',h('div.ph-name', me.name), h('div.ph-players.muted', me.players.join(' & ')))),
      v.phase === 'lobby' ? h('span.chip', 'Sala ' + v.code) : h('div.ph-right', h('span.ph-rank.muted', Q.ordinal(me.rank)), score),
      h('button.ph-menu', { 'aria-label': 'Menu', onclick: menu }, '⋯')
    );
  }

  function menu() {
    const close = () => ov.remove();
    const ov = h(
      'div.overlay',
      { onclick: (e) => e.target === ov && close() },
      h(
        'div.modal.pop.stack',
        h('h2', 'Menu'),
        h('button.btn.block', { onclick: () => { Q.setMuted(!Q.muted); close(); Q.toast(Q.muted ? 'Som desligado' : 'Som ligado'); } }, Q.muted ? '🔊 Ligar o som' : '🔇 Desligar o som'),
        h('button.btn.block', { onclick: () => location.reload() }, '↻ Recarregar'),
        h('button.btn.ghost.block', {
          onclick: () => {
            if (!confirm('Sair da sala? Podem voltar a entrar, mas como equipa nova.')) return;
            localStorage.removeItem('q-team');
            location.href = '/jogar';
          },
        }, 'Sair da sala'),
        h('button.btn.primary.block', { onclick: close }, 'Fechar')
      )
    );
    document.body.append(ov);
  }

  function render(v) {
    if (v.phase === 'lobby') return slot.render('lobby', () => Lobby(v), { me: v.me, n: v.teamCount, noTv: v.noTv });
    if (v.phase === 'game' && v.game) {
      if (v.game.intro) return slot.render('intro-' + v.planIndex, () => Intro(v), v.game.deadline);
      if (!v.game.playing) {
        const why = v.game.tiebreak ? 'Este desafio é só para as equipas empatadas.' : 'Este jogo já tinha começado. Entram no próximo!';
        return slot.render('watch', () => ({ el: h('div.ph-center', h('div.big-ico', '📺'), h('h2.display', Q.tvText('Olhem para a TV!', 'Vejam no 📺 Ecrã!')), h('p.muted', why)) }), why);
      }
      const r = Q.games[v.game.id];
      if (r && r.phone && v.game.view) return slot.render('g-' + v.game.id + '-' + v.game.view.key, (gv) => r.phone(gv, ctx), v.game.view);
      return;
    }
    if (v.phase === 'standings') return slot.render('st-' + v.planIndex, () => Standings(v), v.standings);
    if (v.phase === 'final') return slot.render('final', () => Final(v), v.final);
  }

  function Lobby(v) {
    const box = h('div.stack.rise');
    // criado uma só vez: a sala atualiza-se enquanto a câmara ou a galeria estão abertas
    const picker = photoPicker(v.me.photo, (p) => sendPhoto(Q.session.code, Q.session.token, p));
    const fill = (nv) => {
      const me = (nv.me || nv);
      const installBtn = installButton();
      box.replaceChildren(
        h('div.ph-center', h('div.big-ico', '🎄'), h('h1.display', 'Estão dentro!'), h('p.muted', Q.tvText('Olhem para a TV. O jogo começa quando o anfitrião carregar em Começar.', 'O jogo começa quando o anfitrião carregar em Começar.'))),
        h(
          'div.card.stack',
          h('div.field', h('label', 'Foto da equipa'), picker.el),
          h('div.field', h('label', 'Nome da equipa'), h('input.input', { value: me.name, maxlength: 24, onchange: (e) => Q.action('rename', { name: e.target.value }) })),
          h(
            'div.row.two',
            ...[0, 1].map((i) =>
              h('div.field.grow', h('label', 'Jogador ' + (i + 1)), h('input.input', { value: me.players[i], maxlength: 16, onchange: (e) => { const p = me.players.slice(); p[i] = e.target.value; Q.action('rename', { players: p }); } }))
            )
          )
        ),
        h('p.muted.center', Q.plural(nv.n || v.teamCount, 'equipa na sala', 'equipas na sala')),
        nv.noTv && hostToken()
          ? h('div.card.host-hint', h('b', '👑 És o anfitrião.'), ' Carrega em ', h('b', 'Comando'), ' (em baixo) para escolher os jogos e começar.')
          : null,
        nv.noTv ? inviteCard(v.code) : null,
        installBtn
      );
    };
    fill({ me: v.me, n: v.teamCount, noTv: v.noTv });
    return {
      el: box,
      update: (nv) => {
        picker.set(nv.me.photo);
        if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
        fill(nv);
      },
    };
  }

  function installButton() {
    if (Q.isStandalone()) return null;
    if (Q.installPrompt) {
      return h('button.btn.ghost.block', {
        onclick: async () => {
          Q.installPrompt.prompt();
          Q.installPrompt = null;
        },
      }, '📲 Instalar a app no telemóvel');
    }
    if (Q.isIOS() && location.protocol === 'https:') {
      return h('p.muted.center.small-print', 'Para instalar no iPhone: toca em Partilhar e depois em "Adicionar ao ecrã principal".');
    }
    return null;
  }
  document.addEventListener('q-installable', () => view && view.phase === 'lobby' && (slot.key = null, render(view)));

  function Intro(v) {
    const g = v.game;
    Q.buzz([40, 60, 40]);
    const t = Q.timer(g.deadline, 15, { kind: 'bar' });
    return {
      el: h('div.stack.rise', v.notice ? h('p.muted.center', 'ℹ️ ', v.notice) : null, h('div.ph-center', h('div.big-ico', g.icon), h('h1.display', g.name), h('p.muted', g.description), g.points ? h('span.chip', `Vale até ${g.points} pontos`) : null), h('ul.ph-rules', g.rules.map((r) => h('li', r))), t, h('p.muted.center', 'Vai começar daqui a pouco…')),
      update: () => t._timer.set(view.game.deadline),
    };
  }

  function Standings(v) {
    const s = v.standings;
    const me = s.me;
    return {
      el: h(
        'div.ph-center.rise',
        h('p.muted', `Depois de ${s.icon} ${s.gameName}`),
        h('div.display.ph-place', Q.ordinal(me.rank)),
        h('p', `lugar entre ${s.total} ${s.total === 1 ? 'equipa' : 'equipas'}`),
        h('div.card.ph-pts', h('div', h('span.display.big-num', me.score), ' pontos'), me.gained ? h('div.ok-txt', `+${me.gained} neste jogo`) : h('div.muted', 'Sem pontos neste jogo. Ainda vão a tempo!')),
        h('p.muted', s.isLast ? 'A seguir: resultados finais!' : Q.tvText('Olhem para a TV para ver a classificação.', 'Vejam a classificação no 📺 Ecrã.'))
      ),
    };
  }

  function Final(v) {
    const f = v.final;
    const won = f.me.rank === 1;
    if (won) {
      Q.confetti(5000);
      Q.buzz([100, 80, 100, 80, 300]);
      Q.sfx('fanfare');
    }
    return {
      el: h(
        'div.ph-center.rise',
        h('div.big-ico', won ? '🏆' : '🎁'),
        h('h1.display', won ? 'Ganharam!' : `Ficaram em ${Q.ordinal(f.me.rank)} lugar`),
        h('p', won ? 'São os vencedores da noite!' : `A vencedora foi ${f.winner.name}.`),
        f.me.chemistry == null ? null : h('div.card.chem-card', h('p.muted', f.me.players.join(' & ')), h('div.display.chem-big', f.me.chemistry + '%'), h('b', 'de química'), h('p.muted', Q.chemistryText(f.me.chemistry))),
        h('div.card.ph-pts', h('span.display.big-num', f.me.score), ' pontos'),
        h('p.muted', 'Obrigado por jogarem! Se o anfitrião começar outro jogo, continuam nesta sala.')
      ),
    };
  }

  // ---------- Modo só com telemóveis ----------
  /** Este telemóvel é o do anfitrião desta sala? (guardado quando criou a sala) */
  function hostToken() {
    try {
      const s = JSON.parse(localStorage.getItem('q-host') || 'null');
      return s && Q.session && s.code === Q.session.code ? s.hostToken : null;
    } catch (_) {
      return null;
    }
  }

  function hostAct(type, payload) {
    const token = hostToken();
    if (!token) return Promise.resolve();
    return Q.api(`/api/rooms/${Q.session.code}/action`, { token, type, payload, aid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }).catch((e) => Q.toast(e.message));
  }

  let bar = null;
  const sheets = {};
  let lastNoTvPhase = null;

  /** Abre (ou fecha) uma folha com outra página da sala: o ecrã principal ou o comando do anfitrião. */
  function toggleSheet(name, open) {
    const want = open == null ? !(sheets[name] && !sheets[name].hidden) : open;
    for (const [k, s] of Object.entries(sheets)) if (k !== name && want) s.hidden = true;
    if (!sheets[name]) {
      if (!want) return;
      const src = name === 'ecra' ? `/tv/${Q.session.code}?ver=1` : `/comando/${Q.session.code}`;
      const title = name === 'ecra' ? '📺 Ecrã principal' : '👑 Comando do anfitrião';
      sheets[name] = h(
        'div.sheet',
        h('div.sheet-head', h('b', title), h('button.btn.small.gold', { onclick: () => toggleSheet(name, false) }, '✕ Voltar ao jogo')),
        h('iframe.sheet-frame', { src, title })
      );
      document.body.append(sheets[name]);
    } else sheets[name].hidden = !want;
    if (bar) bar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', !!sheets[b.dataset.sheet] && !sheets[b.dataset.sheet].hidden));
  }

  function renderNoTv(v) {
    document.body.classList.toggle('no-tv', !!v.noTv);
    if (!v.noTv) {
      if (bar) bar.remove();
      bar = null;
      for (const s of Object.values(sheets)) s.hidden = true;
      return;
    }
    if (!bar) {
      bar = h(
        'nav.ntv-bar',
        h('button.ntv-btn', { 'data-sheet': 'ecra', onclick: () => toggleSheet('ecra') }, h('span', '📺'), 'Ecrã'),
        hostToken() ? h('button.ntv-btn.host', { 'data-sheet': 'comando', onclick: () => toggleSheet('comando') }, h('span', '👑'), 'Comando') : null
      );
      document.body.append(bar);
    }
    // a classificação e os resultados finais veem-se melhor no ecrã principal
    if (lastNoTvPhase && lastNoTvPhase !== v.phase) {
      if (v.phase === 'standings' || v.phase === 'final') toggleSheet('ecra', true);
      // quando um jogo começa, mostrar o jogo deste telemóvel (também ao anfitrião, que pode estar no Comando)
      else if (v.phase === 'game') for (const name of Object.keys(sheets)) toggleSheet(name, false);
    }
    lastNoTvPhase = v.phase;
  }

  /** Convite na sala de espera: código e QR Code para as outras equipas entrarem. */
  function inviteCard(code) {
    const url = location.origin + '/j/' + code;
    return h(
      'div.card.invite.stack',
      h('b', 'Convidem as outras equipas'),
      h('img.qr.invite-qr', { src: '/api/qr?d=' + encodeURIComponent(url), alt: 'QR Code para entrar na sala' }),
      h('p.muted', 'Leiam o QR Code ou abram ', h('b', url.replace(/^https?:\/\//, '')), ' e usem o código ', h('b.display', code), '.')
    );
  }

  let pauseEl = null;
  function pausedOverlay(on) {
    if (on && !pauseEl) {
      const isHost = !!hostToken();
      pauseEl = h(
        'div.overlay',
        h(
          'div',
          h('div.display.pause-title', 'Pausa'),
          h('p.muted', isHost ? 'És o anfitrião: o jogo continua quando carregares em Retomar.' : 'Esperem pelo anfitrião.'),
          isHost ? h('button.btn.gold.big', { onclick: () => hostAct('resume') }, '▶ Retomar') : null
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
