/* 100% de Química — núcleo partilhado entre TV e telemóvel. */
(function () {
  'use strict';
  const Q = (window.Q = window.Q || {});
  Q.games = {};
  Q.register = (id, r) => (Q.games[id] = r);
  Q.offset = 0;
  Q.paused = false;
  Q.pausedRemaining = 0;
  Q.session = { code: null, token: null };

  // ---------- DOM ----------
  Q.h = function h(tag, attrs, ...kids) {
    if (attrs == null || typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs)) {
      kids.unshift(attrs);
      attrs = null;
    }
    const [t, ...cls] = tag.split('.');
    const el = document.createElement(t || 'div');
    if (cls.length) el.className = cls.join(' ');
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'style' && typeof v === 'object') {
          for (const [sk, sv] of Object.entries(v)) {
            if (sk.startsWith('--')) el.style.setProperty(sk, sv);
            else el.style[sk] = sv;
          }
        } else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'text') el.textContent = v;
        else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
        else if (k in el && typeof v !== 'string') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  const h = Q.h;

  // replaceChildren/append ignoram valores vazios (null, false), como o h()
  for (const name of ['replaceChildren', 'append']) {
    const orig = Element.prototype[name];
    Element.prototype[name] = function (...kids) {
      return orig.apply(this, kids.flat(Infinity).filter((k) => k != null && k !== false));
    };
  }

  Q.$ = (sel, root) => (root || document).querySelector(sel);

  Q.toast = function (text, ms = 2600) {
    const el = h('div.toast', { role: 'status' }, text);
    document.body.append(el);
    setTimeout(() => el.remove(), ms);
  };

  /** Texto para quando há TV ou, no modo só com telemóveis, para quando se usa o botão 📺 Ecrã. */
  Q.noTv = false;
  Q.tvText = (withTv, withoutTv) => (Q.noTv ? withoutTv : withTv);

  /** Foto da equipa em círculo, ou null se a equipa não tiver foto. */
  Q.face = (t) => (t && t.photo ? h('img.face', { src: t.photo, alt: '', style: { '--team': t.color } }) : null);

  /** Respostas das outras equipas para este telemóvel votar: contam ou não? */
  Q.juryList = (items, onVote) =>
    h(
      'div.jury',
      items.map((it) =>
        h(
          'div.jury-row',
          h('div.grow', h('small.muted', it.label), h('b.jury-text', it.text)),
          [[true, '👍', 'Conta'], [false, '👎', 'Não conta']].map(([yes, icon, label]) =>
            h('button.jury-btn', { class: it.vote === yes ? 'on' : '', 'aria-label': label + ': ' + it.text, 'aria-pressed': String(it.vote === yes), onclick: () => { Q.buzz && Q.buzz(20); onVote(it.key, yes); } }, icon)
          )
        )
      )
    );

  /** Perguntas que já saíram a este anfitrião: guardadas no browser para não se repetirem noutra noite. */
  Q.loadSeen = () => {
    try {
      return JSON.parse(localStorage.getItem('q-seen') || 'null') || undefined;
    } catch (_) {
      return undefined;
    }
  };
  Q.saveSeen = (seen) => {
    try {
      localStorage.setItem('q-seen', JSON.stringify(seen));
    } catch (_) {}
  };

  Q.chemistryText = (pct) =>
    pct >= 90 ? 'Leem os pensamentos um do outro!' : pct >= 75 ? 'Uma dupla explosiva!' : pct >= 55 ? 'Há aqui muita química!' : pct >= 35 ? 'A reação está a começar…' : pct >= 15 ? 'Ainda a aquecer o tubo de ensaio.' : 'Os opostos também se atraem!';

  Q.ordinal = (n) => n + '.º';
  Q.plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // ---------- Tempo sincronizado ----------
  Q.now = () => Date.now() + Q.offset;

  const timers = new Set();
  /** Temporizador em anel (TV) ou barra (telemóvel). Atualiza-se sozinho. */
  Q.timer = function (deadline, total, opts = {}) {
    const kind = opts.kind || 'ring';
    let el;
    let numEl;
    let barEl;
    const C = 2 * Math.PI * 44;
    if (kind === 'ring') {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      const track = document.createElementNS(ns, 'circle');
      const bar = document.createElementNS(ns, 'circle');
      for (const c of [track, bar]) {
        c.setAttribute('cx', 50);
        c.setAttribute('cy', 50);
        c.setAttribute('r', 44);
      }
      track.setAttribute('class', 'track');
      bar.setAttribute('class', 'bar');
      bar.setAttribute('stroke-dasharray', C);
      svg.append(track, bar);
      numEl = h('div.num');
      el = h('div.ring', { style: opts.size ? { '--size': opts.size } : null, role: 'timer' }, svg, numEl);
      barEl = bar;
    } else {
      barEl = h('i');
      numEl = opts.label ? h('span.tnum') : null;
      el = h('div.tbar', { role: 'timer' }, barEl);
    }
    const t = { el, deadline, total: total || 1, last: null, ticks: !!opts.ticks };
    t.update = function () {
      if (el.isConnected) t.seen = true;
      else if (t.seen) return timers.delete(t);
      let ms;
      if (Q.paused) ms = Q.pausedRemaining;
      else ms = t.deadline ? Math.max(0, t.deadline - Q.now()) : 0;
      const secs = Math.ceil(ms / 1000);
      const frac = Math.max(0, Math.min(1, ms / (t.total * 1000)));
      if (kind === 'ring') {
        barEl.setAttribute('stroke-dashoffset', C * (1 - frac));
        numEl.textContent = secs;
      } else barEl.style.transform = `scaleX(${frac})`;
      el.classList.toggle('low', secs <= 5 && secs > 0);
      if (t.ticks && secs !== t.last && secs <= 5 && secs > 0 && !Q.paused) Q.sfx && Q.sfx(secs === 1 ? 'tock' : 'tick');
      t.last = secs;
    };
    t.set = (d, tot) => {
      t.deadline = d;
      if (tot) t.total = tot;
      t.update();
    };
    timers.add(t);
    t.update();
    el._timer = t;
    return el;
  };
  setInterval(() => timers.forEach((t) => t.update()), 200);

  // ---------- Montagem com chave ----------
  /**
   * Recria o conteúdo só quando a chave muda; caso contrário chama update().
   * Nos ecrãs sem update(), uma mudança só no tempo (por exemplo, a pausa) acerta os relógios
   * sem recriar nada, para não se perder o que estava a ser escrito.
   */
  Q.Slot = class {
    constructor(el) {
      this.el = el;
      this.key = null;
      this.inst = null;
      this.json = null;
      this.body = null;
    }
    render(key, create, view) {
      const json = JSON.stringify(view);
      const body = JSON.stringify(view, (k, x) => (k === 'deadline' ? undefined : x));
      if (key !== this.key || (!this.inst.update && body !== this.body)) {
        this.key = key;
        this.body = body;
        this.json = json;
        this.el.replaceChildren();
        try {
          this.inst = create(view) || {};
        } catch (e) {
          console.error(e);
          this.inst = { el: h('div.card', 'Ocorreu um erro a mostrar este ecrã.') };
        }
        if (this.inst.el) this.el.append(this.inst.el);
      } else if (json !== this.json) {
        this.json = json;
        if (this.inst.update) this.inst.update(view);
        else this.el.querySelectorAll('.ring, .tbar').forEach((el) => el._timer && el._timer.set(view.deadline));
      }
    }
    clear() {
      this.key = null;
      this.el.replaceChildren();
    }
  };

  /** Botões novos no mesmo sítio dos anteriores: só aceitam toques passado um instante (evita toques duplos). */
  Q.armLater = (el, ms = 600) => {
    const btns = [...el.querySelectorAll('button')].filter((b) => !b.disabled);
    btns.forEach((b) => (b.disabled = true));
    setTimeout(() => btns.forEach((b) => (b.disabled = false)), ms);
    return el;
  };

  // ---------- Ecrã sempre ligado ----------
  // Durante o jogo o telemóvel não deve adormecer. Os browsers só o permitem em HTTPS.
  let wakeLock = null;
  let wakePending = false;
  async function keepAwake() {
    if (!navigator.wakeLock || wakeLock || wakePending || !Q.session.code || document.visibilityState !== 'visible') return;
    wakePending = true;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    } catch (_) {}
    wakePending = false;
  }
  document.addEventListener('visibilitychange', keepAwake);
  document.addEventListener('pointerdown', keepAwake);

  // ---------- Rede ----------
  Q.api = async function (path, body, method) {
    const res = await fetch(path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try {
      data = await res.json();
    } catch (_) {}
    if (!res.ok) throw new Error((data && data.error) || 'Não foi possível ligar ao jogo.');
    return data;
  };

  let aidN = 0;
  Q.action = async function (type, payload) {
    const aid = Date.now().toString(36) + '-' + ++aidN;
    const body = { token: Q.session.token, type, payload, aid };
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await Q.api(`/api/rooms/${Q.session.code}/action`, body);
      } catch (e) {
        if (attempt === 2) {
          Q.toast('Sem ligação. Tenta outra vez.');
          throw e;
        }
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  };
  Q.host = (type, payload) => Q.action(type, payload);

  /** Ligação em tempo real (Server-Sent Events) com reconexão automática. */
  Q.connect = function (handlers) {
    let es = null;
    let lastMsg = Date.now();
    let closed = false;
    let banner = null;
    const showBanner = (on) => {
      if (on && !banner) {
        banner = h('div.conn', { role: 'status' }, 'A ligar ao jogo…');
        document.body.append(banner);
      } else if (!on && banner) {
        banner.remove();
        banner = null;
      }
    };
    function open() {
      if (closed) return;
      if (es) es.close();
      const url = `/api/rooms/${Q.session.code}/stream?token=${encodeURIComponent(Q.session.token || '')}`;
      es = new EventSource(url);
      es.addEventListener('state', (e) => {
        lastMsg = Date.now();
        showBanner(false);
        const d = JSON.parse(e.data);
        Q.offset = d.now - Date.now();
        Q.noTv = !!d.view.noTv;
        Q.paused = !!d.view.paused;
        Q.pausedRemaining = d.view.pausedRemaining || 0;
        handlers.state(d.view, d.role);
      });
      es.addEventListener('draw', (e) => {
        lastMsg = Date.now();
        Q.DrawStore && Q.DrawStore.event(JSON.parse(e.data));
      });
      es.addEventListener('kicked', () => {
        closed = true;
        es.close();
        handlers.kicked && handlers.kicked();
      });
      es.addEventListener('invalid', () => {
        closed = true;
        es.close();
        handlers.invalid && handlers.invalid();
      });
      es.onopen = () => (lastMsg = Date.now());
      es.onerror = () => {
        showBanner(true);
        // o servidor pode ter reiniciado e perdido a sala
        Q.api(`/api/rooms/${Q.session.code}`).catch((err) => {
          if (/não encontrada/i.test(err.message)) {
            closed = true;
            es.close();
            showBanner(false);
            handlers.gone && handlers.gone();
          }
        });
      };
      es.onmessage = () => (lastMsg = Date.now());
    }
    // cão de guarda: telemóveis que adormecem perdem a ligação sem aviso
    setInterval(() => {
      if (closed) return;
      if (Date.now() - lastMsg > 40000 || (es && es.readyState === 2)) open();
    }, 5000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !closed && (!es || es.readyState !== 1 || Date.now() - lastMsg > 20000)) open();
    });
    window.addEventListener('online', () => !closed && open());
    open();
    keepAwake();
    return { close: () => ((closed = true), es && es.close()), reopen: open };
  };

  // ---------- Tema ----------
  Q.themes = {};
  Q.registerTheme = (id, t) => (Q.themes[id] = t);
  let currentTheme = null;
  Q.setTheme = function (id) {
    id = id || 'natal';
    if (id === currentTheme) return;
    currentTheme = id;
    let link = document.getElementById('theme-css');
    if (!link) {
      link = h('link', { id: 'theme-css', rel: 'stylesheet' });
      document.head.append(link);
    }
    link.href = `/themes/${id}/theme.css`;
    document.documentElement.dataset.theme = id;
    const apply = () => {
      document.querySelectorAll('[data-deco]').forEach((n) => n.remove());
      const t = Q.themes[id];
      if (t && t.decorate) t.decorate(document.body);
      const meta = document.querySelector('meta[name=theme-color]');
      if (meta && t && t.color) meta.content = t.color;
    };
    if (Q.themes[id]) return apply();
    const s = h('script', { src: `/themes/${id}/theme.js` });
    s.onload = apply;
    document.head.append(s);
  };
  Q.theme = () => Q.themes[currentTheme] || {};

  // ---------- Confettis ----------
  Q.confetti = function (ms = 4000) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = h('canvas.confetti');
    document.body.append(c);
    const ctx = c.getContext('2d');
    const W = (c.width = innerWidth * devicePixelRatio);
    const H = (c.height = innerHeight * devicePixelRatio);
    const colors = (Q.theme().confetti || ['#d7263d', '#f4c047', '#ffffff', '#2bd47d']).slice();
    const parts = Array.from({ length: 160 }, () => ({
      x: Math.random() * W,
      y: -Math.random() * H * 0.5,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      s: (6 + Math.random() * 8) * devicePixelRatio,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    const end = Date.now() + ms;
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (Date.now() < end) requestAnimationFrame(frame);
      else c.remove();
    })();
  };

  // ---------- Instalação (PWA) ----------
  Q.installPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    Q.installPrompt = e;
    document.dispatchEvent(new Event('q-installable'));
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  Q.isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  Q.isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
})();
