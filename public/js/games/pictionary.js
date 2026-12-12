/* Desenha e adivinha (Pictionary) */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const gridVars = (n) => {
    const cols = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(n * 1.7))));
    return { '--cols': cols, '--rows': Math.ceil(n / cols) };
  };

  const game = {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'draw' });
      const head = h('div.q-head', h('div.q-meta', h('span.chip', v.blind ? '🙈 Desenho às cegas' : '🎨 Desenha e adivinha'), h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`)), timer);
      if (v.stage === 'ready') {
        Q.sfx('start');
        return {
          el: h(
            'div.quiz',
            head,
            h('h1.q-text', v.blind ? 'Quem desenha não vai ver o desenho. O colega adivinha a olhar para a TV!' : 'Quem desenha fica com o telemóvel. O colega só olha para o desenho!'),
            h(
              'div.pair-grid',
              v.teams.map((tm) => {
                const t = ctx.team(tm.teamId);
                return h('div.pair-card', { style: { '--team': t.color } }, h('div.pair-team', h('span.dot'), t.name), h('div.pair-line', h('span.muted', 'Desenha'), h('b', tm.drawer)), h('div.pair-line', h('span.muted', 'Adivinha'), h('b', tm.guesser)));
              })
            )
          ),
          update: (nv) => timer._timer.set(nv.deadline),
        };
      }
      if (v.stage === 'results') Q.sfx('reveal');
      const tiles = {};
      const grid = h(
        'div.draw-grid',
        { style: gridVars(v.teams.length) },
        v.teams.map((tm) => {
          const t = ctx.team(tm.teamId);
          const status = h('div.tile-status');
          tiles[tm.teamId] = status;
          return h('figure.draw-tile', { style: { '--team': t.color } }, Q.drawView(tm.did), h('figcaption', h('div.pair-team', h('span.dot'), t.name), status));
        })
      );
      const solvedBefore = new Set();
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        for (const tm of nv.teams) {
          const st = tiles[tm.teamId];
          if (!st) continue;
          if (tm.solved && !solvedBefore.has(tm.teamId)) {
            solvedBefore.add(tm.teamId);
            if (nv.stage === 'draw') Q.sfx('correct');
            st.parentNode.parentNode.classList.add('solved');
          }
          st.replaceChildren(
            nv.stage === 'results' ? h('b.tile-word', tm.word) : null,
            tm.solved ? h('span.ok-txt', `✓ ${tm.time}s +${tm.pts}`) : nv.stage === 'results' ? h('span.bad-txt', '✗ não adivinharam') : h('span.muted', `${tm.drawer} a desenhar` + (tm.tries ? `, ${Q.plural(tm.tries, 'tentativa', 'tentativas')}` : ''))
          );
        }
      };
      update(v);
      return { el: h('div.quiz.pic', head, grid), update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      if (v.stage === 'ready') {
        Q.buzz([60, 40, 60]);
        if (v.blind) return { el: h('div.stack', t, h('div.ph-center', h('div.big-ico', '🙈'), h('h1.display', `${v.drawer} desenha às cegas`), h('p', `${v.guesser} olha para a TV e escreve aqui as tentativas.`), h('p.muted', `${v.guesser}: não espreites a palavra no telemóvel!`))) };
        return { el: h('div.stack', t, h('div.ph-center', h('div.big-ico', '✏️'), h('h1.display', `${v.drawer} desenha`), h('p', `${v.guesser} adivinha e escreve as tentativas.`), h('p.muted', `${v.guesser}: não olhes para o ecrã até o desenho começar!`))) };
      }
      if (v.stage === 'results') {
        return {
          el: h('div.ph-center.rise', h('div.big-ico', v.solved ? '🎉' : '🫣'), h('h1.display', v.solved ? 'Acertaram!' : 'Não deu…'), h('p', 'A palavra era ', h('b', v.word)), v.solved ? h('div.display.big-num.ok-txt', '+' + v.pts) : null, v.round + 1 < v.rounds ? h('p.muted', 'Na próxima ronda trocam: quem adivinhou desenha.') : null),
        };
      }
      // desenho em curso
      const pad = Q.drawPad(v.did, { locked: v.solved, blind: v.blind });
      const wordEl = h('span.peek-word', v.word);
      const peek = h(
        'button.peek',
        {
          onpointerdown: (e) => { e.preventDefault(); peek.classList.add('show'); },
          onpointerup: () => peek.classList.remove('show'),
          onpointerleave: () => peek.classList.remove('show'),
          oncontextmenu: (e) => e.preventDefault(),
        },
        h('span.peek-hint', `👁 ${v.drawer}: mantém premido para ver a palavra`),
        wordEl
      );
      const inp = h('input.input', { placeholder: v.blind ? `${v.guesser}, o que vês na TV?` : `${v.guesser}, o que é?`, maxlength: 40, autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'send' });
      const guesses = h('div.guesses');
      const result = h('div');
      const form = h(
        'form.row.guess-form',
        {
          onsubmit: (e) => {
            e.preventDefault();
            const text = inp.value.trim();
            if (!text) return;
            inp.value = '';
            ctx.act('guess', { round: v.round, text });
          },
        },
        inp,
        h('button.btn.primary', 'Tentar')
      );
      let lastCount = v.lastGuesses.length;
      const update = (nv) => {
        if (nv.lastGuesses.length > lastCount && !nv.solved) {
          Q.buzz(120);
          inp.classList.add('shake');
          setTimeout(() => inp.classList.remove('shake'), 400);
        }
        lastCount = nv.lastGuesses.length;
        guesses.replaceChildren(...nv.lastGuesses.map((g) => h('span.chip.pass-chip', g)));
        if (nv.solved) {
          pad.lock();
          pad.reveal();
          form.hidden = true;
          peek.hidden = true;
          if (!result.childNodes.length) {
            Q.sfx('correct');
            Q.buzz([60, 40, 60]);
            result.replaceChildren(h('div.solved-banner.pop', h('span.display', 'Acertaram! +' + nv.pts), h('span', ' Era ', h('b', nv.word))));
          }
        }
      };
      update(v);
      return { el: h('div.stack.pic-phone', t, peek, pad.el, result, form, guesses), update };
    },
  };

  Q.register('pictionary', game);
  Q.register('cegas', game);
})();
