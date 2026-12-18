'use strict';
const util = require('./util');
const content = require('./content');
const games = require('./games');

const TEAM_COLORS = ['#e63946', '#2a9d8f', '#f4a261', '#4895ef', '#9b5de5', '#06d6a0', '#ff70a6', '#ffd166', '#00b4d8', '#a1887f'];
const MAX_TEAMS = 10;
const INTRO_SECONDS = 15;
const STANDINGS_SECONDS = 30;

/** Cada jogo vale no máximo isto, dividido em partes iguais pelas perguntas, turnos ou rondas. */
const DEFAULT_GAME_POINTS = 100;
/** Os jogos que dependem do entendimento da dupla (chemistry) valem mais do que os outros. */
const CHEMISTRY_WEIGHT = 1.5;

/** Modos de jogo pré-definidos. */
const MODES = {
  rapido: {
    label: 'Jogo rápido',
    hint: 'cerca de 15 minutos',
    plan: [
      { id: 'quiz', opts: { count: 5, time: 20 } },
      { id: 'dupla', opts: { count: 4 } },
      { id: 'mimica', opts: { turns: 2, time: 45 } },
      { id: 'pictionary', opts: { rounds: 2, time: 60 } },
    ],
  },
  completo: {
    label: 'Jogo completo',
    hint: 'cerca de 40 a 55 minutos',
    plan: [
      { id: 'quiz', opts: { count: 10, time: 20 } },
      { id: 'dupla', opts: { count: 5 } },
      { id: 'mimica', opts: { turns: 2, time: 60 } },
      { id: 'sintonia', opts: { count: 4 } },
      { id: 'categorias', opts: { rounds: 2, count: 5, time: 90 } },
      { id: 'pictionary', opts: { rounds: 2, time: 70 } },
      { id: 'tabu', opts: { turns: 2, time: 60 } },
      { id: 'nostalgia', opts: { count: 3 } },
      { id: 'mestre', opts: { rounds: 2, time: 90 } },
      { id: 'gartic', opts: { drawTime: 60, writeTime: 35 } },
    ],
  },
};

const MAX_PHOTO_BYTES = 300 * 1024;

class Room {
  constructor(code, onEmpty) {
    this.code = code;
    this.hostToken = util.token();
    this.created = Date.now();
    this.touched = Date.now();
    this.onEmpty = onEmpty;
    this.settings = {
      mode: 'rapido',
      random: false,
      noTv: false, // modo só com telemóveis: cada telemóvel mostra o ecrã principal
      theme: 'natal',
      custom: MODES.rapido.plan.map((p) => ({ id: p.id, opts: { ...p.opts } })),
      gamePoints: DEFAULT_GAME_POINTS,
    };
    this.teams = [];
    this.phase = 'lobby'; // lobby | game | standings | final
    this.plan = [];
    this.planIndex = -1;
    this.game = null;
    this.log = [];
    this.snapshots = [];
    this.clients = new Set();
    this.timer = null; // { deadline, cb, handle }
    this.paused = false;
    this.pausedRemaining = 0;
    this.used = {}; // banco -> Map(id -> ordem em que saiu)
    this._useSeq = 0;
    this.chem = {}; // percentagem de química: pontos ganhos e possíveis por equipa
    this.drawings = new Map();
    this.notice = null;
    this.tiebreakDone = false;
    this.lastStandings = null;
    this.joinBase = '';
    this._pending = false;
    this._gameUid = 0;
  }

  // ---------- Equipas ----------

  addTeam(name, players) {
    if (this.teams.length >= MAX_TEAMS) throw new Error('A sala já está cheia (máximo de 10 equipas).');
    name = util.cleanText(name, 24) || 'Equipa ' + (this.teams.length + 1);
    if (this.teams.some((t) => t.name.toLowerCase() === name.toLowerCase())) name = name + ' ' + (this.teams.length + 1);
    const p = (players || []).map((x) => util.cleanText(x, 16));
    const team = {
      id: util.shortId(),
      token: util.token(),
      name,
      players: [p[0] || 'Jogador 1', p[1] || 'Jogador 2'],
      color: TEAM_COLORS.find((c) => !this.teams.some((t) => t.color === c)) || TEAM_COLORS[this.teams.length % TEAM_COLORS.length],
      score: 0,
      conns: 0,
      joinedAt: Date.now(),
    };
    this.teams.push(team);
    this.broadcast();
    return team;
  }

  teamById(id) {
    return this.teams.find((t) => t.id === id) || null;
  }

  teamByToken(token) {
    return token ? this.teams.find((t) => t.token === token) || null : null;
  }

  ranked() {
    const list = this.teams.slice().sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);
    let rank = 0;
    let prev = null;
    list.forEach((t, i) => {
      if (prev === null || t.score !== prev) rank = i + 1;
      prev = t.score;
      t._rank = rank;
    });
    return list;
  }

  publicTeam(t) {
    return {
      id: t.id,
      name: t.name,
      players: t.players,
      color: t.color,
      score: t.score,
      connected: t.conns > 0,
      rank: t._rank || 1,
      // o "v" muda com cada foto nova, para os ecrãs não mostrarem a antiga
      photo: t.photo ? `/api/rooms/${this.code}/photo/${t.id}?v=${t.photo.v}` : null,
    };
  }

  /** Guarda a foto da equipa (JPEG em data URL, já reduzida pelo telemóvel) ou remove-a (null). Só em memória. */
  setPhoto(team, dataUrl) {
    if (dataUrl == null) team.photo = null;
    else {
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(String(dataUrl));
      const data = m ? Buffer.from(m[1], 'base64') : null;
      if (!data || data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) throw new Error('Essa foto não é válida.');
      if (data.length > MAX_PHOTO_BYTES) throw new Error('A foto é demasiado grande.');
      team.photo = { v: util.shortId(), data };
    }
    this.broadcast();
  }

  // ---------- Pontuação ----------

  /** Pontos máximos de um jogo. */
  maxPoints(def) {
    return Math.round(this.settings.gamePoints * (def.chemistry ? CHEMISTRY_WEIGHT : 1));
  }

  award(teamId, pts, reason) {
    const t = this.teamById(teamId);
    pts = Math.round(Number(pts) || 0);
    if (!t || !pts) return;
    t.score += pts;
    this.log.push({ teamId, pts, reason: reason || '', game: this.planIndex, t: Date.now() });
    if (this.game) this.game.gained[teamId] = (this.game.gained[teamId] || 0) + pts;
    this.broadcast();
  }

  snapshot(label) {
    const scores = {};
    for (const t of this.teams) scores[t.id] = t.score;
    this.snapshots.push({ label, scores });
  }

  // ---------- Conteúdos ----------

  pick(bank, n, filter, spread) {
    const list = content[bank] || [];
    return this.pickFrom(bank, filter ? list.filter(filter) : list, n, spread);
  }

  /**
   * Sorteia n entradas de uma lista. Primeiro saem as que este grupo nunca viu; quando faltam,
   * voltam as que saíram há mais tempo. "spread" (ex.: 'cat') evita repetir muito o mesmo valor.
   */
  pickFrom(bank, list, n, spread) {
    const used = (this.used[bank] = this.used[bank] || new Map());
    let pool = util.shuffle(list.filter((x) => !used.has(x.id)));
    if (pool.length < n) {
      const missing = n - pool.length;
      const oldest = list.filter((x) => used.has(x.id)).sort((a, b) => used.get(a.id) - used.get(b.id));
      pool = pool.concat(util.shuffle(oldest.slice(0, missing * 2)).slice(0, missing));
    }
    let chosen = [];
    if (spread) {
      const count = {};
      while (chosen.length < n && pool.length) {
        let best = 0;
        for (let i = 1; i < pool.length; i++) if ((count[pool[i][spread]] || 0) < (count[pool[best][spread]] || 0)) best = i;
        const [x] = pool.splice(best, 1);
        count[x[spread]] = (count[x[spread]] || 0) + 1;
        chosen.push(x);
      }
    } else chosen = pool.slice(0, n);
    for (const x of chosen) used.set(x.id, ++this._useSeq);
    return chosen;
  }

  /** O que já saiu, do mais antigo para o mais recente (o browser do anfitrião guarda-o entre noites). */
  exportSeen() {
    const out = {};
    for (const [bank, used] of Object.entries(this.used)) out[bank] = [...used].sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    return out;
  }

  importSeen(seen) {
    if (!seen || typeof seen !== 'object') return;
    for (const bank of [...Object.keys(content), 'nostalgia']) {
      if (!Array.isArray(seen[bank])) continue;
      const used = (this.used[bank] = new Map());
      for (const id of seen[bank].slice(-2000)) if (typeof id === 'string' && id.length <= 60) used.set(id, ++this._useSeq);
    }
  }

  // ---------- Temporizador (com pausa) ----------

  setTimer(ms, cb) {
    this.clearTimer();
    this.timer = { deadline: Date.now() + ms, cb, handle: null };
    if (this.paused) {
      this.pausedRemaining = ms;
      return;
    }
    this._arm();
  }

  _arm() {
    const tm = this.timer;
    if (!tm) return;
    tm.handle = setTimeout(() => {
      if (this.timer !== tm) return;
      this.timer = null;
      try {
        tm.cb();
      } catch (e) {
        console.error('[timer]', e);
      }
      this.broadcast();
    }, Math.max(0, tm.deadline - Date.now()));
  }

  clearTimer() {
    if (this.timer && this.timer.handle) clearTimeout(this.timer.handle);
    this.timer = null;
  }

  pause() {
    if (this.paused) return;
    this.paused = true;
    if (this.timer) {
      clearTimeout(this.timer.handle);
      this.pausedRemaining = Math.max(0, this.timer.deadline - Date.now());
    }
    this.broadcast();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (this.timer) {
      this.timer.deadline = Date.now() + this.pausedRemaining;
      this._arm();
    }
    this.broadcast();
  }

  deadline() {
    if (!this.timer || this.paused) return null;
    return this.timer.deadline;
  }

  // ---------- Desenhos ----------

  getDrawing(did) {
    let d = this.drawings.get(did);
    if (!d) {
      d = { strokes: [], seq: 0, locked: false };
      this.drawings.set(did, d);
    }
    return d;
  }

  applyDraw(did, op) {
    const d = this.getDrawing(did);
    if (d.locked) return false;
    if (op.op === 'seg') {
      const sid = util.cleanText(op.sid, 24);
      const pts = Array.isArray(op.pts) ? op.pts : [];
      const clean = [];
      for (let i = 0; i + 1 < pts.length && clean.length < 4000; i += 2) {
        const x = Number(pts[i]);
        const y = Number(pts[i + 1]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        clean.push(Math.round(util.clamp(x, 0, 1) * 1000) / 1000, Math.round(util.clamp(y, 0, 1) * 1000) / 1000);
      }
      if (!clean.length || !sid) return false;
      let s = d.strokes.find((x) => x.sid === sid);
      if (!s) {
        if (d.strokes.length >= 800) return false;
        const color = /^#[0-9a-fA-F]{6}$/.test(op.c) ? op.c : '#1d1d1d';
        s = { sid, c: color, w: util.clamp(op.w, 0.002, 0.08), pts: [] };
        d.strokes.push(s);
      }
      if (s.pts.length > 8000) return false;
      s.pts.push(...clean);
      op = { op: 'seg', sid, c: s.c, w: s.w, pts: clean };
    } else if (op.op === 'clear') {
      d.strokes = [];
      op = { op: 'clear' };
    } else if (op.op === 'undo') {
      d.strokes.pop();
      op = { op: 'undo' };
    } else return false;
    d.seq++;
    this.sendDraw({ did, seq: d.seq, ...op });
    return true;
  }

  sendDraw(data) {
    const payload = `event: draw\ndata: ${JSON.stringify(data)}\n\n`;
    for (const c of this.clients) {
      if (c.role !== 'team') c.res.write(payload);
    }
  }

  // ---------- Jogo ----------

  buildPlan() {
    const s = this.settings;
    let plan;
    if (s.mode === 'personalizado') plan = s.custom.filter((p) => games.get(p.id));
    else plan = (MODES[s.mode] || MODES.rapido).plan;
    plan = plan.map((p) => ({ id: p.id, opts: { ...p.opts } }));
    if (s.random) {
      // O Telefone estragado funciona melhor como final, por isso fica no fim.
      const last = plan.filter((p) => p.id === 'gartic');
      plan = util.shuffle(plan.filter((p) => p.id !== 'gartic')).concat(last);
    }
    return plan;
  }

  start() {
    if (!this.teams.length) throw new Error('Ainda não há equipas na sala.');
    this.plan = this.buildPlan();
    if (!this.plan.length) throw new Error('Escolhe pelo menos um jogo.');
    for (const t of this.teams) t.score = 0;
    this.log = [];
    this.snapshots = [];
    this.chem = {};
    this.drawings.clear();
    this.tiebreakDone = false;
    this.paused = false;
    this._skipped = [];
    this.snapshot('Início');
    this.planIndex = -1;
    this.nextGame();
  }

  nextGame() {
    this.clearTimer();
    this.planIndex++;
    if (this.planIndex >= this.plan.length) return this.goFinal();
    this.startGame(this.plan[this.planIndex]);
  }

  startGame(item, extra = {}) {
    const def = games.get(item.id);
    const teamIds = extra.teamIds || this.teams.map((t) => t.id);
    // avisos de jogos saltados: ficam visíveis durante o jogo seguinte
    this._skipped = this._skipped || [];
    if (!def || teamIds.length < (def.minTeams || 1)) {
      if (def) this._skipped.push(`"${def.name}" precisa de pelo menos ${def.minTeams} equipas e foi saltado.`);
      return this.nextGame();
    }
    if (def.needsTv && this.settings.noTv) {
      this._skipped.push(`"${def.name}" precisa de um ecrã partilhado e foi saltado.`);
      return this.nextGame();
    }
    const missing = def.unavailable && def.unavailable();
    if (missing) {
      this._skipped.push(`"${def.name}" foi saltado: ${missing}`);
      return this.nextGame();
    }
    this.notice = this._skipped.length ? this._skipped.join(' ') : null;
    this._skipped = [];
    const uid = ++this._gameUid;
    this.game = { uid, def, item, intro: true, state: null, gained: {}, earned: {}, max: 0, teamIds, tiebreak: !!extra.tiebreak };
    this.game.ctx = this.makeCtx(this.game);
    this.phase = 'game';
    this.setTimer(INTRO_SECONDS * 1000, () => this.beginGame(uid));
    this.broadcast();
  }

  beginGame(uid) {
    const g = this.game;
    if (!g || g.uid !== uid || !g.intro) return;
    g.intro = false;
    this.clearTimer();
    const opts = {};
    for (const o of g.def.options || []) opts[o.key] = o.default;
    Object.assign(opts, g.item.opts || {});
    for (const o of g.def.options || []) opts[o.key] = util.clamp(opts[o.key], o.min, o.max);
    try {
      g.state = g.def.start(g.ctx, opts);
    } catch (e) {
      console.error('[jogo]', g.def.id, e);
      this.finishGame();
    }
    this.broadcast();
  }

  makeCtx(game) {
    const room = this;
    const alive = () => room.game === game;
    return {
      get teams() {
        return game.teamIds.map((id) => room.teamById(id)).filter(Boolean);
      },
      get noTv() {
        return !!room.settings.noTv;
      },
      team: (id) => (game.teamIds.includes(id) ? room.teamById(id) : null),
      /** Pontos máximos de cada uma das n partes iguais do jogo (perguntas, turnos, palavras…). */
      share: (n = 1) => {
        const each = Math.max(1, Math.round(room.maxPoints(game.def) / n));
        game.max = each * n;
        return each;
      },
      award: (teamId, pts, reason) => {
        if (!alive()) return;
        game.earned[teamId] = (game.earned[teamId] || 0) + pts;
        room.award(teamId, pts, reason || game.def.name);
      },
      setTimer: (sec, cb) => alive() && room.setTimer(sec * 1000, () => alive() && cb()),
      clearTimer: () => alive() && room.clearTimer(),
      deadline: () => room.deadline(),
      remaining: () => {
        if (room.paused) return room.pausedRemaining;
        return room.timer ? Math.max(0, room.timer.deadline - Date.now()) : 0;
      },
      update: () => room.broadcast(),
      finish: () => alive() && room.finishGame(),
      pick: (bank, n, filter, spread) => room.pick(bank, n, filter, spread),
      pickFrom: (bank, list, n) => room.pickFrom(bank, list, n),
      drawing: (did) => room.getDrawing(did),
      lockDrawing: (did) => {
        room.getDrawing(did).locked = true;
      },
      drawingSize: (did) => room.getDrawing(did).strokes.length,
    };
  }

  /** Soma o jogo à percentagem de química (jogos saltados a meio não contam). */
  addChemistry(g) {
    if (g.tiebreak || !g.max) return;
    for (const id of g.teamIds) {
      const c = (this.chem[id] = this.chem[id] || { got: 0, max: 0, allGot: 0, allMax: 0 });
      const got = util.clamp(g.earned[id] || 0, 0, g.max);
      c.allGot += got;
      c.allMax += g.max;
      if (g.def.chemistry) {
        c.got += got;
        c.max += g.max;
      }
    }
  }

  /** 0 a 100, ou null se ainda não acabou nenhum jogo. Conta os jogos de cumplicidade; sem nenhum, conta todos. */
  chemistryOf(teamId) {
    const c = this.chem[teamId];
    if (!c || !c.allMax) return null;
    return Math.round(c.max ? (100 * c.got) / c.max : (100 * c.allGot) / c.allMax);
  }

  finishGame(skipped) {
    const g = this.game;
    if (!g) return;
    this.clearTimer();
    if (!skipped) this.addChemistry(g);
    for (const [did, d] of this.drawings) if (did.startsWith(g.def.id)) d.locked = true;
    const prevRanks = {};
    for (const t of this.ranked()) prevRanks[t.id] = t._rank;
    if (g.tiebreak) {
      this.game = null;
      return this.showFinal();
    }
    this.snapshot(g.def.name);
    const before = this.snapshots[this.snapshots.length - 2] || { scores: {} };
    const prevOrder = this.teams.slice().sort((a, b) => (before.scores[b.id] || 0) - (before.scores[a.id] || 0));
    const prevRank = {};
    let r = 0;
    let prev = null;
    prevOrder.forEach((t, i) => {
      const s = before.scores[t.id] || 0;
      if (prev === null || s !== prev) r = i + 1;
      prev = s;
      prevRank[t.id] = r;
    });
    this.lastStandings = { gameName: g.def.name, icon: g.def.icon, gained: { ...g.gained }, prevRank };
    this.game = null;
    this.phase = 'standings';
    const isLast = this.planIndex >= this.plan.length - 1;
    this.setTimer(STANDINGS_SECONDS * 1000, () => (isLast ? this.goFinal() : this.nextGame()));
    this.broadcast();
  }

  goFinal() {
    this.clearTimer();
    if (this.game) {
      // terminar o jogo em curso sem passar pela classificação
      this.snapshot(this.game.def.name);
      this.game = null;
    }
    const ranked = this.ranked();
    const top = ranked.filter((t) => t._rank === 1);
    if (!this.tiebreakDone && top.length >= 2 && ranked.length >= 2) {
      this.tiebreakDone = true;
      return this.startGame({ id: 'desempate', opts: {} }, { teamIds: top.map((t) => t.id), tiebreak: true });
    }
    this.showFinal();
  }

  showFinal() {
    this.clearTimer();
    this.phase = 'final';
    this.broadcast();
  }

  resetToLobby() {
    this.clearTimer();
    this.phase = 'lobby';
    this.game = null;
    this.plan = [];
    this.planIndex = -1;
    this.paused = false;
    for (const t of this.teams) t.score = 0;
    this.log = [];
    this.snapshots = [];
    this.chem = {};
    this.drawings.clear();
    this.lastStandings = null;
    this.broadcast();
  }

  // ---------- Ações ----------

  hostAction(type, p = {}) {
    switch (type) {
      case 'settings': {
        const s = this.settings;
        if (p.theme && /^[a-z0-9-]{2,20}$/.test(p.theme)) s.theme = p.theme;
        if (this.phase === 'lobby') {
          if (p.mode && (MODES[p.mode] || p.mode === 'personalizado')) {
            if (p.mode === 'personalizado' && s.mode !== 'personalizado' && MODES[s.mode]) {
              s.custom = MODES[s.mode].plan.map((x) => ({ id: x.id, opts: { ...x.opts } }));
            }
            s.mode = p.mode;
          }
          if (typeof p.random === 'boolean') s.random = p.random;
          if (typeof p.noTv === 'boolean') s.noTv = p.noTv;
          if (Array.isArray(p.custom)) {
            s.custom = p.custom
              .filter((x) => x && games.get(x.id) && !games.get(x.id).hidden)
              .slice(0, 20)
              .map((x) => {
                const def = games.get(x.id);
                const opts = {};
                for (const o of def.options || []) {
                  const v = x.opts && x.opts[o.key] != null ? x.opts[o.key] : o.default;
                  opts[o.key] = util.clamp(v, o.min, o.max);
                }
                return { id: x.id, opts };
              });
          }
        }
        if (p.gamePoints != null && this.phase === 'lobby') s.gamePoints = util.clamp(Math.round(p.gamePoints), 20, 1000);
        break;
      }
      case 'start':
        if (this.phase !== 'lobby') return;
        this.start();
        break;
      case 'next':
        if (this.phase === 'game' && this.game) {
          if (this.game.intro) this.beginGame(this.game.uid);
          else if (this.game.def.onHost) this.game.def.onHost(this.game.state, this.game.ctx, 'next', p);
        } else if (this.phase === 'standings') {
          if (this.planIndex >= this.plan.length - 1) this.goFinal();
          else this.nextGame();
        }
        break;
      case 'game':
        if (this.phase === 'game' && this.game && !this.game.intro && this.game.def.onHost) {
          this.game.def.onHost(this.game.state, this.game.ctx, util.cleanText(p.type, 30), p.payload || {});
        }
        break;
      case 'pause':
        this.pause();
        break;
      case 'resume':
        this.resume();
        break;
      case 'skip':
        if (this.phase === 'game' && this.game) {
          if (this.game.tiebreak) this.showFinal();
          else this.finishGame(true);
        }
        break;
      case 'adjust': {
        const pts = util.clamp(p.pts, -500, 500);
        this.award(p.teamId, pts, 'Ajuste do anfitrião');
        break;
      }
      case 'kick': {
        const t = this.teamById(p.teamId);
        if (!t) return;
        this.teams = this.teams.filter((x) => x !== t);
        for (const c of this.clients) {
          if (c.teamId === t.id) {
            c.res.write(`event: kicked\ndata: {}\n\n`);
            c.res.end();
          }
        }
        break;
      }
      case 'end':
        if (this.phase === 'game' || this.phase === 'standings') this.goFinal();
        break;
      case 'reset':
        this.resetToLobby();
        break;
      default:
        return;
    }
    this.broadcast();
  }

  teamAction(team, type, p = {}) {
    if (type === 'rename') {
      if (this.phase !== 'lobby') return;
      const name = util.cleanText(p.name, 24);
      if (name && !this.teams.some((t) => t !== team && t.name.toLowerCase() === name.toLowerCase())) team.name = name;
      if (Array.isArray(p.players)) {
        team.players = [util.cleanText(p.players[0], 16) || team.players[0], util.cleanText(p.players[1], 16) || team.players[1]];
      }
      this.broadcast();
      return;
    }
    const g = this.game;
    if (this.phase !== 'game' || !g || g.intro || !g.state || this.paused) return;
    if (!g.teamIds.includes(team.id)) return;
    if (type === 'draw') {
      const did = util.cleanText(p.did, 60);
      if (g.def.canDraw && g.def.canDraw(g.state, g.ctx, team, did)) this.applyDraw(did, p);
      return;
    }
    if (g.def.onTeam) g.def.onTeam(g.state, g.ctx, team, type, p);
    this.broadcast();
  }

  // ---------- Vistas ----------

  baseView() {
    return {
      code: this.code,
      phase: this.phase,
      paused: this.paused,
      pausedRemaining: this.paused ? this.pausedRemaining : 0,
      theme: this.settings.theme,
      noTv: !!this.settings.noTv,
      plan: this.plan.map((p) => {
        const d = games.get(p.id);
        return { id: p.id, name: d ? d.name : p.id, icon: d ? d.icon : '🎲' };
      }),
      planIndex: this.planIndex,
      notice: this.notice,
    };
  }

  gameHeader(g) {
    return {
      id: g.def.id,
      name: g.def.name,
      icon: g.def.icon,
      category: g.def.category,
      description: g.def.description,
      rules: g.def.rules || [],
      intro: g.intro,
      tiebreak: g.tiebreak,
      points: g.tiebreak ? null : this.maxPoints(g.def),
      deadline: this.deadline(),
      gained: g.gained,
    };
  }

  standingsView() {
    const ls = this.lastStandings || { gained: {}, prevRank: {} };
    return {
      gameName: ls.gameName,
      icon: ls.icon,
      deadline: this.deadline(),
      isLast: this.planIndex >= this.plan.length - 1,
      list: this.ranked().map((t) => ({ ...this.publicTeam(t), gained: ls.gained[t.id] || 0, prevRank: ls.prevRank[t.id] || t._rank })),
    };
  }

  finalView() {
    const ranked = this.ranked();
    const perGame = this.snapshots.slice(1).map((s, i) => {
      const prev = this.snapshots[i].scores;
      const pts = {};
      for (const t of this.teams) pts[t.id] = (s.scores[t.id] || 0) - (prev[t.id] || 0);
      return { label: s.label, pts };
    });
    return {
      list: ranked.map((t) => ({ ...this.publicTeam(t), chemistry: this.chemistryOf(t.id) })),
      snapshots: this.snapshots,
      perGame,
    };
  }

  screenView() {
    const ranked = this.ranked();
    const v = this.baseView();
    v.teams = ranked.map((t) => this.publicTeam(t));
    v.joinBase = this.joinBase;
    if (this.phase === 'lobby') {
      v.settings = this.settings;
      v.modes = Object.fromEntries(Object.entries(MODES).map(([k, m]) => [k, { label: m.label, hint: m.hint, plan: m.plan }]));
      v.catalog = games.catalog();
    } else {
      v.settings = { theme: this.settings.theme, mode: this.settings.mode };
    }
    if (this.phase === 'game' && this.game) {
      const g = this.game;
      v.game = this.gameHeader(g);
      v.game.teamIds = g.teamIds;
      if (!g.intro && g.state) v.game.view = g.def.screen(g.state, g.ctx);
    }
    if (this.phase === 'standings') v.standings = this.standingsView();
    if (this.phase === 'final') v.final = this.finalView();
    if (this.phase === 'standings' || this.phase === 'final') v.seen = this.exportSeen();
    return v;
  }

  teamView(team) {
    this.ranked();
    const v = this.baseView();
    v.me = { ...this.publicTeam(team), token: undefined };
    v.teamCount = this.teams.length;
    if (this.phase === 'game' && this.game) {
      const g = this.game;
      v.game = this.gameHeader(g);
      v.game.playing = g.teamIds.includes(team.id);
      if (!g.intro && g.state && v.game.playing) v.game.view = g.def.team(g.state, g.ctx, team);
    }
    if (this.phase === 'standings') {
      const s = this.standingsView();
      v.standings = { gameName: s.gameName, icon: s.icon, isLast: s.isLast, deadline: s.deadline, me: s.list.find((x) => x.id === team.id), total: s.list.length };
    }
    if (this.phase === 'final') {
      const list = this.ranked().map((t) => ({ ...this.publicTeam(t), chemistry: this.chemistryOf(t.id) }));
      v.final = { me: list.find((x) => x.id === team.id), winner: list[0], total: list.length };
    }
    return v;
  }

  // ---------- Ligações em tempo real ----------

  broadcast() {
    if (this._pending) return;
    this._pending = true;
    setImmediate(() => {
      this._pending = false;
      this.flush();
    });
  }

  flush() {
    this.touched = Date.now();
    const now = Date.now();
    let screen = null;
    for (const c of this.clients) {
      let view;
      try {
        if (c.role === 'team') {
          const t = this.teamById(c.teamId);
          if (!t) continue;
          view = this.teamView(t);
        } else {
          screen = screen || this.screenView();
          view = screen;
        }
      } catch (e) {
        console.error('[vista]', e);
        continue;
      }
      c.res.write(`event: state\ndata: ${JSON.stringify({ now, role: c.role, view })}\n\n`);
    }
  }

  attach(client) {
    this.clients.add(client);
    if (client.role === 'team') {
      const t = this.teamById(client.teamId);
      if (t) t.conns++;
    }
    this.broadcast();
  }

  detach(client) {
    if (!this.clients.delete(client)) return;
    if (client.role === 'team') {
      const t = this.teamById(client.teamId);
      if (t) t.conns = Math.max(0, t.conns - 1);
    }
    this.touched = Date.now();
    this.broadcast();
  }

  destroy() {
    this.clearTimer();
    for (const c of this.clients) {
      try {
        c.res.end();
      } catch (_) {}
    }
    this.clients.clear();
  }
}

module.exports = { Room, MODES, CHEMISTRY_WEIGHT };
