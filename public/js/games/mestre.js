/* Mestre e construtor */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const gridVars = (n) => {
    const cols = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(n * 1.7))));
    return { '--cols': cols, '--rows': Math.ceil(n / cols) };
  };

  Q.register('mestre', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'build' });
      const head = h('div.q-head', h('div.q-meta', h('span.chip', '📐 Mestre e construtor'), h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`)), v.stage === 'results' ? null : timer);

      if (v.stage === 'ready') {
        Q.sfx('start');
        return {
          el: h(
            'div.quiz',
            head,
            h('h1.q-text', 'Construtores: fiquem com o telemóvel e virem as costas à TV!'),
            h('p.muted.center', 'A figura aparece quando o tempo começar. Só os mestres a podem ver.'),
            h(
              'div.pair-grid',
              v.teams.map((tm) => {
                const t = ctx.team(tm.teamId);
                return h('div.pair-card', { style: { '--team': t.color } }, h('div.pair-team', h('span.dot'), t.name), h('div.pair-line', h('span.muted', 'Mestre (vê a TV)'), h('b', tm.master)), h('div.pair-line', h('span.muted', 'Construtor (desenha)'), h('b', tm.builder)));
              })
            )
          ),
          update: (nv) => timer._timer.set(nv.deadline),
        };
      }

      if (v.stage === 'build') {
        Q.sfx('whoosh');
        const tiles = {};
        const side = h(
          'div.draw-grid',
          { style: gridVars(v.teams.length) },
          v.teams.map((tm) => {
            const t = ctx.team(tm.teamId);
            const tile = h('figure.draw-tile', { style: { '--team': t.color } }, Q.drawView(tm.did), h('figcaption', h('div.pair-team', h('span.dot'), t.name)));
            tiles[tm.teamId] = tile;
            return tile;
          })
        );
        const update = (nv) => {
          timer._timer.set(nv.deadline);
          for (const tm of nv.teams) if (tiles[tm.teamId]) tiles[tm.teamId].classList.toggle('solved', tm.done);
        };
        update(v);
        return {
          el: h('div.quiz.pic', head, h('div.mestre-split', h('div.mestre-target', h('p.muted.center', '👀 Mestres: descrevam esta figura'), Q.figureView(v.figure, { class: 'figure-big' })), side)),
          update,
        };
      }

      Q.sfx('fanfare');
      const sorted = v.teams.slice().sort((a, b) => (b.pct || 0) - (a.pct || 0));
      return {
        el: h(
          'div.quiz.pic',
          head,
          h(
            'div.mestre-split',
            h('div.mestre-target', h('p.muted.center', 'A figura original'), Q.figureView(v.figure, { class: 'figure-big' })),
            h(
              'div.draw-grid',
              { style: gridVars(sorted.length) },
              sorted.map((tm, i) => {
                const t = ctx.team(tm.teamId);
                return h(
                  'figure.draw-tile.rise',
                  { class: i === 0 && tm.pct > 0 ? 'winner' : '', style: { '--team': t.color, animationDelay: i * 0.2 + 's' } },
                  Q.drawView(tm.did),
                  h('figcaption', h('div.pair-team', h('span.dot'), t.name), h('div.tile-status', h('b.tile-word', (tm.pct || 0) + '% parecido'), tm.pts ? h('span.ok-txt', '+' + tm.pts) : null))
                );
              })
            )
          )
        ),
      };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`));
      if (v.stage === 'ready') {
        Q.buzz([60, 40, 60]);
        return { el: h('div.stack', top, t, h('div.ph-center', h('div.big-ico', '📐'), h('h1.display', `${v.builder}, fica com o telemóvel`), h('p', h('b', 'Vira as costas à TV!')), h('p.muted', `${v.master} vai ver uma figura na TV e explicar-ta por palavras.`))) };
      }
      if (v.stage === 'build') {
        if (v.submitted) return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '📐'), h('h2.display', 'Entregue!'), h('p.muted', 'Continuem de costas até ao fim!'))), update: (nv) => t._timer.set(nv.deadline) };
        Q.buzz([60, 40, 60]);
        const pad = Q.drawPad(v.did);
        return {
          el: h(
            'div.stack.pic-phone',
            t,
            h('div.gartic-prompt', h('span.muted', `${v.builder} desenha, de costas para a TV`), h('div.display', `Ouve ${v.master}!`)),
            pad.el,
            h('button.btn.primary.big.block', { onclick: async (e) => { e.currentTarget.disabled = true; await pad.flushed(); ctx.act('submit', { round: v.round }); } }, 'Já está!')
          ),
          update: (nv) => t._timer.set(nv.deadline),
        };
      }
      const pct = v.pct || 0;
      Q.sfx(pct >= 50 ? 'correct' : 'wrong');
      return {
        el: h(
          'div.stack.rise',
          top,
          h('div.ph-center', h('div.big-ico', pct >= 70 ? '🏗️' : pct >= 40 ? '👍' : '🤪'), h('h1.display', pct + '% parecido'), v.pts ? h('div.display.big-num.ok-txt', '+' + v.pts) : null),
          h('div.mestre-compare', h('div', h('small.muted', 'Original'), Q.figureView(v.figure)), h('div', h('small.muted', 'O vosso'), Q.drawView(v.did))),
          v.round + 1 < v.rounds ? h('p.muted.center', 'Na próxima ronda trocam de papéis.') : null
        ),
      };
    },
  });
})();
