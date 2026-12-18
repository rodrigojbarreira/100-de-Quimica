/* Desafio de categorias */
(function () {
  'use strict';
  const Q = window.Q;
  const h = Q.h;

  function buildTable(v, ctx) {
    const teams = v.results.map((r) => ({ r, t: ctx.team(r.teamId) }));
    return h(
      'div.cat-table-wrap',
      h(
        'table.cat-table',
        h('thead', h('tr', h('th', h('span.cat-letter.small.display', v.letter)), teams.map(({ t }) => h('th', { style: { '--team': t.color } }, h('span.dot'), ' ', t.name)))),
        h(
          'tbody',
          v.cats.map((c, ci) =>
            h(
              'tr',
              h('th.muted', c),
              teams.map(({ r }) => {
                const m = r.marks[ci] || {};
                if (!m.text) return h('td.muted', '—');
                return h('td', { class: m.ok ? (m.unique ? 'unique' : 'ok') : 'no' }, m.unique && m.ok ? '⭐ ' : '', m.text, m.pts ? h('small', ' +' + m.pts) : null);
              })
            )
          ),
          h('tr.cat-total', h('th', 'Total'), teams.map(({ r }) => h('td.display', '+' + r.pts)))
        )
      )
    );
  }

  const head = (v, timer) => h('div.q-head', h('div.q-meta', h('span.chip', '🔤 Desafio de categorias'), h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`)), timer);

  Q.register('categorias', {
    tv(v, ctx) {
      const timer = Q.timer(v.deadline, v.total, { size: '6.5rem', ticks: v.stage === 'play' });
      if (v.stage === 'ready') {
        Q.sfx('start');
        return {
          el: h('div.quiz', head(v, timer), h('h1.q-text', 'A letra é…'), h('div.cat-letter.display.pop', v.letter), h('div.chips-row', v.cats.map((c) => h('span.chip.opt-chip', c)))),
          update: (nv) => timer._timer.set(nv.deadline),
        };
      }
      if (v.stage === 'play') {
        const status = h('div');
        const stopBox = h('div');
        let stopped = null;
        const update = (nv) => {
          timer._timer.set(nv.deadline, nv.total);
          if (nv.stopBy && !stopped) {
            stopped = nv.stopBy;
            Q.sfx('whoosh');
            const t = ctx.team(nv.stopBy);
            stopBox.replaceChildren(h('div.cat-stop.pop', { style: { '--team': t.color } }, '✋ ', t.name, ' disse STOP! Últimos segundos!'));
          }
          status.replaceChildren(
            h(
              'div.answered',
              nv.progress.map((p) => {
                const t = ctx.team(p.teamId);
                return h('span.chip.ans-chip', { class: p.done ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, h('small.muted', ` ${p.filled}/${nv.cats.length}`), p.done ? ' ✓' : '');
              })
            )
          );
        };
        update(v);
        return {
          el: h('div.quiz', head(v, timer), h('div.cat-board', h('div.cat-letter.display', v.letter), h('ol.cat-list', v.cats.map((c) => h('li', c)))), stopBox, status),
          update,
        };
      }
      if (v.stage === 'judge') {
        Q.sfx('reveal');
        const status = h('div');
        const update = (nv) => {
          timer._timer.set(nv.deadline);
          status.replaceChildren(h('div.answered', ctx.teams.map((t) => h('span.chip.ans-chip', { class: nv.judged.includes(t.id) ? 'done' : '', style: { '--team': t.color } }, h('span.dot'), t.name, nv.judged.includes(t.id) ? ' ✓' : ''))));
        };
        update(v);
        return {
          el: h(
            'div.quiz',
            head(v, timer),
            h('h1.q-text', 'Estas palavras contam?'),
            h('p.muted.center', 'O jogo não as conhece. Votem no telemóvel nas respostas das outras equipas.'),
            h('div.q-results', v.doubts.map((d) => h('div.q-res', { style: { '--team': ctx.team(d.teamId).color } }, h('span.dot'), h('div.grow', h('div.q-res-name', d.text), h('div.q-res-ans', d.label))))),
            status
          ),
          update,
        };
      }
      // resultados
      Q.sfx('reveal');
      let table = buildTable(v, ctx);
      let last = JSON.stringify(v.results);
      return {
        el: h('div.quiz', head(v, timer), table, h('p.muted.center', '⭐ Resposta que mais ninguém deu: pontuação máxima. Repetida: metade.')),
        update: (nv) => {
          timer._timer.set(nv.deadline);
          // correções do anfitrião: refazer a tabela
          const json = JSON.stringify(nv.results);
          if (json === last) return;
          last = json;
          const fresh = buildTable(nv, ctx);
          table.replaceWith(fresh);
          table = fresh;
        },
      };
    },

    phone(v, ctx) {
      const t = Q.timer(v.deadline, v.total, { kind: 'bar' });
      const top = h('div.ph-q-top', h('span.muted', `Ronda ${v.round + 1} de ${v.rounds}`));
      if (v.stage === 'ready') {
        Q.buzz([60, 40, 60]);
        return { el: h('div.stack', top, t, h('div.ph-center', h('div.big-ico', '🔤'), h('h1.display', 'Preparem-se!'), h('p', 'Escrevam os dois juntos neste telemóvel.'), h('p.muted', 'A letra aparece quando o tempo começar.'))) };
      }
      if (v.stage === 'play' && v.done) {
        return {
          el: h('div.stack', top, t, h('div.ph-center.pop', h('div.big-ico', v.stoppedByMe ? '✋' : '📨'), h('h2.display', v.stoppedByMe ? 'STOP!' : 'Respostas enviadas!'), h('p.muted', Q.tvText('Os resultados aparecem na TV.', 'Vejam o que as outras equipas escreveram no 📺 Ecrã.')))),
          update: (nv) => t._timer.set(nv.deadline, nv.total),
        };
      }
      if (v.stage === 'play') {
        const inputs = v.cats.map((c, i) => h('input.input', { value: v.answers[i] || '', maxlength: 30, placeholder: `${c} com ${v.letter}…`, autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: i === v.cats.length - 1 ? 'done' : 'next' }));
        const values = () => inputs.map((x) => x.value.trim());
        const stopBtn = h('button.btn.primary.big.block', { type: 'button' }, '✋ STOP! Já está tudo');
        const sendBtn = h('button.btn.ghost.block', { type: 'button' }, 'Enviar sem STOP');
        const banner = h('div');
        let deb = null;
        const refresh = () => {
          const all = values().every(Boolean);
          stopBtn.disabled = !all;
          inputs.forEach((x) => {
            const val = x.value.trim();
            const first = val.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase();
            x.classList.toggle('bad-letter', !!val && first !== v.letter);
          });
        };
        inputs.forEach((x, i) => {
          x.addEventListener('input', () => {
            refresh();
            clearTimeout(deb);
            deb = setTimeout(() => ctx.act('draft', { round: v.round, answers: values() }), 600);
          });
          x.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (inputs[i + 1]) inputs[i + 1].focus();
              else x.blur();
            }
          });
        });
        const finish = (type) => {
          clearTimeout(deb);
          stopBtn.disabled = sendBtn.disabled = true;
          ctx.act(type, { round: v.round, answers: values() });
        };
        stopBtn.onclick = () => finish('stop');
        sendBtn.onclick = () => finish('done');
        refresh();
        let warned = false;
        return {
          el: h(
            'div.stack',
            top,
            t,
            h('div.cat-phone-letter', h('span.muted', 'Letra'), h('span.display', v.letter)),
            banner,
            h('div.cat-form', v.cats.map((c, i) => h('label.field', h('span', c), inputs[i]))),
            stopBtn,
            sendBtn
          ),
          // não recriar enquanto escrevem
          update: (nv) => {
            t._timer.set(nv.deadline, nv.total);
            if (nv.stopBy && !warned) {
              warned = true;
              Q.buzz([200, 80, 200]);
              banner.replaceChildren(h('div.cat-stop.pop', `✋ ${nv.stopBy} disse STOP! Despachem-se!`));
              // guardar já o que está escrito
              ctx.act('draft', { round: v.round, answers: values() });
            }
          },
        };
      }
      if (v.stage === 'judge') {
        const box = h('div.stack');
        const update = (nv) => {
          t._timer.set(nv.deadline, nv.total);
          const left = nv.jury.filter((x) => x.vote == null).length;
          box.replaceChildren(
            nv.jury.length ? Q.juryList(nv.jury, (key, yes) => ctx.act('judge', { round: nv.round, key, yes })) : null,
            h('p.muted.center', !nv.jury.length ? 'As outras equipas estão a decidir se as vossas palavras contam.' : left ? 'Sem maioria de 👍, a palavra não conta.' : 'Obrigado! À espera das outras equipas.')
          );
        };
        update(v);
        Q.buzz([60, 40, 60]);
        return { el: h('div.stack', top, t, h('h2.ph-q-text', v.jury.length ? 'Estas palavras das outras equipas contam?' : 'A decidir…'), h('div.cat-phone-letter', h('span.muted', 'Letra'), h('span.display', v.letter)), box), update };
      }
      // resultados
      Q.sfx(v.pts ? 'correct' : 'wrong');
      return {
        el: h(
          'div.stack.rise',
          top,
          h('div.ph-center', h('div.big-ico', v.pts ? '🔤' : '🤷'), h('div.display.big-num', { class: v.pts ? 'ok-txt' : '' }, '+' + v.pts)),
          h(
            'div.cat-marks',
            v.cats.map((c, i) => {
              const m = v.marks[i] || {};
              return h('div.cat-mark', { class: !m.text ? 'empty' : m.ok ? 'ok' : 'no' }, h('span.muted', c), h('b', m.text || '—'), h('span', m.ok ? (m.unique ? '⭐ +' : '✓ +') + m.pts : m.text ? '✗' : ''));
            })
          ),
          v.round + 1 < v.rounds ? h('p.muted.center', 'A seguir: nova letra!') : null
        ),
        update: (nv) => {
          // o anfitrião pode ter corrigido alguma resposta
          if (nv.pts !== v.pts) {
            v = nv;
            Q.toast(Q.tvText('O anfitrião corrigiu as respostas. Vejam na TV.', 'O anfitrião corrigiu as respostas. Vejam no 📺 Ecrã.'));
          }
        },
      };
    },
  });
})();
