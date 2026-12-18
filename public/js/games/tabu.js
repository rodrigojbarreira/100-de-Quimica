/* Palavra proibida */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  const wordChips = (got, passed, slips) => h('div.mime-words', got.map((w) => h('span.chip.ok-chip', w)), passed.map((w) => h('span.chip.pass-chip', w)), slips.map((w) => h('span.chip.bad-chip', '🚫 ' + w)));

  Q.register('tabu', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: v.stage === 'play' ? '11rem' : '6rem', ticks: v.stage === 'play' });
      const grid = h('div.mime-grid');
      const head = h('div.q-head', h('div.q-meta', h('span.chip', '🤐 Palavra proibida'), h('span.muted', `Turno ${v.turn + 1} de ${v.turns}`)), v.stage === 'play' ? null : timer);
      let title;
      if (v.stage === 'ready') {
        Q.sfx('start');
        title = h('h1.q-text', 'Quem descreve fica com o telemóvel. Atenção às palavras proibidas!');
      } else if (v.stage === 'play') title = h('div.mime-clock', timer, h('p.muted', 'Sem gestos e sem dizer as palavras proibidas!'));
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
              h('div.muted', '🗣️ ', tm.speaker, ' descreve, ', tm.guesser, ' adivinha'),
              h('div.display.mime-count', tm.count, h('small.muted', '/' + tm.goal)),
              tm.slips ? h('div.bad-txt', '🚫 ' + Q.plural(tm.slips, 'palavra proibida', 'palavras proibidas')) : null,
              nv.stage === 'results' ? wordChips(tm.got, tm.passed, tm.banned) : null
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
          el: h('div.stack', t, h('div.ph-center', h('div.big-ico', '🤐'), h('h1.display', `${v.speaker}, fica com o telemóvel`), h('p', `${v.guesser}: ouve a descrição e adivinha em voz alta!`), h('p.muted', 'A palavra aparece quando o tempo começar.'))),
        };
      }
      if (v.stage === 'results') {
        return {
          el: h(
            'div.ph-center.rise',
            h('div.big-ico', '⏱️'),
            h('h1.display', Q.plural(v.got.length, 'palavra', 'palavras') + '!'),
            v.pts ? h('div.display.big-num', { class: v.pts > 0 ? 'ok-txt' : 'bad-txt' }, (v.pts > 0 ? '+' : '') + v.pts) : null,
            wordChips(v.got, v.passed, v.slips),
            v.turn + 1 < v.turns ? h('p.muted', 'No próximo turno trocam de papéis.') : null
          ),
        };
      }
      if (v.full) return { el: h('div.stack', t, h('div.ph-center.pop', h('div.big-ico', '🏁'), h('h1.display', 'Máximo!'), h('p', `${v.count} palavras certas: já ganharam todos os pontos deste turno.`))) };
      const lock = (e) => e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => (b.disabled = true));
      const el = h(
          'div.stack.mime-play',
          t,
          h('div.mime-word-card.tabu-card', h('div.display.mime-word', v.word), h('div.tabu-banned', h('span.muted', 'Proibido dizer:'), v.banned.map((b) => h('div.tabu-ban', b)))),
          h('div.stack',
            h('button.btn.big.block.got-btn', { onclick: (e) => { lock(e); Q.sfx('correct'); Q.buzz(40); ctx.act('got', { turn: v.turn, idx: v.idx }); } }, `✓ Acertou! (+${v.pointsEach})`),
            h('div.row.two',
              h('button.btn.ghost.grow', { disabled: v.passesLeft <= 0, onclick: (e) => { lock(e); ctx.act('pass', { turn: v.turn, idx: v.idx }); } }, `Passar (${v.passesLeft})`),
              h('button.btn.warn.grow', { onclick: (e) => { lock(e); Q.sfx('wrong'); Q.buzz(200); ctx.act('banned', { turn: v.turn, idx: v.idx }); } }, v.penalty ? `🚫 Disse uma proibida (−${v.penalty})` : '🚫 Disse uma proibida')
            )
          ),
          h('p.center.muted', `Já acertaram ${v.count} de ${v.goal}`)
        );
      return { el: v.idx ? Q.armLater(el) : el };
    },
  });
})();
