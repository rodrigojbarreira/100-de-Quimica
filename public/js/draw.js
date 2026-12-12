/* 100% de Química — desenho tátil e desenhos em direto na TV. */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  const COLORS = ['#1d1d1d', '#d7263d', '#1f8a4c', '#1e6fd9', '#f2a81d', '#8b4bd8', '#8a5a3b', '#ffffff'];
  const SIZES = [0.008, 0.018, 0.04];

  function paintStroke(ctx, s, W, H, from = 0) {
    const p = s.pts;
    if (p.length < 2) return;
    ctx.strokeStyle = s.c;
    ctx.fillStyle = s.c;
    ctx.lineWidth = Math.max(1, s.w * W);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const start = Math.max(0, from - 2);
    if (p.length === 2 || (start === 0 && p.length === 2)) {
      ctx.beginPath();
      ctx.arc(p[0] * W, p[1] * H, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(p[start] * W, p[start + 1] * H);
    for (let i = start + 2; i + 1 < p.length; i += 2) ctx.lineTo(p[i] * W, p[i + 1] * H);
    ctx.stroke();
  }

  function fitCanvas(canvas) {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(1, Math.round(r.width * dpr));
    const H = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
      return true;
    }
    return false;
  }

  // ---------- Armazém de desenhos (recebe eventos em direto) ----------
  const store = new Map();
  Q.DrawStore = {
    entry(did) {
      let e = store.get(did);
      if (!e) {
        e = { did, strokes: [], seq: 0, loaded: false, loading: false, buffer: [], listeners: new Set() };
        store.set(did, e);
      }
      return e;
    },
    load(did, force) {
      const e = this.entry(did);
      if ((e.loaded && !force) || e.loading) return e;
      e.loading = true;
      Q.api(`/api/rooms/${Q.session.code}/drawing/${encodeURIComponent(did)}`)
        .then((d) => {
          e.strokes = d.strokes.map((s) => ({ ...s, pts: s.pts.slice() }));
          e.seq = d.seq;
          e.loaded = true;
          e.loading = false;
          const buf = e.buffer.filter((ev) => ev.seq > e.seq).sort((a, b) => a.seq - b.seq);
          e.buffer = [];
          for (const ev of buf) this.apply(e, ev, true);
          e.listeners.forEach((fn) => fn({ op: 'reset' }));
        })
        .catch(() => {
          e.loading = false;
          setTimeout(() => this.load(did), 1500);
        });
      return e;
    },
    event(ev) {
      const e = this.entry(ev.did);
      if (!e.loaded) {
        e.buffer.push(ev);
        return;
      }
      if (ev.seq <= e.seq) return;
      if (ev.seq > e.seq + 1) {
        // perdemos algum evento: recarregar tudo
        e.buffer.push(ev);
        this.load(ev.did, true);
        return;
      }
      this.apply(e, ev);
    },
    apply(e, ev, silent) {
      e.seq = ev.seq;
      if (ev.op === 'seg') {
        let s = e.strokes.find((x) => x.sid === ev.sid);
        let from = 0;
        if (!s) {
          s = { sid: ev.sid, c: ev.c, w: ev.w, pts: [] };
          e.strokes.push(s);
        } else from = s.pts.length;
        s.pts.push(...ev.pts);
        if (!silent) e.listeners.forEach((fn) => fn({ op: 'seg', stroke: s, from }));
      } else {
        if (ev.op === 'clear') e.strokes = [];
        if (ev.op === 'undo') e.strokes.pop();
        if (!silent) e.listeners.forEach((fn) => fn({ op: 'reset' }));
      }
    },
  };

  /** Mostra um desenho (em direto ou terminado). */
  Q.drawView = function (did, opts = {}) {
    const canvas = h('canvas');
    const box = h('div.canvas-box', { class: opts.class || '' }, canvas);
    const e = Q.DrawStore.load(did);
    const ctx = canvas.getContext('2d');
    const redraw = () => {
      fitCanvas(canvas);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of e.strokes) paintStroke(ctx, s, canvas.width, canvas.height);
    };
    const listener = (msg) => {
      if (!box.isConnected) return e.listeners.delete(listener);
      if (msg.op === 'seg' && !fitCanvas(canvas)) paintStroke(ctx, msg.stroke, canvas.width, canvas.height, msg.from);
      else redraw();
    };
    e.listeners.add(listener);
    const ro = new ResizeObserver(() => box.isConnected && redraw());
    ro.observe(box);
    requestAnimationFrame(redraw);
    return box;
  };

  /** Mostra uma figura fixa, já com os traços (por exemplo a figura do Mestre e construtor). */
  Q.figureView = function (strokes, opts = {}) {
    const canvas = h('canvas');
    const box = h('div.canvas-box', { class: opts.class || '' }, canvas);
    const ctx = canvas.getContext('2d');
    const redraw = () => {
      fitCanvas(canvas);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of strokes || []) paintStroke(ctx, s, canvas.width, canvas.height);
    };
    new ResizeObserver(() => box.isConnected && redraw()).observe(box);
    requestAnimationFrame(redraw);
    return box;
  };

  /** Quadro de desenho do telemóvel. Envia os traços para o servidor em tempo real. */
  Q.drawPad = function (did, opts = {}) {
    const canvas = h('canvas', { 'aria-label': 'Área de desenho' });
    // às cegas: o desenho é enviado normalmente, mas não aparece no telemóvel
    const box = h('div.canvas-box.pad', { class: opts.blind ? 'blind' : '' }, canvas, opts.blind ? h('div.blind-cover', { 'aria-hidden': 'true' }, h('span', '🙈'), h('b', 'Desenho às cegas'), h('small', 'O desenho só aparece na TV')) : null);
    const ctx = canvas.getContext('2d');
    let strokes = [];
    let color = COLORS[0];
    let size = SIZES[1];
    let cur = null;
    let locked = !!opts.locked;
    let sid = 0;
    const prefix = Math.random().toString(36).slice(2, 6);

    // fila de envio: um pedido de cada vez para manter a ordem dos traços
    const queue = [];
    let sending = false;
    async function pump() {
      if (sending) return;
      sending = true;
      while (queue.length) {
        let op = queue.shift();
        while (op.op === 'seg' && queue.length && queue[0].op === 'seg' && queue[0].sid === op.sid) {
          op = { ...op, pts: op.pts.concat(queue.shift().pts) };
        }
        try {
          await Q.action('draw', { did, ...op });
        } catch (_) {}
      }
      sending = false;
    }
    const send = (op) => {
      queue.push(op);
      pump();
    };

    const redraw = () => {
      fitCanvas(canvas);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of strokes) paintStroke(ctx, s, canvas.width, canvas.height);
    };

    // recuperar o que já estava desenhado (por exemplo depois de recarregar a página)
    Q.api(`/api/rooms/${Q.session.code}/drawing/${encodeURIComponent(did)}`)
      .then((d) => {
        if (!strokes.length && d.strokes.length) {
          strokes = d.strokes.map((s) => ({ ...s, pts: s.pts.slice() }));
          redraw();
        }
      })
      .catch(() => {});

    let pending = [];
    let flushTimer = null;
    const flush = () => {
      clearTimeout(flushTimer);
      flushTimer = null;
      if (!cur || !pending.length) return;
      send({ op: 'seg', sid: cur.sid, c: cur.c, w: cur.w, pts: pending });
      pending = [];
    };

    const pos = (ev) => {
      const r = canvas.getBoundingClientRect();
      return [Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))];
    };

    canvas.addEventListener('pointerdown', (ev) => {
      if (locked) return;
      ev.preventDefault();
      canvas.setPointerCapture(ev.pointerId);
      fitCanvas(canvas);
      const [x, y] = pos(ev);
      cur = { sid: prefix + ++sid, c: color, w: size, pts: [x, y] };
      strokes.push(cur);
      pending = [x, y];
      paintStroke(ctx, cur, canvas.width, canvas.height);
      flushTimer = setTimeout(flush, 80);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!cur || locked) return;
      ev.preventDefault();
      const events = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      const from = cur.pts.length;
      for (const e2 of events) {
        const [x, y] = pos(e2);
        const lx = cur.pts[cur.pts.length - 2];
        const ly = cur.pts[cur.pts.length - 1];
        if (Math.abs(x - lx) + Math.abs(y - ly) < 0.003) continue;
        cur.pts.push(x, y);
        pending.push(x, y);
      }
      paintStroke(ctx, cur, canvas.width, canvas.height, from);
      if (!flushTimer) flushTimer = setTimeout(flush, 80);
    });
    const end = () => {
      if (!cur) return;
      flush();
      cur = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', end);

    const ro = new ResizeObserver(() => box.isConnected && redraw());
    ro.observe(box);

    // ferramentas
    const swatches = COLORS.map((c) =>
      h('button.swatch', {
        style: { background: c },
        'aria-label': 'Cor ' + c,
        onclick: (e) => {
          color = c;
          tools.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
        },
      })
    );
    swatches[0].classList.add('on');
    const sizeBtns = SIZES.map((s, i) =>
      h(
        'button.size',
        {
          'aria-label': ['Traço fino', 'Traço médio', 'Traço grosso'][i],
          onclick: (e) => {
            size = s;
            tools.querySelectorAll('.size').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
          },
        },
        h('i', { style: { width: 6 + i * 7 + 'px', height: 6 + i * 7 + 'px' } })
      )
    );
    sizeBtns[1].classList.add('on');
    const tools = h(
      'div.tools',
      h('div.swatches', swatches),
      h(
        'div.row.tool-actions',
        sizeBtns,
        h('span.grow'),
        h('button.btn.small.ghost', {
          onclick: () => {
            if (locked || !strokes.length) return;
            strokes.pop();
            redraw();
            send({ op: 'undo' });
          },
        }, '↶ Desfazer'),
        h('button.btn.small.ghost', {
          onclick: () => {
            if (locked || !strokes.length) return;
            strokes = [];
            redraw();
            send({ op: 'clear' });
          },
        }, 'Apagar tudo')
      )
    );

    requestAnimationFrame(redraw);
    const el = h('div.drawpad', box, opts.noTools ? null : tools);
    return {
      el,
      lock() {
        locked = true;
        flush();
        cur = null;
        box.classList.add('locked');
        tools.classList.add('disabled');
      },
      reveal() {
        box.classList.remove('blind');
        redraw();
      },
      get count() {
        return strokes.length;
      },
      flushed: () => new Promise((r) => {
        flush();
        const check = () => (!queue.length && !sending ? r() : setTimeout(check, 50));
        check();
      }),
    };
  };
})();
