/* Conhecimento geral + Pergunta de desempate */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const LETTERS = ['A', 'B', 'C', 'D'];

  function answeredChips(ctx, ids, all) {
    return h(
      'div.answered',
      all.map((t) => h('span.chip.ans-chip', { class: ids.includes(t.id) ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, ids.includes(t.id) ? ' ✓' : ''))
    );
  }

  function qHead(v, timerEl) {
    return h(
      'div.q-head',
      h('div.q-meta', h('span.chip', v.q.cat), h('span.chip', { class: 'diff-' + v.q.diff }, v.q.diffLabel), h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`)),
      timerEl
    );
  }

  Q.register('quiz', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '7rem', ticks: v.stage === 'question' });
      const chipsBox = h('div');
      const opts = v.q.options
        ? h(
            'div.q-options',
            { class: v.q.options.length === 2 ? 'two' : '' },
            v.q.options.map((o, i) =>
              h('div.q-opt', { class: 'opt-' + i + (v.stage === 'reveal' ? (i === v.correct ? ' right' : ' dim') : '') }, h('span.q-letter.display', LETTERS[i]), h('span', o))
            )
          )
        : h('div.q-written', v.stage === 'reveal' ? h('div.pop', h('span.muted', 'Resposta certa'), h('div.display.q-answer', v.correctText)) : h('p.muted', '✍️ Escrevam a resposta no telemóvel'));

      let results = null;
      if (v.stage === 'reveal') {
        Q.sfx('reveal');
        results = h(
          'div.q-results',
          v.results.map((r, i) => {
            const t = ctx.team(r.teamId);
            return h(
              'div.q-res.rise',
              { class: r.ok ? 'ok' : 'no', style: { '--team': t.color, animationDelay: 0.3 + i * 0.08 + 's' } },
              h('span.dot'),
              h('div.grow', h('div.q-res-name', t.name), v.q.type === 'txt' ? h('div.q-res-ans', r.answer || 'sem resposta') : null),
              h('b', r.ok ? '+' + r.pts : r.answer ? '✗' : '—')
            );
          })
        );
      }

      const el = h('div.quiz', qHead(v, timer), h('h1.q-text', v.q.text), opts, v.stage === 'question' ? chipsBox : results);
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        if (nv.stage === 'question') chipsBox.replaceChildren(answeredChips(ctx, nv.answered, ctx.teams));
      };
      update(v);
      return { el, update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`), h('span.chip', v.q.cat));
      if (v.stage === 'reveal') {
        Q.sfx(v.ok ? 'correct' : 'wrong');
        Q.buzz(v.ok ? [50, 50, 50] : 250);
        return {
          el: h(
            'div.stack.rise',
            top,
            h('p.ph-q-recall', v.q.text),
            h(
              'div.ph-center',
              h('div.big-ico', v.ok ? '✅' : v.mine ? '❌' : '⌛'),
              h('h1.display', v.ok ? 'Certo!' : v.mine ? 'Errado' : 'Sem resposta'),
              v.ok ? h('div.display.big-num.ok-txt', '+' + v.pts) : null,
              h('p', 'Resposta certa: ', h('b', v.correctText)),
              v.mine && !v.ok ? h('p.muted', 'Vocês responderam: ', v.mine.text) : null
            )
          ),
        };
      }
      if (v.mine) {
        return { el: h('div.stack', top, t, h('p.ph-q-recall', v.q.text), h('div.ph-center.pop', h('div.big-ico', '🔒'), h('h2.display', 'Resposta enviada'), h('p.ph-chosen', v.mine.text), h('p.muted', Q.tvText('Esperem pela revelação na TV.', 'Esperem pela revelação.')))) };
      }
      const send = (value) => ctx.act('answer', { i: v.i, value }).then(() => Q.buzz(30));
      let body;
      if (v.q.options) {
        body = h(
          'div.ph-opts',
          v.q.options.map((o, i) =>
            h('button.ph-opt', { class: 'opt-' + i, onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => (b.disabled = true)); send(i); } }, h('span.q-letter.display', LETTERS[i]), h('span', o))
          )
        );
      } else {
        const inp = h('input.input', { placeholder: 'A vossa resposta', maxlength: 60, autocomplete: 'off', enterkeyhint: 'send' });
        body = h(
          'form.stack',
          { onsubmit: (e) => { e.preventDefault(); if (inp.value.trim()) { e.target.querySelector('button').disabled = true; send(inp.value); } } },
          inp,
          h('button.btn.primary.big.block', 'Enviar resposta')
        );
        setTimeout(() => inp.focus(), 50);
      }
      return { el: h('div.stack', top, t, h('h2.ph-q-text', v.q.text), body) };
    },
  });

  Q.register('desempate', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '7rem', ticks: v.stage === 'answer' });
      const chipsBox = h('div');
      let body = chipsBox;
      if (v.stage === 'reveal') {
        Q.sfx('reveal');
        body = h(
          'div.stack',
          h('div.pop.center', h('span.muted', 'Resposta certa'), h('div.display.q-answer', v.answer)),
          h(
            'div.q-results',
            v.results.map((r) => {
              const t = ctx.team(r.teamId);
              return h('div.q-res.rise', { class: r.teamId === v.winner ? 'ok' : 'no', style: { '--team': t.color } }, h('span.dot'), h('div.grow.q-res-name', t.name), h('b', r.value == null ? '—' : r.value), r.teamId === v.winner ? h('b', ' 👑') : null);
            })
          )
        );
      }
      const el = h('div.quiz', h('div.q-head', h('div.q-meta', h('span.chip', '⚖️ Desempate'), h('span.muted', 'Ganha quem ficar mais perto')), timer), h('h1.q-text', v.text), body);
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        if (nv.stage === 'answer') {
          chipsBox.replaceChildren(h('p.muted.center', `${nv.answered.length} equipa(s) já responderam`));
        }
      };
      update(v);
      return { el, update };
    },
    phone(v, ctx) {
      if (v.stage === 'reveal') {
        if (v.won) Q.sfx('correct');
        return { el: h('div.ph-center.rise', h('div.big-ico', v.won ? '🏆' : '😅'), h('h1.display', v.won ? 'Ganharam o desempate!' : 'Desta vez não'), h('p', 'Resposta certa: ', h('b', v.answer)), h('p.muted', 'Vocês disseram: ' + (v.mine == null ? '—' : v.mine))) };
      }
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      if (v.mine != null) return { el: h('div.stack', t, h('div.ph-center', h('div.big-ico', '🔒'), h('h2.display', 'Resposta enviada: ' + v.mine))) };
      const inp = h('input.input.code', { type: 'number', inputmode: 'numeric', placeholder: '0', 'aria-label': 'A vossa resposta' });
      return {
        el: h(
          'div.stack',
          t,
          h('h2.ph-q-text', v.text),
          h('form.stack', { onsubmit: (e) => { e.preventDefault(); if (inp.value !== '') ctx.act('answer', { value: inp.value }); } }, inp, h('button.btn.primary.big.block', 'Enviar'))
        ),
      };
    },
  });
})();
