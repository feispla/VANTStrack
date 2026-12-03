/* =========================================================================
   VANTS Community Backend — Zero-Dependency Node HTTP + SSE Real-Time Server
   Persists users, channels, messages, reactions, DMs, and tournaments in JSON.
   ========================================================================= */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8766;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function seedDb() {
  return {
    users: {
      'u_jhoan': { id: 'u_jhoan', handle: 'juxtopposed', tag: '#VANTS', rank: 'Radiante · 2480 RR', role: 'PROPIETARIO', avatar: 'assets/c492c.png', color: '#ff1f3d', status: 'En línea · VANTS HQ' },
    },
    sessions: {},
    tournaments: [
      {
        id: 't_copa_latam',
        title: 'COPA VANTS LATAM · SPLIT 04',
        game: 'VALORANT',
        platform: 'PC',
        prize: '$2,500 USD',
        date: 'Sáb 14 Dic · 19:00 VET',
        format: '5v5 · Eliminación doble',
        slotsMax: 32,
        image: 'assets/hero-arena.jpg',
        teams: ['Kripto Gaming', 'Furia Andina', 'Nexo Esports', 'Pulso Ranked', 'Sombra Tactical', 'Valkiria 5'],
      },
      {
        id: 't_apex_blitz',
        title: 'ARENA BLITZ TRIOS',
        game: 'Apex Legends',
        platform: 'PC / CONSOLA',
        prize: '$1,000 USD',
        date: 'Dom 15 Dic · 18:00 VET',
        format: 'Trios · 6 partidas',
        slotsMax: 20,
        image: 'assets/card-tournament.jpg',
        teams: ['Apex Circuito', 'Órbita Squad', 'Relámpago', 'Zero Ping'],
      },
      {
        id: 't_fn_cup',
        title: 'VANTS ZERO BUILD CUP',
        game: 'Fortnite',
        platform: 'MULTIPLATAFORMA',
        prize: '$750 USD',
        date: 'Vie 20 Dic · 20:00 VET',
        format: 'Duos · Puntos por eliminación',
        slotsMax: 50,
        image: 'assets/bento-hardware.jpg',
        teams: ['Brisa Duo', 'Titanes VE', 'Cúspide'],
      },
    ],
    leaderboard: [
      { pos: 1, player: 'Kripto_Jhoan', team: 'Kripto Gaming', rr: 2640, wr: '68%', tier: 'INMORTAL III', color: '#ff1f3d' },
      { pos: 2, player: 'Valkiria_IGL', team: 'Valkiria 5', rr: 2515, wr: '64%', tier: 'INMORTAL III', color: '#ff1f3d' },
      { pos: 3, player: 'NexoSniper', team: 'Nexo Esports', rr: 2430, wr: '61%', tier: 'INMORTAL II', color: '#5b8cff' },
      { pos: 4, player: 'PulsoZero', team: 'Pulso Ranked', rr: 2390, wr: '59%', tier: 'INMORTAL II', color: '#5b8cff' },
      { pos: 5, player: 'SombraClutch', team: 'Sombra Tactical', rr: 2285, wr: '57%', tier: 'INMORTAL I', color: '#3ddc84' },
      { pos: 6, player: 'FuriaAce', team: 'Furia Andina', rr: 2190, wr: '55%', tier: 'ASCENDENTE III', color: '#af52de' },
    ],
    voiceRooms: {
      'Lobby Ranked #1': ['Valkiria_IGL', 'NexoSniper'],
      'Scrims 5v5': ['PulsoZero', 'SombraClutch', 'FuriaAce'],
      'Sala Capitanes': [],
      'Escenario Finales LATAM': ['Host VANTS'],
    },
    messages: {
      'vants:sala-general': [
        { id: 'm1', author: 'Valkiria_IGL', color: '#ff1f3d', time: '10:30 am', lines: ['¡Qué día para grindear ranked en la sala! 🔥'], reactions: [{ e: '🔥', n: 6, me: false }] },
        { id: 'm2', author: 'PulsoZero', color: '#c342c8', time: '10:32 am', lines: ['QUEDARSE EN CASA Y GANAR LA COPA VANTS, OBVIO'], reactions: [{ e: '🏆', n: 9, me: true }] },
        { id: 'm3', author: 'NexoSniper', color: '#5b8cff', time: '10:33 am', lines: ['Ya abrieron inscripciones para el Split 04 de VALORANT ($2,500 USD). ¿Quién arma roster hoy?'], reactions: [{ e: '🎯', n: 5, me: false }] },
        { id: 'm4', author: 'SombraClutch', color: '#d97c38', time: '10:34 am', lines: ['ey @PulsoZero te necesitamos de duelista en Scrims 5v5, llevamos 4 victorias seguidas.'], reactions: [] },
        {
          id: 'm5', author: 'PulsoZero', color: '#c342c8', time: '10:35 am',
          replyTo: { author: '@SombraClutch', color: '#d97c38', text: 'ey @PulsoZero te necesitamos de duelista en Scrims 5v5, llevamos 4 victorias...' },
          lines: ['Entro en 2 minutos', 'Voy calentando aim en la sala de voz', 'Hoy subimos al Top 3 del ranking'],
          reactions: [{ e: '💀', n: 4, me: false }, { e: '🚀', n: 7, me: false }],
        },
        { id: 'm6', author: 'Host VANTS', color: '#3ddc84', time: '10:38 am', lines: ['Recuerden revisar la pestaña 🏆 Torneos & Ranked en la barra izquierda para inscribir su equipo con 1 clic.'], reactions: [{ e: '✅', n: 8, me: false }] },
      ],
      'vants:torneos-activos': [
        {
          id: 'mt1', author: 'Host VANTS', color: '#ff1f3d', time: '09:00 am',
          lines: ['Inscripciones abiertas para el circuito oficial de diciembre. Haz clic en inscribir equipo para reservar tu cupo en el bracket:'],
          tournamentId: 't_copa_latam',
          reactions: [{ e: '🏆', n: 14, me: false }],
        },
        {
          id: 'mt2', author: 'Host VANTS', color: '#5b8cff', time: '09:15 am',
          lines: ['También arrancamos este domingo con Arena Blitz Trios de Apex Legends:'],
          tournamentId: 't_apex_blitz',
          reactions: [{ e: '🔥', n: 8, me: false }],
        },
      ],
      'vants:anuncios-circuito': [
        { id: 'ma1', author: 'VANTS Staff', color: '#ff1f3d', time: 'Ayer', lines: ['Nuevo cliente comunitario VANTS conectado en tiempo real: chat persistente, salas de voz, tabla Ranked LATAM y registro instantáneo de equipos.'], reactions: [{ e: '🔥', n: 22, me: true }] },
      ],
      'vants:buscar-equipo-lfg': [
        { id: 'ml1', author: 'FuriaAce', color: '#af52de', time: '11:05 am', lines: ['[LFG] Buscamos 1 controlador/centinela Inmortal+ para practicar scrims hoy a las 20:00 VET. Manden DM o únanse a Lobby Ranked #1.'], reactions: [{ e: '👀', n: 3, me: false }] },
      ],
    },
    dms: {
      'silly': [
        { id: 'dm1', author: 'silly', avatar: 'assets/36684.png', time: '10:12 am', lines: ['¿Viste el nuevo cliente comunitario de VANTS con el diseño de Discord Redesign?'] },
        { id: 'dm2', author: 'juxtopposed', avatar: 'assets/c492c.png', time: '10:14 am', lines: ['¡Brutal! Ahora tiene chat en tiempo real con servidor propio, torneos y ranking LATAM.'] },
      ],
      'valkiria': [
        { id: 'dm3', author: 'Valkiria_IGL', color: '#ff1f3d', time: '09:45 am', lines: ['¿Listo para el scrim de las 8pm? Te guardé puesto en el equipo.'] },
      ],
    },
  };
}

function loadDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const initial = seedDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    const initial = seedDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function defaultGames() {
  return [
    {
      id: 'g_valorant', title: 'VALORANT', genre: 'SHOOTER', serverId: 'valorant',
      logo: 'assets/4cea5.png', cover: 'assets/hero-arena.jpg',
      version: 'v9.11 · Episodio 9', status: 'installed', sizeGb: 42.4, hours: 318.5,
      ping: '24 ms · Caracas / Miami', serverHealth: 'OPERATIVO',
      patchNotes: 'Ajuste de mapas competitivos, balance de centinelas y mejoras de tickrate 128Hz para torneos VANTS.',
    },
    {
      id: 'g_apex', title: 'Apex Legends', genre: 'SHOOTER', serverId: 'apex',
      logo: 'assets/5e537.png', cover: 'assets/card-tournament.jpg',
      version: 'v23.1 · Parche 1.4 GB', status: 'update', sizeGb: 1.4, hours: 142.0,
      ping: '34 ms · São Paulo / US-East', serverHealth: 'OPERATIVO',
      patchNotes: 'Parche de estabilidad para Arena Blitz Trios, nuevo modo Ranked Rumble y corrección de audio en pasos.',
    },
    {
      id: 'g_fortnite', title: 'Fortnite', genre: 'SHOOTER', serverId: 'fortnite',
      logo: 'assets/86f25.png', cover: 'assets/bento-hardware.jpg',
      version: 'v32.10 · Zero Build', status: 'installed', sizeGb: 68.2, hours: 95.2,
      ping: '29 ms · NA-East', serverHealth: 'OPERATIVO',
      patchNotes: 'Rotación de armas competitivas para VANTS Zero Build Cup y mejoras de rendimiento DirectX 12.',
    },
    {
      id: 'g_helldivers', title: 'HELLDIVERS II', genre: 'SHOOTER', serverId: 'helldivers',
      logo: 'assets/76331.png', cover: 'assets/hero-arena.jpg',
      version: 'v1.001 · Escalation', status: 'available', sizeGb: 71.0, hours: 28.4,
      ping: '41 ms · LATAM', serverHealth: 'OPERATIVO',
      patchNotes: 'Nuevas estratagemas tácticas, biomas extremos y soporte cooperativo de escuadras VANTS.',
    },
    {
      id: 'g_destiny2', title: 'DESTINY 2', genre: 'SHOOTER', serverId: 'destiny2',
      logo: 'assets/31153.png', cover: 'assets/card-studio.jpg',
      version: 'v8.1 · Revenant', status: 'available', sizeGb: 104.5, hours: 64.0,
      ping: '38 ms · US-East', serverHealth: 'OPERATIVO',
      patchNotes: 'Asaltos de temporada, balance PvP en Crisol y optimización de carga en SSD.',
    },
    {
      id: 'g_minecraft', title: 'Minecraft', genre: 'SANDBOX', serverId: 'minecraft',
      logo: 'assets/bb40f.png', cover: 'assets/898f1.png',
      version: 'v1.21.4 · VANTS SMP', status: 'installed', sizeGb: 2.8, hours: 210.0,
      ping: '19 ms · Nodo VANTS', serverHealth: 'OPERATIVO',
      patchNotes: 'Acceso directo en 1 clic al servidor oficial VANTS SMP con shaders optimizados.',
    },
  ];
}

function defaultClips() {
  return [
    { id: 'c1', title: 'ACE 1v5 en Ascent · Final Split 03', game: 'VALORANT', author: 'Kripto_Jhoan', duration: '0:28', tag: 'ACE · 240 FPS', thumb: 'assets/hero-arena.jpg', likes: 42, liked: false, time: 'Hace 2 h' },
    { id: 'c2', title: 'Clutch último anillo sin escudo', game: 'Apex Legends', author: 'Valkiria_IGL', duration: '0:41', tag: 'CLUTCH · 1080p60', thumb: 'assets/card-tournament.jpg', likes: 31, liked: true, time: 'Hace 5 h' },
    { id: 'c3', title: 'Setup VANTS + Sniper doble headshot', game: 'Fortnite', author: 'NexoSniper', duration: '0:19', tag: 'CLIPPER AUTO', thumb: 'assets/bento-hardware.jpg', likes: 27, liked: false, time: 'Ayer' },
  ];
}

let db = loadDb();
if (!db.games) { db.games = defaultGames(); }
if (!db.clips) { db.clips = defaultClips(); }
let saveTimer = null;
function saveDb() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  }, 80);
}

// ---------- SSE Real-Time Broadcaster ----------
const clients = new Set();
function broadcast(event, payload) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of clients) {
    try { res.write(msg); } catch { clients.delete(res); }
  }
}

function json(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 3e6) { reject(new Error('Body too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req) {
  const auth = req.headers['authorization'] || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (token && db.sessions[token] && db.users[db.sessions[token]]) {
    return db.users[db.sessions[token]];
  }
  return db.users['u_jhoan'];
}

function nowTime() {
  return new Date().toLocaleTimeString('es-VE', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const p = urlObj.pathname;

  // ---------- SSE Endpoint ----------
  if (p === '/api/events' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, onlineClients: clients.size + 1 })}\n\n`);
    clients.add(res);
    const keepAlive = setInterval(() => {
      try { res.write(': ping\n\n'); } catch { clearInterval(keepAlive); clients.delete(res); }
    }, 25000);
    req.on('close', () => { clearInterval(keepAlive); clients.delete(res); });
    return;
  }

  // ---------- REST API ----------
  if (p === '/api/bootstrap' && req.method === 'GET') {
    const user = getAuthUser(req);
    return json(res, 200, {
      user,
      games: db.games,
      clips: db.clips,
      tournaments: db.tournaments,
      leaderboard: db.leaderboard,
      voiceRooms: db.voiceRooms,
      messages: db.messages,
      dms: db.dms,
      users: Object.values(db.users),
      activitySeries: db.activitySeries || [
        { day: 'Lun', msgs: 42, matches: 18, teams: 4 },
        { day: 'Mar', msgs: 68, matches: 25, teams: 6 },
        { day: 'Mié', msgs: 54, matches: 22, teams: 5 },
        { day: 'Jue', msgs: 91, matches: 34, teams: 9 },
        { day: 'Vie', msgs: 124, matches: 48, teams: 12 },
        { day: 'Sáb', msgs: 168, matches: 62, teams: 16 },
        { day: 'Hoy', msgs: 145, matches: 55, teams: 14 },
      ],
      onlineCount: Math.max(1, clients.size),
    });
  }

  if (p === '/api/launcher/install' && req.method === 'POST') {
    const body = await readBody(req);
    const g = db.games.find((x) => x.id === body.gameId);
    if (!g) return json(res, 404, { error: 'Juego no encontrado' });
    g.status = 'installed';
    g.version = g.version.replace(/· Parche.*$/, '· Actualizado');
    saveDb();
    broadcast('games', { games: db.games });
    return json(res, 200, { game: g, games: db.games });
  }

  if (p === '/api/launcher/play' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const g = db.games.find((x) => x.id === body.gameId);
    if (!g) return json(res, 404, { error: 'Juego no encontrado' });
    g.hours = +(Number(g.hours || 0) + 0.2).toFixed(1);
    user.status = `Jugando ${g.title}`;
    saveDb();
    broadcast('games', { games: db.games });
    return json(res, 200, { game: g, games: db.games, user });
  }

  if (p === '/api/launcher/stop' && req.method === 'POST') {
    const user = getAuthUser(req);
    user.status = 'En línea · VANTS HQ';
    saveDb();
    return json(res, 200, { user });
  }

  if (p === '/api/clips/create' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const title = String(body.title || '').trim().slice(0, 64);
    if (!title) return json(res, 400, { error: 'Título requerido' });
    const g = db.games.find((x) => x.title === body.game) || db.games[0];
    const clip = {
      id: 'c_' + Date.now().toString(36),
      title,
      game: g.title,
      author: user.handle,
      duration: String(body.duration || '0:30').slice(0, 8),
      tag: String(body.tag || 'CLIPPER 60FPS').trim().toUpperCase().slice(0, 18),
      thumb: g.cover,
      likes: 1,
      liked: true,
      time: 'Justo ahora',
    };
    db.clips.unshift(clip);
    if (body.shareToChat !== false) {
      const msg = {
        id: 'm_' + Date.now().toString(36),
        author: user.handle,
        avatar: user.avatar || null,
        color: user.color || '#ff1f3d',
        time: nowTime(),
        lines: [`🎬 Nuevo clip en VANTS Clipper (${clip.game} · ${clip.duration}): “${clip.title}” [${clip.tag}]`],
        reactions: [{ e: '🔥', n: 1, me: true }],
      };
      db.messages['vants:clips-jugadas'] ||= [];
      db.messages['vants:clips-jugadas'].push(msg);
      broadcast('message', { key: 'vants:clips-jugadas', message: msg });
    }
    saveDb();
    broadcast('clips', { clips: db.clips });
    return json(res, 201, { clip, clips: db.clips });
  }

  if (p === '/api/clips/like' && req.method === 'POST') {
    const body = await readBody(req);
    const c = db.clips.find((x) => x.id === body.clipId);
    if (!c) return json(res, 404, { error: 'Clip no encontrado' });
    c.liked = !c.liked;
    c.likes = Math.max(0, (c.likes || 0) + (c.liked ? 1 : -1));
    saveDb();
    broadcast('clips', { clips: db.clips });
    return json(res, 200, { clip: c, clips: db.clips });
  }

  if (p === '/api/tournaments/create' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const title = String(body.title || '').trim().slice(0, 60);
    if (!title) return json(res, 400, { error: 'Título requerido' });
    const t = {
      id: 't_' + Date.now().toString(36),
      title: title.toUpperCase(),
      game: String(body.game || 'VALORANT').trim().slice(0, 28),
      platform: String(body.platform || 'PC').trim().slice(0, 24),
      prize: String(body.prize || '$500 USD').trim().slice(0, 24),
      date: String(body.date || 'Próx. Sáb · 19:00 VET').trim().slice(0, 32),
      format: String(body.format || '5v5 · Eliminación directa').trim().slice(0, 36),
      slotsMax: Math.max(4, Math.min(128, Number(body.slotsMax) || 16)),
      image: ['assets/hero-arena.jpg', 'assets/card-tournament.jpg', 'assets/bento-hardware.jpg', 'assets/card-studio.jpg'].includes(body.image) ? body.image : 'assets/hero-arena.jpg',
      teams: [],
    };
    db.tournaments.unshift(t);
    const sysMsg = {
      id: 'm_' + Date.now().toString(36),
      author: 'VANTS Staff',
      color: '#ff1f3d',
      time: nowTime(),
      lines: [`🚀 Nuevo torneo publicado por ${user.handle}: ${t.title} (${t.prize}). ¡Inscripciones abiertas!`],
      tournamentId: t.id,
      reactions: [{ e: '🔥', n: 1, me: false }],
    };
    db.messages['vants:torneos-activos'] ||= [];
    db.messages['vants:torneos-activos'].push(sysMsg);
    saveDb();
    broadcast('tournaments', { tournaments: db.tournaments });
    broadcast('message', { key: 'vants:torneos-activos', message: sysMsg });
    return json(res, 201, { tournament: t, tournaments: db.tournaments });
  }

  if (p === '/api/tournaments/delete' && req.method === 'POST') {
    const body = await readBody(req);
    db.tournaments = db.tournaments.filter((x) => x.id !== body.tournamentId);
    saveDb();
    broadcast('tournaments', { tournaments: db.tournaments });
    return json(res, 200, { tournaments: db.tournaments });
  }

  if (p === '/api/announce' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const text = String(body.text || '').trim().slice(0, 800);
    const channelId = String(body.channelId || 'anuncios-circuito');
    if (!text) return json(res, 400, { error: 'Anuncio vacío' });
    const msg = {
      id: 'm_' + Date.now().toString(36),
      author: `VANTS Staff · ${user.handle}`,
      color: '#ff1f3d',
      time: nowTime(),
      lines: [`📢 ${text}`],
      reactions: [{ e: '🔥', n: 1, me: false }],
    };
    const key = `vants:${channelId}`;
    db.messages[key] ||= [];
    db.messages[key].push(msg);
    saveDb();
    broadcast('message', { key, message: msg });
    return json(res, 201, { key, message: msg });
  }

  if (p === '/api/leaderboard/add' && req.method === 'POST') {
    const body = await readBody(req);
    const player = String(body.player || '').trim().slice(0, 24);
    const team = String(body.team || 'Agente Libre').trim().slice(0, 28);
    const rr = Math.max(100, Math.min(9999, Number(body.rr) || 2200));
    const wr = String(body.wr || '60%').trim().slice(0, 8);
    const tier = String(body.tier || 'INMORTAL II').trim().slice(0, 20);
    if (!player) return json(res, 400, { error: 'Jugador requerido' });
    const ex = db.leaderboard.find((x) => x.player.toLowerCase() === player.toLowerCase());
    if (ex) { ex.team = team; ex.rr = rr; ex.wr = wr; ex.tier = tier; }
    else db.leaderboard.push({ pos: 0, player, team, rr, wr, tier, color: '#ff1f3d' });
    db.leaderboard.sort((a, b) => b.rr - a.rr);
    db.leaderboard.forEach((r, i) => { r.pos = i + 1; });
    saveDb();
    broadcast('leaderboard', { leaderboard: db.leaderboard });
    return json(res, 200, { leaderboard: db.leaderboard });
  }

  if (p === '/api/auth/login' && req.method === 'POST') {
    const body = await readBody(req);
    const handle = String(body.handle || '').trim().slice(0, 24) || 'JugadorVANTS';
    const tag = String(body.tag || '#LATAM').trim().slice(0, 10) || '#LATAM';
    const color = /^#[0-9a-fA-F]{6}$/.test(body.color || '') ? body.color : '#ff1f3d';
    const rank = String(body.rank || 'Inmortal I · 2150 RR').trim().slice(0, 32);
    const id = 'u_' + handle.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Date.now().toString(36).slice(-3);
    const user = {
      id,
      handle,
      tag: tag.startsWith('#') ? tag : '#' + tag,
      rank,
      peakRank: String(body.peakRank || 'Radiante · Top 500 LATAM').trim().slice(0, 36),
      team: String(body.team || 'VANTS Elite VE').trim().slice(0, 32),
      region: String(body.region || 'Venezuela · LATAM').trim().slice(0, 32),
      mainRole: String(body.mainRole || 'Duelista / IGL').trim().slice(0, 28),
      bio: String(body.bio || 'Jugador competitivo del circuito VANTS LATAM. Scrims diarios 5v5 y torneos oficiales.').trim().slice(0, 180),
      role: 'COMPETIDOR',
      avatar: body.useDefaultAvatar === false ? null : 'assets/c492c.png',
      color,
      status: 'En línea · VANTS HQ',
    };
    const token = crypto.randomBytes(18).toString('hex');
    db.users[id] = user;
    db.sessions[token] = id;
    saveDb();
    return json(res, 200, { token, user });
  }

  if (p === '/api/profile/update' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    if (body.handle) user.handle = String(body.handle).trim().slice(0, 24) || user.handle;
    if (body.tag) {
      const tg = String(body.tag).trim().slice(0, 10);
      user.tag = tg.startsWith('#') ? tg : '#' + tg;
    }
    if (body.rank) user.rank = String(body.rank).trim().slice(0, 32);
    if (body.peakRank) user.peakRank = String(body.peakRank).trim().slice(0, 36);
    if (body.team !== undefined) user.team = String(body.team).trim().slice(0, 32) || 'Agente Libre';
    if (body.region !== undefined) user.region = String(body.region).trim().slice(0, 32) || 'LATAM';
    if (body.mainRole !== undefined) user.mainRole = String(body.mainRole).trim().slice(0, 28) || 'Flex';
    if (body.bio !== undefined) user.bio = String(body.bio).trim().slice(0, 180);
    if (body.color && /^#[0-9a-fA-F]{6}$/.test(body.color)) user.color = body.color;
    if (body.avatar !== undefined) {
      if (body.avatar === null || body.avatar === '') {
        user.avatar = null;
      } else if (
        typeof body.avatar === 'string' &&
        body.avatar.length <= 600000 &&
        (/^assets\/[a-zA-Z0-9._-]+\.(png|jpg|jpeg|webp|svg)$/.test(body.avatar) ||
          /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(body.avatar))
      ) {
        user.avatar = body.avatar;
      }
    }
    saveDb();
    return json(res, 200, { user });
  }

  if (p === '/api/messages' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const text = String(body.text || '').trim().slice(0, 1000);
    if (!text) return json(res, 400, { error: 'Mensaje vacío' });

    const msg = {
      id: 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      author: user.handle,
      avatar: user.avatar || null,
      color: user.color || '#ff1f3d',
      time: nowTime(),
      replyTo: body.replyTo || null,
      lines: [text],
      reactions: [],
    };

    if (body.dmId) {
      const dmId = String(body.dmId);
      db.dms[dmId] ||= [];
      db.dms[dmId].push(msg);
      saveDb();
      broadcast('dm', { dmId, message: msg });
      return json(res, 201, { message: msg });
    }

    const key = `${body.serverId || 'vants'}:${body.channelId || 'sala-general'}`;
    db.messages[key] ||= [];
    db.messages[key].push(msg);
    saveDb();
    broadcast('message', { key, message: msg });
    return json(res, 201, { message: msg });
  }

  if (p === '/api/react' && req.method === 'POST') {
    const body = await readBody(req);
    const key = String(body.key || '');
    const mid = String(body.mid || '');
    const emoji = String(body.emoji || '🔥').slice(0, 6);
    const list = db.messages[key] || [];
    const m = list.find((x) => x.id === mid);
    if (!m) return json(res, 404, { error: 'Mensaje no encontrado' });
    m.reactions ||= [];
    const ex = m.reactions.find((r) => r.e === emoji);
    if (ex) {
      ex.me = !ex.me;
      ex.n = Math.max(0, ex.n + (ex.me ? 1 : -1));
      if (ex.n === 0) m.reactions = m.reactions.filter((r) => r !== ex);
    } else {
      m.reactions.push({ e: emoji, n: 1, me: true });
    }
    saveDb();
    broadcast('reaction', { key, mid, reactions: m.reactions });
    return json(res, 200, { reactions: m.reactions });
  }

  if (p === '/api/tournaments/join' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const t = db.tournaments.find((x) => x.id === body.tournamentId);
    if (!t) return json(res, 404, { error: 'Torneo no encontrado' });
    const teamName = String(body.teamName || '').trim().slice(0, 32);
    if (!teamName) return json(res, 400, { error: 'Nombre de equipo requerido' });
    if (!t.teams.includes(teamName)) {
      if (t.teams.length >= t.slotsMax) return json(res, 400, { error: 'Sin cupos disponibles' });
      t.teams.unshift(teamName);
      // Announce in #torneos-activos
      const sysMsg = {
        id: 'm_' + Date.now().toString(36),
        author: 'Host VANTS',
        color: '#3ddc84',
        time: nowTime(),
        lines: [`🏆 ¡${teamName} (cap. ${user.handle}) se inscribió en ${t.title}! Cupos: ${t.teams.length}/${t.slotsMax}.`],
        reactions: [{ e: '🔥', n: 1, me: false }],
      };
      db.messages['vants:torneos-activos'] ||= [];
      db.messages['vants:torneos-activos'].push(sysMsg);
      saveDb();
      broadcast('tournament', { tournament: t });
      broadcast('message', { key: 'vants:torneos-activos', message: sysMsg });
    }
    return json(res, 200, { tournament: t });
  }

  if (p === '/api/voice' && req.method === 'POST') {
    const body = await readBody(req);
    const user = getAuthUser(req);
    const room = body.room ? String(body.room) : null;
    for (const k of Object.keys(db.voiceRooms)) {
      db.voiceRooms[k] = db.voiceRooms[k].filter((u) => u !== user.handle);
    }
    if (room) {
      db.voiceRooms[room] ||= [];
      db.voiceRooms[room].push(user.handle);
    }
    saveDb();
    broadcast('voice', { voiceRooms: db.voiceRooms });
    return json(res, 200, { voiceRooms: db.voiceRooms });
  }

  // ---------- Static Files ----------
  const safePath = path.normalize(p === '/' ? '/index.html' : p).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`VANTS Community Server running at http://localhost:${PORT}`);
});
