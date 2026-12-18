/* Nostalgia: roleta + genérico (YouTube) + escrever a frase seguinte; decidem as outras equipas */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const COLORS = ['#e94560', '#f5a623', '#2ecc71', '#3498db', '#9b59b6'];
  const viewer = () => document.body.classList.contains('viewer');

  /** O telemóvel do anfitrião (modo sem TV) é o que toca a música. */
  function isHostPhone() {
    try {
      const s = JSON.parse(localStorage.getItem('q-host') || 'null');
      return !!(s && Q.session && s.code === Q.session.code);
    } catch (_) {
      return false;
    }
  }

  function videoSrc(c, autoplay) {
    const p = new URLSearchParams({ start: c.start, end: c.end, autoplay: autoplay ? 1 : 0, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, enablejsapi: 1 });
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.video)}?${p}`;
  }

  function videoFrame(c, autoplay) {
    return h('iframe.nos-video', { src: videoSrc(c, autoplay), allow: 'autoplay; encrypted-media', title: 'Genérico', referrerpolicy: 'strict-origin-when-cross-origin' });
  }

  /** A pausa do jogo também pára o vídeo. Devolve uma função a chamar em cada atualização do ecrã. */
  function followPause(root) {
    let was = Q.paused;
    return () => {
      if (Q.paused === was) return;
      was = Q.paused;
      const msg = JSON.stringify({ event: 'command', func: was ? 'pauseVideo' : 'playVideo', args: [] });
      root.querySelectorAll('iframe.nos-video').forEach((f) => f.contentWindow && f.contentWindow.postMessage(msg, 'https://www.youtube-nocookie.com'));
    };
  }

  /** Vídeo que só começa com um toque (os telemóveis não deixam tocar som sozinhos). */
  function tapToPlay(c, label) {
    const box = h('div.nos-player');
    box.append(h('button.btn.gold.big.block', { onclick: () => box.replaceChildren(videoFrame(c, true)) }, label));
    return box;
  }

  function wheel(v) {
    const n = v.wheel.length;
    const step = 360 / n;
    const stops = v.wheel.map((_, i) => `${COLORS[i % COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`).join(', ');
    const disc = h(
      'div.nos-disc',
      { style: { background: `conic-gradient(${stops})` } },
      v.wheel.map((name, i) => h('div.nos-label', { style: { transform: `rotate(${i * step + step / 2}deg)` } }, h('span', name)))
    );
    const target = 360 * 5 + (360 - (v.target * step + step / 2));
    const left = Math.max(0, (v.deadline - Q.now()) / 1000 - 0.6);
    if (left > 0.3) {
      disc.style.transform = 'rotate(0deg)';
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          disc.style.transition = `transform ${left}s cubic-bezier(.15,.85,.25,1)`;
          disc.style.transform = `rotate(${target}deg)`;
        })
      );
    } else disc.style.transform = `rotate(${target}deg)`;
    return h('div.nos-wheel', h('div.nos-pointer', '▼'), disc);
  }

  function head(v, timer) {
    return h('div.q-head', h('div.q-meta', h('span.chip', '📼 Nostalgia'), h('span.muted', `Música ${v.i + 1} de ${v.n}`)), timer);
  }

  /** Respostas escritas pelas equipas, com os votos e, no fim, a decisão. */
  function answersList(v, ctx) {
    const final = v.stage === 'verdict';
    return h(
      'div.q-results',
      v.results.map((r) => {
        const t = ctx.team(r.teamId);
        return h(
          'div.q-res',
          { class: final ? (r.ok ? 'ok' : 'no') : '', style: { '--team': t.color } },
          h('span.dot'),
          h('div.grow', h('div.q-res-name', t.name), h('div.q-res-ans', r.text || 'sem resposta')),
          h('b', final ? (r.ok ? '✓ +' + r.pts : '✗') : !r.text ? '—' : v.auto ? '…' : `👍 ${r.yes} 👎 ${r.no}`)
        );
      })
    );
  }

  Q.register('nostalgia', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6rem', ticks: v.stage === 'answer' });
      const box = h('div');
      let body;
      if (v.stage === 'spin') {
        Q.sfx('start');
        body = h('div.stack.center', h('h1.q-text', 'Qual vai ser?'), wheel(v));
      } else if (v.stage === 'listen') {
        body = h(
          'div.stack.center',
          h('h1.display.nos-name.pop', v.name),
          viewer() ? tapToPlay(v.clip, '▶️ Tocar a música') : videoFrame(v.clip, true),
          h('p.muted', '🎶 Ouçam com atenção: quando a música parar, qual é a frase seguinte?')
        );
      } else if (v.stage === 'answer') {
        body = h('div.stack.center', h('h1.display.nos-name', v.name), h('h1.q-text', '✍️ Escrevam no telemóvel a frase que vem a seguir!'), box);
      } else if (v.stage === 'verdict') {
        Q.sfx(v.results.some((r) => r.ok) ? 'correct' : 'wrong');
        body = h('div.stack', h('h1.q-text', v.results.some((r) => r.ok) ? 'Acertaram!' : 'Ninguém acertou desta vez!'), box);
      } else {
        Q.sfx('reveal');
        body = h(
          'div.stack',
          h('h1.q-text', v.name + ': a música continua…'),
          viewer() ? tapToPlay(v.clip, '▶️ Ouvir a resposta') : videoFrame(v.clip, true),
          v.auto ? null : h('p.muted.center', 'Ouçam a resposta e digam no telemóvel se as outras equipas acertaram.'),
          box
        );
      }
      const el = h('div.quiz.nostalgia', head(v, timer), body);
      const syncPause = followPause(el);
      const update = (nv) => {
        syncPause();
        timer._timer.set(nv.deadline);
        if (nv.stage === 'answer') box.replaceChildren(h('div.answered', ctx.teams.map((t) => h('span.chip.ans-chip', { class: nv.answered.includes(t.id) ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, nv.answered.includes(t.id) ? ' ✓' : ''))));
        if (nv.stage === 'reveal' || nv.stage === 'verdict') box.replaceChildren(answersList(nv, ctx));
      };
      update(v);
      return { el, update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Música ${v.i + 1} de ${v.n}`), h('span.chip', '📼 Nostalgia'));
      const player = Q.noTv && isHostPhone();
      if (v.stage === 'spin') {
        return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '🎡'), h('h2.display', 'A roleta está a girar…'), h('p.muted', Q.tvText('Olhem para a TV!', 'Vejam no 📺 Ecrã!')))) };
      }
      if (v.stage === 'listen') {
        const el = h(
            'div.stack',
            top,
            t,
            h('div.ph-center', h('div.big-ico', '🎶'), h('h2.display', v.name), h('p', 'Ouçam com atenção! Quando a música parar, escrevam a frase seguinte.')),
            player ? tapToPlay(v.clip, '▶️ Tocar a música (para todos ouvirem)') : Q.noTv ? h('p.muted.center', 'A música toca no telemóvel do anfitrião.') : null
          );
        const syncPause = followPause(el);
        return { el, update: (nv) => { syncPause(); t._timer.set(nv.deadline); } };
      }
      if (v.stage === 'answer') {
        if (v.mine != null) {
          return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '🔒'), h('h2.display', 'Resposta enviada'), h('p.ph-chosen', v.mine), h('p.muted', 'A seguir, a música continua e ouvem a resposta.'))) };
        }
        const inp = h('textarea.input.nos-input', { maxlength: 80, rows: 2, placeholder: 'A frase que vem a seguir…', autocomplete: 'off', enterkeyhint: 'send' });
        setTimeout(() => inp.focus(), 50);
        const send = (e) => {
          e.preventDefault();
          if (!inp.value.trim()) return;
          e.target.closest('form').querySelector('button').disabled = true;
          ctx.act('answer', { i: v.i, text: inp.value }).then(() => Q.buzz(30));
        };
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(e); });
        return {
          el: h('div.stack', top, t, h('h2.ph-q-text', `${v.name}: qual é a frase seguinte?`), h('form.stack', { onsubmit: send }, inp, h('button.btn.primary.big.block', 'Enviar'))),
        };
      }
      if (v.stage === 'verdict') {
        Q.sfx(v.ok ? 'correct' : 'wrong');
        if (v.ok) Q.buzz([50, 50, 50]);
        return {
          el: h(
            'div.stack.rise',
            top,
            h(
              'div.ph-center',
              h('div.big-ico', v.ok ? '🎤' : v.mine != null ? '🙈' : '⌛'),
              h('h1.display', v.ok ? 'Certo!' : v.mine != null ? 'Não contou' : 'Sem resposta'),
              v.ok ? h('div.display.big-num.ok-txt', '+' + v.pts) : null,
              v.mine != null ? h('p.muted', 'Vocês escreveram: ', h('b', v.mine)) : null
            )
          ),
        };
      }
      const box = h('div.stack');
      const el = h('div.stack.rise', top, t, player ? tapToPlay(v.clip, '▶️ Ouvir a resposta') : null, box);
      const syncPause = followPause(el);
      const update = (nv) => {
        syncPause();
        t._timer.set(nv.deadline, nv.total);
        box.replaceChildren(
          nv.jury.length ? h('h2.ph-q-text', 'As outras equipas acertaram?') : h('h2.ph-q-text', 'Ouçam a resposta…'),
          nv.jury.length ? Q.juryList(nv.jury, (key, yes) => ctx.act('judge', { i: nv.i, key, yes })) : null,
          nv.mine != null ? h('p.muted.center', 'Vocês escreveram: ', h('b', nv.mine)) : null
        );
      };
      update(v);
      return { el, update };
    },
  });
})();
