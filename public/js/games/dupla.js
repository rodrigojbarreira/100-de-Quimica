/* Quanto conheces a tua dupla? + Em sintonia */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  const STEP_LABEL = ['a responder', 'a adivinhar', 'pronta'];
  const SIN_LABEL = ['1.º a responder', '2.º a responder', 'pronta'];

  function progressChips(ctx, progress, labels) {
    return h(
      'div.answered',
      progress.map((p) => {
        const t = ctx.team(p.teamId);
        return h('span.chip.ans-chip', { class: p.step === 2 ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, h('small.muted', ' ' + labels[p.step]));
      })
    );
  }

  /** Ecrã de "passa o telemóvel": evita que o colega veja a pergunta/resposta. */
  function gate(icon, title, hint, buttonText, reveal) {
    const box = h('div.stack');
    box.append(
      h('div.ph-center.gate', h('div.big-ico', icon), h('h2.display', title), h('p.muted', hint)),
      h('button.btn.gold.big.block', { onclick: () => box.replaceChildren(reveal()) }, buttonText)
    );
    return box;
  }

  function optionButtons(options, onPick) {
    return h(
      'div.ph-opts.list',
      options.map((o, i) =>
        h('button.ph-opt', {
          class: 'neutral',
          onclick: (e) => {
            e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => (b.disabled = true));
            e.currentTarget.classList.add('chosen');
            onPick(i);
          },
        }, o)
      )
    );
  }

  Q.register('dupla', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'answer' });
      const progressBox = h('div');
      let body;
      if (v.stage === 'reveal') {
        Q.sfx('reveal');
        body = h(
          'div.pair-grid',
          v.results.map((r, i) => {
            const t = ctx.team(r.teamId);
            return h(
              'div.pair-card.rise',
              { class: r.ok ? 'ok' : 'no', style: { '--team': t.color, animationDelay: i * 0.25 + 's' } },
              h('div.pair-team', h('span.dot'), t.name),
              h('div.pair-line', h('span.muted', r.subjectName + ' respondeu'), h('b', r.subject || '—')),
              h('div.pair-line', h('span.muted', r.guesserName + ' achou'), h('b', r.guess || '—')),
              h('div.pair-verdict.display', r.ok ? '+' + r.pts : 'Falhou')
            );
          })
        );
      } else {
        body = h('div.stack', h('div.chips-row', v.options.map((o) => h('span.chip.opt-chip', o))), progressBox);
      }
      const el = h('div.quiz', h('div.q-head', h('div.q-meta', h('span.chip', '💞 Quanto conheces a tua dupla?'), h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`)), timer), h('h1.q-text', v.text), body);
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        if (nv.stage === 'answer') progressBox.replaceChildren(progressChips(ctx, nv.progress, STEP_LABEL));
      };
      update(v);
      return { el, update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`));
      if (v.step === 'subject') {
        return {
          el: h('div.stack', top, t, gate('🙈', `Passa o telemóvel a ${v.subjectName}`, `${v.guesserName}, não espreites!`, `Sou ${v.subjectName}, mostrar a pergunta`, () =>
            h('div.stack.rise', h('h2.ph-q-text', v.selfText), h('p.muted', 'Responde com sinceridade.'), optionButtons(v.options, (i) => ctx.act('subject', { i: v.i, value: i })))
          )),
        };
      }
      if (v.step === 'guess') {
        return {
          el: h('div.stack', top, t, gate('🤔', `Agora passa a ${v.guesserName}`, `${v.subjectName} já respondeu em segredo.`, `Sou ${v.guesserName}, vou adivinhar`, () =>
            h('div.stack.rise', h('h2.ph-q-text', v.otherText), optionButtons(v.options, (i) => ctx.act('guess', { i: v.i, value: i })))
          )),
        };
      }
      if (v.step === 'done') return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '📺'), h('h2.display', 'Respostas guardadas!'), h('p.muted', Q.tvText('O resultado aparece na TV.', 'O resultado aparece daqui a pouco.')))) };
      Q.sfx(v.ok ? 'correct' : 'wrong');
      Q.buzz(v.ok ? [50, 50, 50] : 200);
      return {
        el: h(
          'div.ph-center.rise',
          h('p.ph-q-recall', v.otherText),
          h('div.big-ico', v.ok ? '💞' : '🙃'),
          h('h1.display', v.ok ? 'Em cheio!' : 'Quase…'),
          v.ok ? h('div.display.big-num.ok-txt', '+' + v.pts) : null,
          h('p', v.subjectName + ': ', h('b', v.subject || '—')),
          h('p', v.guesserName + ': ', h('b', v.guess || '—'))
        ),
      };
    },
  });

  Q.register('sintonia', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'answer' });
      const progressBox = h('div');
      let body = progressBox;
      if (v.stage === 'reveal') {
        Q.sfx('reveal');
        const verdict = ['Diferentes', 'Parecidas', 'Iguais!'];
        body = h(
          'div.pair-grid',
          v.results.map((r, i) => {
            const t = ctx.team(r.teamId);
            return h(
              'div.pair-card.rise',
              { class: r.level === 2 ? 'ok' : r.level === 1 ? 'half' : 'no', style: { '--team': t.color, animationDelay: i * 0.25 + 's' } },
              h('div.pair-team', h('span.dot'), t.name),
              h('div.pair-line', h('span.muted', r.names[0]), h('b', r.a || '—')),
              h('div.pair-line', h('span.muted', r.names[1]), h('b', r.b || '—')),
              h('div.pair-verdict.display', verdict[r.level] + (r.pts ? ' +' + r.pts : ''))
            );
          })
        );
      }
      const el = h('div.quiz', h('div.q-head', h('div.q-meta', h('span.chip', '🎯 Em sintonia'), h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`)), timer), h('h1.q-text', v.text), body);
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        if (nv.stage === 'answer') progressBox.replaceChildren(progressChips(ctx, nv.progress, SIN_LABEL));
      };
      update(v);
      return { el, update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Pergunta ${v.i + 1} de ${v.n}`));
      const ask = (who) => {
        const inp = h('input.input', { maxlength: 40, placeholder: 'A tua resposta', autocomplete: 'off', enterkeyhint: 'send' });
        setTimeout(() => inp.focus(), 50);
        return h(
          'form.stack.rise',
          { onsubmit: (e) => { e.preventDefault(); if (!inp.value.trim()) return; e.target.querySelector('button').disabled = true; ctx.act('say', { i: v.i, who, text: inp.value }); } },
          h('h2.ph-q-text', v.text),
          inp,
          h('button.btn.primary.big.block', 'Guardar resposta'),
          h('p.muted', 'Uma ou duas palavras chegam.')
        );
      };
      if (v.step === 'p0') return { el: h('div.stack', top, t, gate('🙈', `${v.players[0]} responde primeiro`, `${v.players[1]}, não espreites!`, `Sou ${v.players[0]}, mostrar a pergunta`, () => ask(0))) };
      if (v.step === 'p1') return { el: h('div.stack', top, t, gate('🤫', `Agora passa a ${v.players[1]}`, `Sem ver o que ${v.players[0]} escreveu!`, `Sou ${v.players[1]}, mostrar a pergunta`, () => ask(1))) };
      if (v.step === 'done') return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '📺'), h('h2.display', 'Respostas guardadas!'), h('p.muted', Q.tvText('Será que pensaram igual? Vejam na TV.', 'Será que pensaram igual? Já vão saber.')))) };
      Q.sfx(v.level ? 'correct' : 'wrong');
      return {
        el: h(
          'div.ph-center.rise',
          h('p.ph-q-recall', v.text),
          h('div.big-ico', v.level === 2 ? '🎯' : v.level === 1 ? '👌' : '🤷'),
          h('h1.display', ['Pensaram diferente', 'Quase iguais!', 'Em sintonia!'][v.level]),
          v.pts ? h('div.display.big-num.ok-txt', '+' + v.pts) : null,
          h('p', v.players[0] + ': ', h('b', v.a || '—')),
          h('p', v.players[1] + ': ', h('b', v.b || '—'))
        ),
      };
    },
  });
})();
