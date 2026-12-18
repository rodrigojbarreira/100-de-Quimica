'use strict';
/**
 * 100% de Química — servidor.
 * Sem dependências externas: basta Node.js 18 ou superior.
 *   node server/index.js        (porta 3000 por omissão; PORT=8080 para mudar)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { URL } = require('url');
const util = require('./util');
const { Room } = require('./room');
const QRCode = require('./vendor/qrcode');
const QRErrorCorrectLevel = require('./vendor/qrcode/QRErrorCorrectLevel');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_ROOMS = 500;
const ROOM_IDLE_MS = 6 * 60 * 60 * 1000;

const rooms = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function lanAddress() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [name, list] of Object.entries(nets)) {
    for (const n of list || []) {
      if (n.family !== 'IPv4' || n.internal) continue;
      // preferir redes domésticas típicas
      const score = /^192\.168\./.test(n.address) ? 3 : /^10\./.test(n.address) ? 2 : /^172\.(1[6-9]|2\d|3[01])\./.test(n.address) ? 1 : 0;
      const virtual = /docker|veth|vmnet|virtualbox|vbox|br-|tun|tap|zt|tailscale|wsl/i.test(name) ? -5 : 0;
      candidates.push({ address: n.address, score: score + virtual });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.length ? candidates[0].address : null;
}

function joinBaseFor(req) {
  if (PUBLIC_URL) return PUBLIC_URL;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const hostname = host.replace(/:\d+$/, '');
  if (!host || hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]') {
    const lan = lanAddress();
    if (lan) return `http://${lan}:${PORT}`;
  }
  return `${proto}://${host}`;
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 512 * 1024) {
        reject(new Error('Pedido demasiado grande.'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch (e) {
        reject(new Error('JSON inválido.'));
      }
    });
    req.on('error', reject);
  });
}

function qrSvg(text) {
  const qr = new QRCode(-1, QRErrorCorrectLevel.M);
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const q = 2; // margem
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q},${r + q}h1v1h-1z`;
  }
  const size = n + q * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}

function createRoom() {
  if (rooms.size >= MAX_ROOMS) cleanup(true);
  let code;
  do code = util.roomCode(4);
  while (rooms.has(code));
  const room = new Room(code);
  rooms.set(code, room);
  return room;
}

function cleanup(force) {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const idle = now - room.touched;
    if ((!room.clients.size && idle > ROOM_IDLE_MS) || (force && !room.clients.size && idle > 10 * 60 * 1000)) {
      room.destroy();
      rooms.delete(code);
    }
  }
}
setInterval(cleanup, 10 * 60 * 1000).unref();

// ---------- Ficheiros estáticos ----------

function serveFile(res, file, cacheSeconds = 0) {
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Não encontrado', 'text/plain; charset=utf-8');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': cacheSeconds ? `public, max-age=${cacheSeconds}` : 'no-cache',
    });
    res.end(data);
  });
}

function serveStatic(req, res, pathname) {
  const pages = {
    '/': 'index.html',
    '/tv': 'tv.html',
    '/jogar': 'play.html',
  };
  if (pages[pathname]) return serveFile(res, path.join(PUBLIC_DIR, pages[pathname]));
  if (/^\/tv\/[A-Za-z]{4}$/.test(pathname) || /^\/comando\/[A-Za-z]{4}$/.test(pathname)) return serveFile(res, path.join(PUBLIC_DIR, 'tv.html'));
  if (/^\/j\/[A-Za-z]{4}$/.test(pathname)) return serveFile(res, path.join(PUBLIC_DIR, 'play.html'));
  const safe = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = path.join(PUBLIC_DIR, safe);
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'Proibido', 'text/plain; charset=utf-8');
  const cache = /\/icons\//.test(pathname) ? 86400 : 0;
  serveFile(res, file, cache);
}

// ---------- API ----------

function roleFor(room, token) {
  if (!token) return { role: 'screen' };
  if (token === room.hostToken) return { role: 'host' };
  const team = room.teamByToken(token);
  if (team) return { role: 'team', team };
  return null;
}

function openStream(req, res, room, url) {
  const who = roleFor(room, url.searchParams.get('token'));
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 2000\n\n');
  if (!who) {
    res.write('event: invalid\ndata: {}\n\n');
    return res.end();
  }
  if (who.role === 'host') room.joinBase = joinBaseFor(req);
  if (!room.joinBase) room.joinBase = joinBaseFor(req);
  const client = { res, role: who.role, teamId: who.team ? who.team.id : null, aids: [] };
  room.attach(client);
  const ping = setInterval(() => res.write(`: ping ${Date.now()}\n\n`), 15000);
  req.on('close', () => {
    clearInterval(ping);
    room.detach(client);
  });
}

const recentAids = new Map(); // evita ações repetidas quando a rede reenvia pedidos

function seenAid(token, aid) {
  if (!aid) return false;
  const key = token + ':' + aid;
  if (recentAids.has(key)) return true;
  recentAids.set(key, Date.now());
  if (recentAids.size > 5000) {
    const cut = Date.now() - 60000;
    for (const [k, t] of recentAids) if (t < cut) recentAids.delete(k);
  }
  return false;
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]

  if (parts[1] === 'qr' && req.method === 'GET') {
    const text = (url.searchParams.get('d') || '').slice(0, 400);
    if (!text) return send(res, 400, { error: 'Falta o texto.' });
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' });
    return res.end(qrSvg(text));
  }

  if (parts[1] === 'health') return send(res, 200, { ok: true, rooms: rooms.size });

  if (parts[1] !== 'rooms') return send(res, 404, { error: 'Não encontrado.' });

  if (parts.length === 2 && req.method === 'POST') {
    const body = await readBody(req).catch(() => ({}));
    const room = createRoom();
    room.joinBase = joinBaseFor(req);
    if (body.noTv === true) room.settings.noTv = true;
    room.importSeen(body.seen);
    return send(res, 200, { code: room.code, hostToken: room.hostToken });
  }

  const code = String(parts[2] || '').toUpperCase();
  const room = rooms.get(code);
  if (!room) return send(res, 404, { error: 'Sala não encontrada. Confirma o código.' });

  const action = parts[3];

  if (!action && req.method === 'GET') {
    return send(res, 200, { code: room.code, phase: room.phase, teams: room.teams.length });
  }

  if (action === 'stream' && req.method === 'GET') return openStream(req, res, room, url);

  if (action === 'drawing' && req.method === 'GET') {
    const did = decodeURIComponent(parts.slice(4).join('/'));
    const d = room.drawings.get(did);
    return send(res, 200, d ? { seq: d.seq, strokes: d.strokes } : { seq: 0, strokes: [] });
  }

  if (action === 'photo' && req.method === 'GET') {
    const t = room.teamById(parts[4]);
    if (!t || !t.photo) return send(res, 404, { error: 'Esta equipa não tem foto.' });
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    return res.end(t.photo.data);
  }

  if (action === 'photo' && req.method === 'POST') {
    const body = await readBody(req);
    const t = room.teamByToken(body.token);
    if (!t) return send(res, 403, { error: 'Sem autorização.' });
    try {
      room.setPhoto(t, body.photo);
    } catch (e) {
      return send(res, 400, { error: e.message });
    }
    return send(res, 200, { ok: true });
  }

  if (action === 'join' && req.method === 'POST') {
    const body = await readBody(req);
    if (body.token) {
      const t = room.teamByToken(body.token);
      if (t) return send(res, 200, { teamId: t.id, token: t.token, name: t.name });
    }
    try {
      const team = room.addTeam(body.name, body.players);
      return send(res, 200, { teamId: team.id, token: team.token, name: team.name });
    } catch (e) {
      return send(res, 400, { error: e.message });
    }
  }

  if (action === 'action' && req.method === 'POST') {
    const body = await readBody(req);
    const who = roleFor(room, body.token);
    if (!who || who.role === 'screen') return send(res, 403, { error: 'Sem autorização.' });
    if (seenAid(body.token, body.aid)) return send(res, 200, { ok: true, dup: true });
    try {
      if (who.role === 'host') room.hostAction(String(body.type || ''), body.payload || {});
      else room.teamAction(who.team, String(body.type || ''), body.payload || {});
    } catch (e) {
      return send(res, 400, { error: e.message });
    }
    return send(res, 200, { ok: true });
  }

  return send(res, 404, { error: 'Não encontrado.' });
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://x');
  } catch (_) {
    return send(res, 400, 'Pedido inválido', 'text/plain');
  }
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Método não permitido', 'text/plain');
    serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error('[pedido]', e);
    if (!res.headersSent) send(res, 500, { error: 'Erro no servidor.' });
  }
});

server.keepAliveTimeout = 65000;

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const lan = lanAddress();
    console.log('\n  🎄  100% de Química está a correr!\n');
    console.log(`  Neste computador:   http://localhost:${PORT}`);
    if (lan) console.log(`  Na rede de casa:    http://${lan}:${PORT}`);
    if (PUBLIC_URL) console.log(`  Endereço público:   ${PUBLIC_URL}`);
    console.log('\n  Abre o endereço no browser do computador ligado à TV e carrega em "Criar jogo".');
    console.log('  Os telemóveis entram lendo o QR Code que aparece no ecrã.\n');
  });
}

module.exports = { server, rooms };
