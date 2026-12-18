'use strict';
/**
 * Registo de minijogos. Cada ficheiro desta pasta exporta um minijogo (ou uma lista deles)
 * com esta forma:
 *
 * {
 *   id, name, icon, category, description, rules: [..], minTeams,
 *   hidden?: true                       // não aparece na lista do anfitrião
 *   chemistry?: true                    // conta para a percentagem de química e vale 1,5 vezes mais
 *   needsTv?: true                      // precisa de um ecrã partilhado (saltado no modo sem TV)
 *   options: [{ key, label, min, max, step, default }],
 *   start(ctx, opts) -> state           // arranca o jogo e devolve o estado
 *   screen(state, ctx) -> view          // o que a TV mostra (tem de incluir "key")
 *   team(state, ctx, team) -> view      // o que o telemóvel da equipa mostra (tem de incluir "key")
 *   onTeam(state, ctx, team, type, payload)
 *   onHost(state, ctx, type, payload)   // 'next' e ações específicas
 *   canDraw(state, ctx, team, did)      // autoriza desenho no quadro "did"
 * }
 *
 * Para criar um minijogo novo basta acrescentar aqui um ficheiro e o respetivo
 * desenhador em public/js/games/<id>.js. Nada mais precisa de mudar.
 */
const fs = require('fs');
const path = require('path');

const registry = new Map();

for (const file of fs.readdirSync(__dirname).sort()) {
  if (file === 'index.js' || !file.endsWith('.js')) continue;
  const mod = require(path.join(__dirname, file));
  for (const def of Array.isArray(mod) ? mod : [mod]) {
    if (!def || !def.id) continue;
    if (registry.has(def.id)) throw new Error('Minijogo repetido: ' + def.id);
    registry.set(def.id, def);
  }
}

function get(id) {
  return registry.get(id) || null;
}

function catalog() {
  return [...registry.values()]
    .filter((d) => !d.hidden)
    .map((d) => ({
      id: d.id,
      name: d.name,
      icon: d.icon,
      category: d.category,
      description: d.description,
      minTeams: d.minTeams || 1,
      needsTv: !!d.needsTv,
      chemistry: !!d.chemistry,
      options: d.options || [],
    }));
}

module.exports = { get, catalog, registry };
