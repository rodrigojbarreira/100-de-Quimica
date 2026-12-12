/* Batalha de desenhos */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;
  const gridVars = (n) => {
    const cols = Math.max(1, Math.min(6, Math.ceil(Math.sqrt(n * 1.7))));
    return { '--cols': cols, '--rows': Math.ceil(n / cols) };
  };

  Q.register('batalha', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'draw' || v.stage === 'vote' });
      const head = h('div.q-head', h('div.q-meta', h('span.chip', '⚔️ Batalha de desenhos'), h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`)), v.stage === 'results' ? null : timer);
      const theme = h('h1.q-text.small', 'Tema: «', v.theme, '»');

      if (v.stage === 'ready') {
        Q.sfx('start');
        return {
          el: h('div.quiz', head, h('p.muted.center', 'Todas as equipas desenham o mesmo tema'), h('h1.q-text.pop', '«', v.theme, '»'), h(
            'div.pair-grid',
            v.teams.map((tm) => {
              const t = ctx.team(tm.teamId);
              return h('div.pair-card', { style: { '--team': t.color } }, h('div.pair-team', h('span.dot'), t.name), h('div.pair-line', h('span.muted', 'Desenha'), h('b', tm.drawer)));
            })
          )),
          update: (nv) => timer._timer.set(nv.deadline),
        };
      }

      if (v.stage === 'draw') {
        const tiles = {};
        const grid = h(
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
        return { el: h('div.quiz.pic', head, theme, grid), update };
      }

      if (v.stage === 'vote') {
        Q.sfx('reveal');
        const count = h('p.muted.center');
        const el = h(
          'div.quiz.pic',
          head,
          h('h1.q-text.small', 'Qual é o melhor? Votem no telemóvel (não vale votar no vosso).'),
          h('div.draw-grid.vote-grid', { style: gridVars(v.entries.length) }, v.entries.map((e, i) => h('figure.draw-tile', Q.drawView(e.did), h('figcaption.muted.center', 'Desenho ' + (i + 1))))),
          count
        );
        const update = (nv) => {
          timer._timer.set(nv.deadline);
          count.textContent = nv.voted === 1 ? '1 equipa já votou' : `${nv.voted} equipas já votaram`;
        };
        update(v);
        return { el, update };
      }

      Q.sfx('fanfare');
      const list = v.tally || [];
      return {
        el: h(
          'div.quiz.pic',
          head,
          theme,
          list.length
            ? h(
                'div.draw-grid',
                { style: gridVars(list.length) },
                list.map((e, i) => {
                  const t = ctx.team(e.teamId);
                  const win = e.votes > 0 && e.votes === list[0].votes;
                  return h('figure.draw-tile.rise', { class: win ? 'winner' : '', style: { '--team': t.color, animationDelay: i * 0.2 + 's' } }, Q.drawView(e.did), h('figcaption', h('div.pair-team', win ? '👑 ' : '', h('span.dot'), t.name), h('div.tile-status', h('b', Q.plural(e.votes, 'voto', 'votos')), e.pts ? h('span.ok-txt', '+' + e.pts) : null)));
                })
              )
            : h('p.q-text', 'Ninguém desenhou nada desta vez!')
        ),
      };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`));
      if (v.stage === 'ready') {
        Q.buzz([60, 40, 60]);
        return { el: h('div.stack', top, t, h('div.ph-center', h('div.big-ico', '⚔️'), h('h1.display', `${v.drawer} desenha`), h('p', `${v.helper} pode dar ideias.`), h('div.gartic-prompt', h('span.muted', 'Tema'), h('div.display', '«', v.theme, '»')))) };
      }
      if (v.stage === 'draw') {
        if (v.submitted) return { el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', '🖼️'), h('h2.display', 'Desenho entregue!'), h('p.muted', 'Esperem pelas outras equipas.'))), update: (nv) => t._timer.set(nv.deadline) };
        Q.buzz([60, 40, 60]);
        const pad = Q.drawPad(v.did);
        return {
          el: h(
            'div.stack.pic-phone',
            t,
            h('div.gartic-prompt', h('span.muted', `${v.drawer} desenha:`), h('div.display', '«', v.theme, '»')),
            pad.el,
            h('button.btn.primary.big.block', { onclick: async (e) => { e.currentTarget.disabled = true; await pad.flushed(); ctx.act('submit', { round: v.round }); } }, 'Já está!')
          ),
          update: (nv) => t._timer.set(nv.deadline),
        };
      }
      if (v.stage === 'vote') {
        if (v.voted || !v.options.length) return { el: h('div.stack', t, h('div.ph-center.pop', h('div.big-ico', '🗳️'), h('h2.display', v.voted ? 'Voto registado!' : Q.tvText('Olhem para a TV!', 'Vejam no 📺 Ecrã!')))), update: (nv) => t._timer.set(nv.deadline) };
        return {
          el: h(
            'div.stack',
            t,
            h('h2.ph-q-text', 'Votem no melhor desenho'),
            h(
              'div.vote-list',
              v.options.map((o) =>
                h('button.vote-item', { onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => (b.disabled = true)); ctx.act('vote', { round: v.round, teamId: o.teamId }); } }, Q.drawView(o.did))
              )
            )
          ),
          update: (nv) => t._timer.set(nv.deadline),
        };
      }
      if (v.winner) {
        Q.sfx('fanfare');
        Q.buzz([100, 60, 100]);
      }
      return {
        el: h(
          'div.ph-center.rise',
          h('div.big-ico', v.winner ? '👑' : v.votes ? '🏅' : '🎨'),
          h('h1.display', v.winner ? 'O desenho mais votado!' : Q.plural(v.votes || 0, 'voto', 'votos')),
          v.pts ? h('div.display.big-num.ok-txt', '+' + v.pts) : h('p.muted', 'Para a próxima há mais!'),
          v.round + 1 < v.rounds ? h('p.muted', 'Na próxima ronda trocam: desenha o outro.') : null
        ),
      };
    },
  });
})();
