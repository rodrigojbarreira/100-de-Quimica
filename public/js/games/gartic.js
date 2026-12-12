/* Telefone estragado (inspirado no Gartic Phone) */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const gridVars = (n) => {
    const cols = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(n * 1.7))));
    return { '--cols': cols, '--rows': Math.ceil(n / cols) };
  };

  function doneChips(ctx, ids, done) {
    return h(
      'div.answered',
      ids.map((id) => {
        const t = ctx.team(id);
        const ok = done.includes(id);
        return h('span.chip.ans-chip', { class: ok ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, ok ? ' ✓' : '');
      })
    );
  }

  function chainItem(it, ctx, isNew) {
    const author = it.teamId ? ctx.team(it.teamId) : null;
    const by = author ? h('div.chain-by', { style: { '--team': author.color } }, h('span.dot'), author.name) : h('div.chain-by.muted', 'Frase original');
    const body = it.type === 'draw' ? Q.drawView(it.did) : h('div.chain-text.display', '«', it.text, '»');
    return h('div.chain-item', { class: (it.type === 'draw' ? 'is-draw' : 'is-text') + (isNew ? ' pop' : '') }, body, by);
  }

  Q.register('gartic', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total || 10, { size: '6.5rem', ticks: v.stage === 'step' || v.stage === 'vote' });
      const meta = (txt) => h('div.q-head', h('div.q-meta', h('span.chip', '📞 Telefone estragado'), h('span.muted', txt)), v.stage === 'reveal' || v.stage === 'results' ? null : timer);

      if (v.stage === 'step') {
        Q.sfx('whoosh');
        const chips = h('div');
        const isDraw = v.type === 'draw';
        const body = isDraw
          ? h(
              'div.draw-grid',
              { style: gridVars(v.live.length) },
              v.live.map((l) => {
                const t = ctx.team(l.teamId);
                return h('figure.draw-tile', { style: { '--team': t.color } }, Q.drawView(l.did), h('figcaption', h('div.pair-team', h('span.dot'), t.name)));
              })
            )
          : h('div.ph-center.tv-wait', h('div.big-ico', '✍️'), h('p.q-text', 'Cada equipa está a olhar para um desenho de outra equipa e a escrever o que acha que é.'));
        const el = h('div.quiz', meta(`Etapa ${v.k + 1} de ${v.S}: ${isDraw ? 'desenhar' : 'adivinhar e escrever'}`), isDraw ? h('h1.q-text.small', 'As frases estão a virar desenhos…') : null, body, chips);
        const update = (nv) => {
          timer._timer.set(nv.deadline);
          chips.replaceChildren(doneChips(ctx, nv.teams, nv.done));
        };
        update(v);
        return { el, update };
      }

      if (v.stage === 'reveal') {
        const origin = ctx.team(v.origin);
        const list = h('div.chain');
        let shown = 0;
        const update = (nv) => {
          for (let i = shown; i < nv.items.length; i++) {
            list.append(chainItem(nv.items[i], ctx, i > 0));
            if (i > 0) Q.sfx(i === nv.length - 1 ? 'reveal' : 'pop');
          }
          shown = nv.items.length;
          const last = list.lastElementChild;
          if (last) last.scrollIntoView({ behavior: 'smooth', inline: 'end', block: 'nearest' });
        };
        update(v);
        return {
          el: h('div.quiz', meta(`Corrente ${v.chainIndex + 1} de ${v.chains}`), h('h1.q-text.small', 'A frase de ', h('span', { style: { color: origin.color } }, origin.name), ' deu nisto:'), list),
          update,
        };
      }

      if (v.stage === 'vote') {
        Q.sfx('reveal');
        const chips = h('div');
        const el = h(
          'div.quiz',
          meta('Votação'),
          h('h1.q-text.small', 'Qual é o melhor desenho? Votem no telemóvel (não vale votar no vosso).'),
          h(
            'div.draw-grid.vote-grid',
            { style: gridVars(v.drawings.length) },
            v.drawings.map((d) => h('figure.draw-tile', Q.drawView(d.did), h('figcaption.muted', '«' + d.prompt + '»')))
          ),
          chips
        );
        const update = (nv) => {
          timer._timer.set(nv.deadline);
          chips.replaceChildren(h('p.muted.center', `${nv.voted.length} ${nv.voted.length === 1 ? 'equipa já votou' : 'equipas já votaram'}`));
        };
        update(v);
        return { el, update };
      }

      // resultados da votação
      Q.sfx('fanfare');
      const top = (v.tally || []).filter((d) => d.votes > 0).slice(0, 3);
      return {
        el: h(
          'div.quiz',
          meta('Resultados da votação'),
          top.length
            ? h(
                'div.podium-draw',
                top.map((d, i) => {
                  const t = ctx.team(d.teamId);
                  return h('figure.draw-tile.rise', { class: i === 0 ? 'winner' : '', style: { '--team': t.color, animationDelay: i * 0.3 + 's' } }, Q.drawView(d.did), h('figcaption', h('div.pair-team', i === 0 ? '👑 ' : '', h('span.dot'), t.name), h('div.muted', '«' + d.prompt + '»'), h('b', Q.plural(d.votes, 'voto', 'votos'))));
                })
              )
            : h('p.q-text', 'Ninguém votou desta vez!')
        ),
      };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total || 10, { kind: 'bar' });
      if (v.stage === 'step') {
        if (v.submitted) return { el: h('div.stack', t, h('div.ph-center.pop', h('div.big-ico', '📨'), h('h2.display', 'Enviado!'), h('p.muted', 'Esperem pelas outras equipas.'))) };
        if (v.type === 'draw') {
          Q.buzz([60, 40, 60]);
          const pad = Q.drawPad(v.did);
          return {
            el: h(
              'div.stack.pic-phone',
              t,
              h('div.gartic-prompt', h('span.muted', `Desenhem (de preferência ${v.player}):`), h('div.display', '«', v.prompt, '»')),
              pad.el,
              h('button.btn.primary.big.block', { onclick: async (e) => { e.currentTarget.disabled = true; await pad.flushed(); ctx.act('submit', { k: v.k }); } }, 'Já está!')
            ),
            update: (nv) => t._timer.set(nv.deadline),
          };
        }
        const inp = h('input.input', { value: v.draft, maxlength: 60, placeholder: 'Uma frase curta', autocomplete: 'off', enterkeyhint: 'send' });
        let deb = null;
        inp.addEventListener('input', () => {
          clearTimeout(deb);
          deb = setTimeout(() => ctx.act('draft', { k: v.k, text: inp.value }), 700);
        });
        Q.buzz([60, 40, 60]);
        return {
          el: h(
            'div.stack',
            t,
            h('h2.ph-q-text', 'O que é este desenho?'),
            Q.drawView(v.promptDid),
            h('form.stack', { onsubmit: (e) => { e.preventDefault(); if (!inp.value.trim()) return; clearTimeout(deb); e.target.querySelector('button').disabled = true; ctx.act('submit', { k: v.k, text: inp.value }); } }, inp, h('button.btn.primary.big.block', 'Enviar frase'))
          ),
          // não recriar o ecrã enquanto escrevem (o rascunho vai sendo guardado)
          update: (nv) => t._timer.set(nv.deadline),
        };
      }
      if (v.stage === 'reveal') return { el: h('div.ph-center', h('div.big-ico', '📺'), h('h1.display', Q.tvText('Olhem para a TV!', 'Abram o 📺 Ecrã!')), h('p.muted', 'Vejam como as frases se foram transformando.')) };
      if (v.stage === 'vote') {
        if (v.voted) return { el: h('div.stack', t, h('div.ph-center.pop', h('div.big-ico', '🗳️'), h('h2.display', 'Voto registado!'))) };
        return {
          el: h(
            'div.stack',
            t,
            h('h2.ph-q-text', 'Votem no melhor desenho'),
            h(
              'div.vote-list',
              v.options.map((o) =>
                h('button.vote-item', { onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => (b.disabled = true)); ctx.act('vote', { did: o.did }); } }, Q.drawView(o.did), h('span.muted', '«' + o.prompt + '»'))
              )
            )
          ),
        };
      }
      return { el: h('div.ph-center.rise', h('div.big-ico', v.votesReceived ? '🏅' : '🎨'), h('h1.display', Q.plural(v.votesReceived || 0, 'voto', 'votos')), v.votesReceived ? h('div.display.big-num.ok-txt', '+' + v.votesReceived * v.pointsEach) : h('p.muted', 'Para a próxima há mais!')) };
    },
  });
})();
