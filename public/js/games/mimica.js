/* Mímica */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  Q.register('mimica', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: v.stage === 'play' ? '11rem' : '6rem', ticks: v.stage === 'play' });
      const grid = h('div.mime-grid');
      const head = h('div.q-head', h('div.q-meta', h('span.chip', '🎭 Mímica'), h('span.muted', `Turno ${v.turn + 1} de ${v.turns}`)), v.stage === 'play' ? null : timer);
      let title;
      if (v.stage === 'ready') {
        Q.sfx('start');
        title = h('h1.q-text', 'Preparem-se! Quem faz mímica fica com o telemóvel.');
      } else if (v.stage === 'play') title = h('div.mime-clock', timer, h('p.muted', 'Sem falar, sem escrever, sem apontar!'));
      else {
        Q.sfx('reveal');
        title = h('h1.q-text', 'Fim do turno!');
      }
      const update = (nv) => {
        timer._timer.set(nv.deadline);
        grid.replaceChildren(
          ...nv.teams.map((tm) => {
            const t = ctx.team(tm.teamId);
            return h(
              'div.mime-card',
              { style: { '--team': t.color } },
              h('div.pair-team', h('span.dot'), t.name),
              h('div.muted', '🎭 ', tm.actor, ' faz mímica, ', tm.guesser, ' adivinha'),
              h('div.display.mime-count', tm.count, h('small.muted', '/' + tm.goal)),
              nv.stage === 'results'
                ? h('div.mime-words', tm.got.map((w) => h('span.chip.ok-chip', w)), tm.passed.map((w) => h('span.chip.pass-chip', w)))
                : null
            );
          })
        );
      };
      update(v);
      return { el: h('div.mime', head, title, grid), update };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      if (v.stage === 'ready') {
        Q.buzz([60, 40, 60]);
        return {
          el: h(
            'div.stack',
            t,
            h('div.ph-center', h('div.big-ico', '🎭'), h('h1.display', `${v.actor}, fica com o telemóvel`), h('p', `${v.guesser}: olha para ${v.actor} e adivinha em voz alta!`), h('p.muted', 'A palavra aparece quando o tempo começar.'))
          ),
        };
      }
      if (v.stage === 'results') {
        return {
          el: h(
            'div.ph-center.rise',
            h('div.big-ico', '⏱️'),
            h('h1.display', `${v.got.length} ${v.got.length === 1 ? 'palavra' : 'palavras'}!`),
            h('div.mime-words', v.got.map((w) => h('span.chip.ok-chip', w)), v.passed.map((w) => h('span.chip.pass-chip', w))),
            v.turn + 1 < v.turns ? h('p.muted', 'No próximo turno trocam de papéis.') : null
          ),
        };
      }
      if (v.full) return { el: h('div.stack', t, h('div.ph-center.pop', h('div.big-ico', '🏁'), h('h1.display', 'Máximo!'), h('p', `${v.count} palavras certas: já ganharam todos os pontos deste turno.`))) };
      const el = h(
          'div.stack.mime-play',
          t,
          h('div.mime-word-card', h('span.chip', v.cat), h('div.display.mime-word', v.word)),
          h(
            'button.btn.big.block.got-btn',
            {
              onclick: (e) => {
                e.currentTarget.disabled = true;
                Q.sfx('correct');
                Q.buzz(40);
                ctx.act('got', { turn: v.turn, idx: v.idx });
              },
            },
            `✓ Acertou! (+${v.pointsEach})`
          ),
          h('button.btn.ghost.block', { disabled: v.passesLeft <= 0, onclick: (e) => { e.currentTarget.disabled = true; ctx.act('pass', { turn: v.turn, idx: v.idx }); } }, `Passar (${v.passesLeft} ${v.passesLeft === 1 ? 'restante' : 'restantes'})`),
          h('p.center.muted', `Já acertaram ${v.count} de ${v.goal}`)
        );
      return { el: v.idx ? Q.armLater(el) : el };
    },
  });
})();
