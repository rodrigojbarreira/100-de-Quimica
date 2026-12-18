'use strict';
/**
 * Júri: quando o jogo não sabe se uma resposta está certa, decidem as outras equipas, nos telemóveis.
 * Ninguém vota nas próprias respostas. Conta a maioria; um empate ou nenhum voto é "não conta".
 */

/** items: [{ teamId, label, text, … }] */
function create(items) {
  return { items: items.map((x, key) => ({ ...x, key })), votes: {} };
}

function vote(j, teamId, key, yes) {
  const it = j.items[Number(key)];
  if (!it || it.teamId === teamId) return;
  const v = (j.votes[it.key] = j.votes[it.key] || {});
  v[teamId] = !!yes;
}

function pending(j, teamId) {
  return j.items.filter((it) => it.teamId !== teamId && !(j.votes[it.key] && teamId in j.votes[it.key])).length;
}

const complete = (j, teams) => teams.every((t) => !pending(j, t.id));

function tally(j, key) {
  const all = Object.values(j.votes[key] || {});
  const yes = all.filter(Boolean).length;
  return { yes, no: all.length - yes, ok: yes > all.length - yes };
}

/** O que o telemóvel de uma equipa mostra: as respostas das outras e o seu voto em cada uma. */
function teamView(j, teamId) {
  return j.items
    .filter((it) => it.teamId !== teamId)
    .map((it) => ({ key: it.key, label: it.label, text: it.text, vote: j.votes[it.key] && teamId in j.votes[it.key] ? j.votes[it.key][teamId] : null }));
}

module.exports = { create, vote, pending, complete, tally, teamView };
