/* =========================================================================
   VANTS TRACK — Architectural Redesign (Astro.build × TRACKX × Live Node SSE)
   ========================================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Crisp inline vector SVGs (zero emojis in UI chrome)
  const SVG = {
    bolt: '<svg class="brand-bolt" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    win: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5L10.5 4.4V11.5H3V5.5ZM11.5 4.2L21 2.8V11.5H11.5V4.2ZM3 12.5H10.5V19.6L3 18.5V12.5ZM11.5 12.5H21V21.2L11.5 19.8V12.5Z"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5l13 7.5-13 7.5V4.5z"/></svg>',
    dl: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
    check: '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6.5"/></svg>',
    verified: '<svg class="ico" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" fill="#2dd4bf" fill-opacity="0.18" stroke="#2dd4bf" stroke-width="1.5"/><path d="M6.5 10.2l2.3 2.3 4.7-5" stroke="#2dd4bf" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
    diamond: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M12 2l8 10-8 10L4 12 12 2z" fill="rgba(255,255,255,0.2)"/></svg>',
    hash: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/></svg>',
    mic: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    camera: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  };

  const AVATAR_PRESETS = [
    { src: 'assets/c492c.png', label: 'VANTS Pro' },
    { src: 'assets/36684.png', label: 'Cyber' },
    { src: 'assets/4cea5.png', label: 'Valorant' },
    { src: 'assets/5e537.png', label: 'Apex' },
    { src: 'assets/86f25.png', label: 'Fortnite' },
    { src: 'assets/76331.png', label: 'Helldivers' },
  ];
  const AVATAR_COLORS = ['#ef233c', '#2dd4bf', '#7c3aed', '#3b82f6', '#f5a623'];

  // Poster visual styling per game (using our generated vertical poster + dark artwork)
  const POSTER_ART = {
    g_valorant: { art: 'assets/poster-valorant.jpg', tint: 'none' },
    g_apex: { art: 'assets/card-tournament.jpg', tint: 'hue-rotate(190deg) saturate(1.15)' },
    g_fortnite: { art: 'assets/card-studio.jpg', tint: 'hue-rotate(25deg) saturate(1.25)' },
    g_helldivers: { art: 'assets/hero-arena.jpg', tint: 'hue-rotate(-15deg) contrast(1.08)' },
    g_destiny2: { art: 'assets/bento-hardware.jpg', tint: 'saturate(0.85) contrast(1.1)' },
    g_minecraft: { art: 'assets/898f1.png', tint: 'brightness(0.82) contrast(1.1)' },
  };

  // Curated Astro-style Integrations / Adapters / Plugins catalog
  const INTEGRATIONS = [
    { id: 'i_riot', name: '@vants/riot-adapter', cat: 'Adaptadores', official: true, isNew: false, dl: '7.7M', icon: 'assets/4cea5.png', desc: 'Sincroniza partidas, RR, agentes y telemetry en vivo desde Riot Games API.' },
    { id: 'i_clipper', name: '@vants/clipper-60fps', cat: 'Clipper', official: true, isNew: true, dl: '6.4M', icon: 'assets/a9890.png', desc: 'Captura automática de aces y clutches en 1080p60 sin impacto en FPS.' },
    { id: 'i_overlay', name: '@vants/live-overlay', cat: 'Overlays', official: true, isNew: false, dl: '3.1M', icon: 'assets/e369c.png', desc: 'Overlay minimalista en partida con K/D, economía de equipo y ping de servidor.' },
    { id: 'i_discord', name: '@vants/discord-rpc', cat: 'Comunidad', official: true, isNew: false, dl: '2.8M', icon: 'assets/672d9.svg', iconBg: '#5865f2', desc: 'Conecta tu estado en partida, salas de voz y brackets en tiempo real con Discord.' },
    { id: 'i_anticheat', name: '@vants/kernel-guard', cat: 'Anti-Cheat', official: true, isNew: false, dl: '4.9M', icon: 'assets/31153.png', desc: 'Verificación de integridad para torneos oficiales LATAM y ligas competitivas.' },
    { id: 'i_obs', name: '@vants/obs-hud', cat: 'Overlays', official: false, isNew: true, dl: '1.2M', icon: 'assets/4d990.png', desc: 'Fuentes de navegador listas para OBS Studio con marcador en vivo y tabla Ranked.' },
    { id: 'i_apex', name: '@vants/apex-tracker', cat: 'Adaptadores', official: true, isNew: false, dl: '2.1M', icon: 'assets/5e537.png', desc: 'Seguimiento de daño por partida, leyendas y posiciones en Arena Blitz Trios.' },
    { id: 'i_voice', name: '@vants/spatial-voice', cat: 'Audio & Voz', official: false, isNew: false, dl: '940K', icon: 'assets/68266.png', desc: 'Cancelación de ruido por IA y audio posicional de baja latencia para scrims 5v5.' },
    { id: 'i_brackets', name: '@vants/bracket-sync', cat: 'Comunidad', official: true, isNew: true, dl: '1.6M', icon: 'assets/86f25.png', desc: 'Reporta resultados de partidas automáticamente al árbol de eliminación del torneo.' },
  ];

  const AGENT_STATS = {
    VALORANT: [
      { name: 'Phoenix', color: '#f97316', win: '52.4%', kd: '1.21', score: 234 },
      { name: 'Jett', color: '#14c6d4', win: '54.2%', kd: '1.28', score: 254 },
      { name: 'Reyna', color: '#a855f7', win: '51.8%', kd: '1.34', score: 262 },
      { name: 'Sage', color: '#2dd4bf', win: '54.6%', kd: '1.17', score: 228 },
    ],
    'Apex Legends': [
      { name: 'Horizon', color: '#14c6d4', win: '18.4%', kd: '2.15', score: 890 },
      { name: 'Wraith', color: '#7c3aed', win: '16.9%', kd: '1.98', score: 845 },
      { name: 'Pathfinder', color: '#3b82f6', win: '15.2%', kd: '1.84', score: 780 },
      { name: 'Bangalore', color: '#ef233c', win: '17.1%', kd: '1.91', score: 812 },
    ],
    default: [
      { name: 'Asalto', color: '#ef233c', win: '56.4%', kd: '1.42', score: 310 },
      { name: 'Control', color: '#14c6d4', win: '53.8%', kd: '1.18', score: 265 },
      { name: 'Recon', color: '#f5a623', win: '51.2%', kd: '1.51', score: 288 },
      { name: 'Soporte', color: '#2dd4bf', win: '52.7%', kd: '1.14', score: 240 },
    ],
  };

  const MATCHES = [
    { res: 'win', label: 'Victoria', score: '13 - 8', agent: 'J', color: '#14c6d4', kills: 24, hs: '55%', kd: '1.84', avg: '322.2', pct: 84 },
    { res: 'win', label: 'Victoria', score: '13 - 10', agent: 'V', color: '#7cff3a', kills: 21, hs: '48%', kd: '1.42', avg: '286.4', pct: 74 },
    { res: 'loss', label: 'Derrota', score: '9 - 13', agent: 'S', color: '#ef233c', kills: 16, hs: '41%', kd: '0.94', avg: '214.0', pct: 46 },
    { res: 'win', label: 'Victoria', score: '13 - 4', agent: 'B', color: '#f5a623', kills: 19, hs: '62%', kd: '2.11', avg: '341.8', pct: 91 },
  ];

  // ---------- App State ----------
  const state = {
    page: 'profile', // 'games' | 'tracker' | 'profile' | 'integrations' | 'dashboard' | 'community'
    selectedGameId: 'g_valorant',
    gameSort: 'popular',
    perfTab: 'Perfil',
    seasonTab: 'overall',
    profileSeason: 's4', // 'overall' | 's4' | 'comp'
    profileMatchFilter: 'all', // 'all' | 'win' | 'loss'
    viewedPlayer: null, // null = current user, or leaderboard entry object
    intQuery: '',
    intCats: new Set(),
    installedInts: new Set(['i_riot', 'i_clipper', 'i_anticheat']),
    channelId: 'sala-general',
    playingGameId: null,
    download: null,
    deferredInstall: null,
    liveConnected: false,
    staticMode: false,
    modal: null,
    photoDraft: null,
    token: localStorage.getItem('vants.token') || '',
    user: {
      handle: 'Jhoan_VANTS', tag: '#VANTS', rank: 'Radiante · 2480 RR', peakRank: 'Radiante · Top 500 LATAM',
      team: 'VANTS Elite VE', region: 'Venezuela · LATAM', mainRole: 'Duelista / IGL',
      bio: 'Jugador competitivo del circuito VANTS LATAM. Scrims diarios 5v5 y torneos oficiales.',
      role: 'PROPIETARIO', avatar: 'assets/c492c.png', color: '#ef233c',
    },
    games: [],
    clips: [],
    tournaments: [],
    leaderboard: [],
    voiceRooms: {},
    messagesByKey: {},
    activitySeries: [],
  };

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.deferredInstall = e; render(); });

  // ---------- Cloudflare Pages Static Mode Fallback (localStorage) ----------
  const STATIC_KEY = 'vants.trackx.static.v1';
  function seedStaticDb() {
    return {
      user: { ...state.user },
      games: [
        { id: 'g_valorant', title: 'VALORANT', genre: 'SHOOTER', serverId: 'valorant', logo: 'assets/4cea5.png', cover: 'assets/hero-arena.jpg', version: 'v9.11 · Episodio 9', status: 'installed', sizeGb: 42.4, hours: 318.5, ping: '24 ms · Caracas / Miami', serverHealth: 'OPERATIVO', patchNotes: 'Ajuste de mapas competitivos, balance de centinelas y mejoras de tickrate 128Hz.' },
        { id: 'g_apex', title: 'Apex Legends', genre: 'SHOOTER', serverId: 'apex', logo: 'assets/5e537.png', cover: 'assets/card-tournament.jpg', version: 'v23.1 · Parche 1.4 GB', status: 'update', sizeGb: 1.4, hours: 142.0, ping: '34 ms · São Paulo / US-East', serverHealth: 'OPERATIVO', patchNotes: 'Parche de estabilidad para Arena Blitz Trios y nuevo modo Ranked Rumble.' },
        { id: 'g_fortnite', title: 'Fortnite', genre: 'SHOOTER', serverId: 'fortnite', logo: 'assets/86f25.png', cover: 'assets/bento-hardware.jpg', version: 'v32.10 · Zero Build', status: 'installed', sizeGb: 68.2, hours: 95.2, ping: '29 ms · NA-East', serverHealth: 'OPERATIVO', patchNotes: 'Rotación de armas competitivas para VANTS Zero Build Cup.' },
        { id: 'g_helldivers', title: 'HELLDIVERS II', genre: 'SHOOTER', serverId: 'helldivers', logo: 'assets/76331.png', cover: 'assets/hero-arena.jpg', version: 'v1.001 · Escalation', status: 'available', sizeGb: 71.0, hours: 28.4, ping: '41 ms · LATAM', serverHealth: 'OPERATIVO', patchNotes: 'Nuevas estratagemas tácticas y soporte cooperativo de escuadras VANTS.' },
        { id: 'g_destiny2', title: 'DESTINY 2', genre: 'SHOOTER', serverId: 'destiny2', logo: 'assets/31153.png', cover: 'assets/card-studio.jpg', version: 'v8.1 · Revenant', status: 'available', sizeGb: 104.5, hours: 64.0, ping: '38 ms · US-East', serverHealth: 'OPERATIVO', patchNotes: 'Asaltos de temporada y balance PvP en Crisol.' },
        { id: 'g_minecraft', title: 'Minecraft', genre: 'SANDBOX', serverId: 'minecraft', logo: 'assets/bb40f.png', cover: 'assets/898f1.png', version: 'v1.21.4 · VANTS SMP', status: 'installed', sizeGb: 2.8, hours: 210.0, ping: '19 ms · Nodo VANTS', serverHealth: 'OPERATIVO', patchNotes: 'Acceso directo en 1 clic al servidor oficial VANTS SMP.' },
      ],
      clips: [
        { id: 'c1', title: 'ACE 1v5 en Ascent · Final Split 03', game: 'VALORANT', author: 'Kripto_Jhoan', duration: '0:28', tag: 'ACE · 240 FPS', thumb: 'assets/hero-arena.jpg', likes: 42, liked: false, time: 'Hace 2 h' },
        { id: 'c2', title: 'Clutch último anillo sin escudo', game: 'Apex Legends', author: 'Valkiria_IGL', duration: '0:41', tag: 'CLUTCH · 1080p60', thumb: 'assets/card-tournament.jpg', likes: 31, liked: true, time: 'Hace 5 h' },
        { id: 'c3', title: 'Setup VANTS + Sniper doble headshot', game: 'Fortnite', author: 'NexoSniper', duration: '0:19', tag: 'CLIPPER AUTO', thumb: 'assets/bento-hardware.jpg', likes: 27, liked: false, time: 'Ayer' },
      ],
      tournaments: [
        { id: 't_copa_latam', title: 'COPA VANTS LATAM · SPLIT 04', game: 'VALORANT', platform: 'PC', prize: '$2,500 USD', date: 'Sáb 14 Dic · 19:00 VET', format: '5v5 · Eliminación doble', slotsMax: 32, image: 'assets/hero-arena.jpg', teams: ['Kripto Gaming', 'Furia Andina', 'Nexo Esports', 'Pulso Ranked', 'Sombra Tactical', 'Valkiria 5'] },
        { id: 't_apex_blitz', title: 'ARENA BLITZ TRIOS', game: 'Apex Legends', platform: 'PC / CONSOLA', prize: '$1,000 USD', date: 'Dom 15 Dic · 18:00 VET', format: 'Trios · 6 partidas', slotsMax: 20, image: 'assets/card-tournament.jpg', teams: ['Apex Circuito', 'Órbita Squad', 'Relámpago', 'Zero Ping'] },
        { id: 't_fn_cup', title: 'VANTS ZERO BUILD CUP', game: 'Fortnite', platform: 'MULTIPLATAFORMA', prize: '$750 USD', date: 'Vie 20 Dic · 20:00 VET', format: 'Duos · Puntos por eliminación', slotsMax: 50, image: 'assets/bento-hardware.jpg', teams: ['Brisa Duo', 'Titanes VE', 'Cúspide'] },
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
          { id: 'm1', author: 'Valkiria_IGL', color: '#ff1f3d', time: '10:30 am', lines: ['¡Qué día para grindear ranked en la sala!'] },
          { id: 'm2', author: 'NexoSniper', color: '#5b8cff', time: '10:33 am', lines: ['Ya abrieron inscripciones para el Split 04 de VALORANT ($2,500 USD). ¿Quién arma roster hoy?'] },
        ],
        'vants:torneos-activos': [
          { id: 'mt1', author: 'Host VANTS', color: '#ff1f3d', time: '09:00 am', lines: ['Inscripciones abiertas para Copa VANTS Split 04 y Arena Blitz Trios.'] },
        ],
        'vants:anuncios-circuito': [
          { id: 'ma1', author: 'VANTS Staff', color: '#ff1f3d', time: 'Ayer', lines: ['Plataforma VANTS TRACK activa con Perfil del Jugador, Integraciones y Dashboard operativo.'] },
        ],
        'vants:clips-jugadas': [],
        'vants:buscar-equipo-lfg': [
          { id: 'ml1', author: 'FuriaAce', color: '#af52de', time: '11:05 am', lines: ['[LFG] Buscamos controlador/centinela Inmortal+ para scrims 5v5 hoy a las 20:00 VET.'] },
        ],
      },
    };
  }

  let staticDbCache = null;
  function getStaticDb() {
    if (!staticDbCache) {
      try {
        const raw = localStorage.getItem(STATIC_KEY);
        staticDbCache = raw ? JSON.parse(raw) : seedStaticDb();
      } catch { staticDbCache = seedStaticDb(); }
    }
    return staticDbCache;
  }
  function persistStaticDb() {
    try { localStorage.setItem(STATIC_KEY, JSON.stringify(getStaticDb())); } catch {}
  }

  function localNow() {
    return new Date().toLocaleTimeString('es-VE', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  }

  function handleStaticApi(path, body = {}) {
    const db = getStaticDb();
    if (path === '/api/bootstrap') return db;
    if (path === '/api/profile/update') {
      const u = db.user;
      if (body.handle) u.handle = String(body.handle).trim().slice(0, 24) || u.handle;
      if (body.tag) { const tg = String(body.tag).trim().slice(0, 10); u.tag = tg.startsWith('#') ? tg : '#' + tg; }
      if (body.rank) u.rank = String(body.rank).trim().slice(0, 32);
      if (body.peakRank) u.peakRank = String(body.peakRank).trim().slice(0, 36);
      if (body.team !== undefined) u.team = String(body.team).trim().slice(0, 32) || 'Agente Libre';
      if (body.region !== undefined) u.region = String(body.region).trim().slice(0, 32) || 'LATAM';
      if (body.mainRole !== undefined) u.mainRole = String(body.mainRole).trim().slice(0, 28) || 'Flex';
      if (body.bio !== undefined) u.bio = String(body.bio).trim().slice(0, 180);
      if (body.color) u.color = body.color;
      if (body.avatar !== undefined) u.avatar = body.avatar || null;
      persistStaticDb();
      return { user: { ...u } };
    }
    if (path === '/api/launcher/install') {
      const g = db.games.find((x) => x.id === body.gameId);
      if (g) { g.status = 'installed'; g.version = g.version.replace(/· Parche.*$/, '· Actualizado'); }
      persistStaticDb();
      return { game: g, games: db.games };
    }
    if (path === '/api/launcher/play') {
      const g = db.games.find((x) => x.id === body.gameId);
      if (g) g.hours = +(Number(g.hours || 0) + 0.2).toFixed(1);
      persistStaticDb();
      return { game: g, games: db.games, user: db.user };
    }
    if (path === '/api/launcher/stop') return { user: db.user };
    if (path === '/api/clips/create') {
      const g = db.games.find((x) => x.title === body.game) || db.games[0];
      const clip = { id: 'c_' + Date.now().toString(36), title: String(body.title || '').trim(), game: g.title, author: db.user.handle, duration: '0:30', tag: 'CLIPPER 60FPS', thumb: g.cover, likes: 1, liked: true, time: 'Justo ahora' };
      db.clips.unshift(clip);
      persistStaticDb();
      return { clip, clips: db.clips };
    }
    if (path === '/api/clips/like') {
      const c = db.clips.find((x) => x.id === body.clipId);
      if (c) { c.liked = !c.liked; c.likes = Math.max(0, (c.likes || 0) + (c.liked ? 1 : -1)); }
      persistStaticDb();
      return { clip: c, clips: db.clips };
    }
    if (path === '/api/tournaments/create') {
      const t = { id: 't_' + Date.now().toString(36), title: String(body.title || '').trim().toUpperCase(), game: body.game || 'VALORANT', platform: 'PC', prize: body.prize || '$500 USD', date: 'Próx. Sáb · 19:00 VET', format: '5v5 · Eliminación directa', slotsMax: Number(body.slotsMax) || 16, image: 'assets/hero-arena.jpg', teams: [] };
      db.tournaments.unshift(t);
      persistStaticDb();
      return { tournament: t, tournaments: db.tournaments };
    }
    if (path === '/api/tournaments/join') {
      const t = db.tournaments.find((x) => x.id === body.tournamentId);
      if (t && body.teamName) { t.teams ||= []; t.teams.push(String(body.teamName).trim()); }
      persistStaticDb();
      return { tournament: t };
    }
    if (path === '/api/tournaments/delete') {
      db.tournaments = db.tournaments.filter((x) => x.id !== body.tournamentId);
      persistStaticDb();
      return { tournaments: db.tournaments };
    }
    if (path === '/api/leaderboard/add') {
      const player = String(body.player || '').trim();
      const ex = db.leaderboard.find((x) => x.player.toLowerCase() === player.toLowerCase());
      if (ex) { ex.team = body.team || ex.team; ex.rr = Number(body.rr) || ex.rr; }
      else db.leaderboard.push({ pos: 0, player, team: body.team || 'Agente Libre', rr: Number(body.rr) || 2200, wr: '60%', tier: 'INMORTAL II', color: '#ef233c' });
      db.leaderboard.sort((a, b) => b.rr - a.rr);
      db.leaderboard.forEach((r, i) => { r.pos = i + 1; });
      persistStaticDb();
      return { leaderboard: db.leaderboard };
    }
    if (path === '/api/messages') {
      const key = `${body.serverId || 'vants'}:${body.channelId || 'sala-general'}`;
      const message = { id: 'm_' + Date.now().toString(36), author: db.user.handle, avatar: db.user.avatar, color: db.user.color || '#ef233c', time: localNow(), lines: [String(body.text || '').trim()] };
      db.messages[key] ||= [];
      db.messages[key].push(message);
      persistStaticDb();
      return { key, message };
    }
    if (path === '/api/announce') {
      const key = `vants:${body.channelId || 'anuncios-circuito'}`;
      const message = { id: 'm_' + Date.now().toString(36), author: `VANTS Staff · ${db.user.handle}`, color: '#ef233c', time: localNow(), lines: [String(body.text || '').trim()] };
      db.messages[key] ||= [];
      db.messages[key].push(message);
      persistStaticDb();
      return { key, message };
    }
    if (path === '/api/voice') {
      Object.keys(db.voiceRooms).forEach((r) => { db.voiceRooms[r] = db.voiceRooms[r].filter((u) => u !== db.user.handle); });
      if (body.room && db.voiceRooms[body.room]) db.voiceRooms[body.room].push(db.user.handle);
      persistStaticDb();
      return { voiceRooms: db.voiceRooms };
    }
    return {};
  }

  async function api(path, body) {
    if (state.staticMode) return handleStaticApi(path, body);
    const headers = { 'Content-Type': 'application/json' };
    if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
    const res = await fetch(path, body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  const PROFILE_HASH = {
    s4: '#perfil/temporada-4',
    overall: '#perfil/historial',
    comp: '#perfil/torneos',
    integrations: '#perfil/integraciones',
    dashboard: '#perfil/dashboard',
    clips: '#perfil/clips',
  };
  const PAGE_HASH = {
    games: '#juegos',
    tracker: '#tracker',
    profile: '#perfil/temporada-4',
    community: '#comunidad',
  };

  function getTargetHash() {
    if (state.page === 'profile') return PROFILE_HASH[state.profileSeason] || '#perfil/temporada-4';
    return PAGE_HASH[state.page] || '#juegos';
  }

  function syncHash() {
    const h = getTargetHash();
    if (window.location.hash !== h) history.replaceState(null, '', h);
  }

  function applyHashRoute(shouldRender = true) {
    const h = (window.location.hash || '').toLowerCase();
    if (h === '#juegos') state.page = 'games';
    else if (h === '#tracker') state.page = 'tracker';
    else if (h === '#comunidad') state.page = 'community';
    else if (h === '#perfil/historial') { state.page = 'profile'; state.profileSeason = 'overall'; }
    else if (h === '#perfil/torneos') { state.page = 'profile'; state.profileSeason = 'comp'; }
    else if (h === '#perfil/integraciones' || h === '#integraciones') { state.page = 'profile'; state.profileSeason = 'integrations'; }
    else if (h === '#perfil/dashboard' || h === '#dashboard') { state.page = 'profile'; state.profileSeason = 'dashboard'; }
    else if (h === '#perfil/clips' || h === '#clips') { state.page = 'profile'; state.profileSeason = 'clips'; }
    else if (h === '#perfil' || h === '#perfil/temporada-4') { state.page = 'profile'; state.profileSeason = 's4'; }
    else syncHash();
    if (shouldRender) render();
  }

  window.addEventListener('hashchange', () => applyHashRoute(true));

  async function bootstrap() {
    applyHashRoute(false);
    try {
      const d = await api('/api/bootstrap');
      state.user = d.user || state.user;
      state.games = d.games || [];
      state.clips = d.clips || [];
      state.tournaments = d.tournaments || [];
      state.leaderboard = d.leaderboard || [];
      state.voiceRooms = d.voiceRooms || {};
      state.messagesByKey = d.messages || {};
      state.activitySeries = d.activitySeries || [];
      syncHash();
      render();
      connectSSE();
    } catch {
      state.staticMode = true;
      const d = getStaticDb();
      state.user = d.user || state.user;
      state.games = d.games || [];
      state.clips = d.clips || [];
      state.tournaments = d.tournaments || [];
      state.leaderboard = d.leaderboard || [];
      state.voiceRooms = d.voiceRooms || {};
      state.messagesByKey = d.messages || {};
      syncHash();
      render();
    }
  }

  function connectSSE() {
    try {
      const es = new EventSource('/api/events');
      es.addEventListener('connected', () => { state.liveConnected = true; render(); });
      es.addEventListener('message', (e) => {
        const { key, message } = JSON.parse(e.data);
        state.messagesByKey[key] ||= [];
        if (!state.messagesByKey[key].some((m) => m.id === message.id)) { state.messagesByKey[key].push(message); render(); }
      });
      es.addEventListener('tournaments', (e) => { state.tournaments = JSON.parse(e.data).tournaments; render(); });
      es.addEventListener('tournament', (e) => {
        const t = JSON.parse(e.data).tournament;
        const i = state.tournaments.findIndex((x) => x.id === t.id);
        if (i >= 0) state.tournaments[i] = t;
        render();
      });
      es.addEventListener('games', (e) => { state.games = JSON.parse(e.data).games; render(); });
      es.addEventListener('clips', (e) => { state.clips = JSON.parse(e.data).clips; render(); });
      es.addEventListener('leaderboard', (e) => { state.leaderboard = JSON.parse(e.data).leaderboard; render(); });
      es.addEventListener('voice', (e) => { state.voiceRooms = JSON.parse(e.data).voiceRooms; render(); });
    } catch {}
  }

  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ---------- Launcher Download & Play Engine ----------
  let dlTimer = null;
  function startDownload(game) {
    clearInterval(dlTimer);
    state.download = { gameId: game.id, title: game.title, pct: 10, speed: '92.4 MB/s' };
    toast(`Descargando ${game.title}...`);
    render();
    dlTimer = setInterval(async () => {
      if (!state.download) return clearInterval(dlTimer);
      state.download.pct = Math.min(100, state.download.pct + 18);
      if (state.download.pct >= 100) {
        clearInterval(dlTimer);
        const doneId = state.download.gameId, doneTitle = state.download.title;
        state.download = null;
        try { const d = await api('/api/launcher/install', { gameId: doneId }); state.games = d.games; } catch {}
        toast(`${doneTitle} instalado y listo para jugar`);
      }
      render();
    }, 300);
  }

  async function launchGame(game) {
    if (game.status !== 'installed') return startDownload(game);
    state.playingGameId = game.id;
    try { const d = await api('/api/launcher/play', { gameId: game.id }); state.games = d.games; state.user = d.user; } catch {}
    toast(`Iniciando ${game.title} con Anti-Cheat VANTS`);
    render();
  }

  async function stopGame() {
    state.playingGameId = null;
    try { const d = await api('/api/launcher/stop', {}); state.user = d.user; } catch {}
    toast('Sesión de juego finalizada');
    render();
  }

  // ---------- Shared Header & Footer ----------
  function renderHeader() {
    const navItems = [
      ['games', 'Juegos'],
      ['tracker', 'Tracker'],
      ['profile', 'Perfil'],
      ['community', 'Comunidad'],
    ];
    const showStrip = state.page === 'games' || state.page === 'tracker';
    const userAvatar = state.user.avatar
      ? `<img class="hdr-av-mini" src="${state.user.avatar}" alt="${esc(state.user.handle)}">`
      : SVG.user;
    return `
    <header class="site-header">
      <div class="header-inner">
        <button class="brand" data-page="games">${SVG.bolt}<span>VANTS TRACK</span></button>
        <nav class="main-nav" aria-label="Navegación principal">
          ${navItems.map(([k, lbl]) => `<button class="nav-link ${state.page === k ? 'active' : ''}" data-page="${k}">${lbl}</button>`).join('')}
        </nav>
        <div class="header-right">
          <span class="live-badge"><i></i>${state.liveConnected ? 'EN VIVO' : state.staticMode ? 'ACTIVO' : 'LOCAL'}</span>
          <button class="btn btn-outline btn-sm js-my-profile">${userAvatar} ${esc(state.user.handle)}</button>
          <button class="btn btn-red btn-sm js-install-pwa">${SVG.win} Descargar</button>
        </div>
      </div>
      ${showStrip ? `
      <div class="game-strip">
        <div class="game-strip-inner">
          ${state.games.map((g) => `
            <button class="g-tab ${state.page === 'tracker' && state.selectedGameId === g.id ? 'active' : ''}" data-open-game="${g.id}">
              <img src="${g.logo}" alt="${esc(g.title)}">${esc(g.title)}
            </button>`).join('')}
        </div>
      </div>` : ''}
    </header>`;
  }

  function renderStatusBars() {
    const running = state.games.find((g) => g.id === state.playingGameId);
    if (!running && !state.download) return '';
    return `
    <div class="status-strip">
      ${running ? `
      <div class="status-card live" style="margin-bottom:10px">
        <div>
          <b style="color:var(--teal);font-size:14px">En ejecución: ${esc(running.title)}</b>
          <div style="font-size:12px;color:var(--tx-2)">240 FPS · ${esc(running.ping)} · Anti-Cheat VANTS activo</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline btn-sm js-open-clip">Grabar clip</button>
          <button class="btn btn-red btn-sm js-stop-game">Cerrar juego</button>
        </div>
      </div>` : ''}
      ${state.download ? `
      <div class="status-card">
        <div style="flex:1;min-width:240px">
          <div style="display:flex;justify-content:space-between;font-size:13px"><b>Descargando ${esc(state.download.title)}</b><span style="font-family:var(--f-mono);color:var(--teal)">${state.download.pct}% · ${state.download.speed}</span></div>
          <div class="dl-track"><div class="dl-fill" style="width:${state.download.pct}%"></div></div>
        </div>
        <button class="btn btn-outline btn-sm js-dl-cancel">Cancelar</button>
      </div>` : ''}
    </div>`;
  }

  function renderFooter() {
    return `
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand" style="margin-bottom:16px">${SVG.bolt}<span>VANTS TRACK</span></div>
          <button class="btn btn-red js-install-pwa" style="width:185px;margin-bottom:16px">${SVG.win} Descargar ahora</button>
          <div style="font-size:12px;color:var(--tx-3);margin-bottom:8px">Totalmente compatible</div>
          <div class="compliant-icons"><span>RIOT</span><span>EPIC</span><span>EA</span><span>STEAM</span></div>
        </div>
        <div class="footer-col">
          <h4>Plataforma</h4>
          <button data-page="games">Todos los juegos</button>
          <button data-page="tracker">Tracker de partidas</button>
          <button data-pseason="integrations">Integraciones del perfil</button>
          <button data-pseason="dashboard">Dashboard del perfil</button>
          <button data-page="community">Salas de comunidad</button>
        </div>
        <div class="footer-col">
          <h4>Comunidad</h4>
          <button data-page="community">Discord VANTS HQ</button>
          <button data-pseason="comp">Torneos LATAM</button>
          <button class="js-open-clip">VANTS Clipper</button>
          <button class="js-open-auth">Perfil competitivo</button>
        </div>
        <div class="footer-col">
          <h4>Juegos soportados</h4>
          ${state.games.slice(0, 5).map((g) => `<button data-open-game="${g.id}">${esc(g.title)}</button>`).join('')}
        </div>
      </div>
      <div class="footer-bottom">
        <span>VANTS TRACK · Launcher & Game Tracker</span>
        <span>Español (LATAM)</span>
        <span>Términos de servicio · Privacidad</span>
      </div>
    </footer>`;
  }

  // ---------- Page 1: Juegos (Exact TRACKX Image 1) ----------
  function renderGamesPage() {
    const games = state.games.slice();
    if (state.gameSort === 'hours') games.sort((a, b) => b.hours - a.hours);
    return `
    <section class="home-top">
      <div class="container">
        <h1 class="home-headline">Estadísticas e insights impulsados por millones de partidas</h1>
        <div class="home-metrics-bar">
          <div class="home-metrics">
            <div class="hm-item"><b>240M+</b><span>Jugadores activos</span></div>
            <div class="hm-div"></div>
            <div class="hm-item"><b>2B+</b><span>Partidas analizadas</span></div>
            <div class="hm-div"></div>
            <div class="hm-item">
              <div class="compliant-icons"><span>RIOT</span><span>EPIC</span><span>EA</span></div>
              <span>Anti-Cheat compatible</span>
            </div>
          </div>
          <button class="btn btn-red js-install-pwa">${SVG.win} Descargar VANTS PC</button>
        </div>
      </div>
    </section>

    <main class="container">
      <div class="section-bar">
        <h2>Todos los juegos <small>${games.length} títulos conectados al Launcher</small></h2>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-sort-games">Ordenar: ${state.gameSort === 'popular' ? 'Popularidad' : 'Más jugados'}</button>
          <button class="btn btn-outline btn-sm" data-page="integrations">Ver integraciones</button>
        </div>
      </div>

      <div class="poster-grid">
        ${games.map((g) => {
          const p = POSTER_ART[g.id] || { art: g.cover, tint: 'none' };
          const stTxt = g.status === 'installed' ? 'LISTO' : g.status === 'update' ? 'ACTUALIZAR' : `${g.sizeGb} GB`;
          return `
          <button class="poster-card" data-open-game="${g.id}">
            <div class="poster-art">
              <img class="keyart" src="${p.art}" alt="${esc(g.title)}" style="filter:${p.tint}">
              <div class="poster-overlay">
                <img class="poster-logo" src="${g.logo}" alt="${esc(g.title)}">
                <span class="poster-status ${g.status}">${stTxt}</span>
              </div>
            </div>
            <div class="poster-title">
              <b>${esc(g.title)}</b>
              <span>${g.hours}h</span>
            </div>
          </button>`;
        }).join('')}
      </div>
    </main>
    ${renderFooter()}`;
  }

  // ---------- Page 2: Tracker & Performance (Exact TRACKX Images 2 & 3) ----------
  function renderTrackerPage() {
    const g = state.games.find((x) => x.id === state.selectedGameId) || state.games[0];
    if (!g) return '';
    const isRunning = state.playingGameId === g.id;
    const ctaTxt = isRunning ? 'Cerrar juego' : g.status === 'installed' ? 'Jugar ahora' : g.status === 'update' ? `Actualizar (${g.sizeGb} GB)` : `Instalar (${g.sizeGb} GB)`;
    const top3 = state.leaderboard.slice(0, 3);
    const regions = ['LATAM Norte', 'LATAM Sur', 'Norteamérica'];
    const agents = AGENT_STATS[g.title] || AGENT_STATS.default;
    const chips = ['Perfil', 'Clasificación', 'Stats en vivo', 'Overlay Agentes', 'Pantalla de carga', 'Post-Partida', 'Armas', 'Mapas', 'Lineups', 'Guías'];

    return `
    <section class="tx-banner" style="background-image:url('${g.cover}')">
      <div class="tx-banner-inner">
        <div class="tx-left">
          <div class="tx-wordmark"><img src="${g.logo}" alt="${esc(g.title)}">${esc(g.title)}</div>
          <form class="tx-white-search" id="tracker-search">
            ${SVG.search}
            <input id="ts-input" type="text" placeholder="Buscar jugador o agente en ${esc(g.title)}..." autocomplete="off">
            <button type="submit">Buscar</button>
          </form>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
            <button class="btn ${isRunning ? 'btn-ok' : 'btn-red'}" data-play-game="${g.id}">${isRunning ? '' : SVG.play} ${ctaTxt}</button>
            <button class="btn btn-outline js-open-clip">Capturar clip</button>
          </div>
          <div class="tx-inline-stats">
            <span><b>45M+</b> Jugadores</span>
            <span><b>23M+</b> Partidas analizadas</span>
            <span><b>${esc(g.ping.split('·')[0].trim())}</b></span>
          </div>
        </div>

        <div class="podium-row">
          ${top3.map((r, i) => `
            <div class="pod-card p${i + 1}">
              <span class="pod-rank">#${r.pos}</span>
              <span class="pod-region">${regions[i] || 'LATAM'}</span>
              <div class="pod-av" style="background:${r.color}">${esc(r.player.charAt(0).toUpperCase())}</div>
              <b>${esc(r.player)}</b>
              <span class="pod-rr">${r.rr} RR</span>
              <button class="pod-foot" data-inspect-player="${esc(r.player)}">Ver perfil</button>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <div class="container">
      <!-- 2-Column Statistics & Training Videos / Clips -->
      <section class="tx-section">
        <div class="two-col">
          <div class="matte-card">
            <h3>Estadísticas</h3>
            <p class="matte-sub">Descubre qué agentes destacan en tasa de victoria, K/D y puntuación promedio en ${esc(g.title)}.</p>
            <table class="stat-table">
              <thead><tr><th>Agente</th><th>Win%</th><th>KD</th><th>Avg.Score</th></tr></thead>
              <tbody>
                ${agents.map((a) => `
                  <tr>
                    <td><div class="ag-cell"><span class="ag-badge" style="background:${a.color}">${esc(a.name.charAt(0))}</span>${esc(a.name)}</div></td>
                    <td>${esc(a.win)}</td>
                    <td>${esc(a.kd)}</td>
                    <td>${a.score}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
            <button class="card-foot-link" data-page="dashboard">Ver estadísticas completas</button>
          </div>

          <div class="matte-card">
            <h3>Videos de Entrenamiento y Clips</h3>
            <p class="matte-sub">Domina lineups, jugadas grabadas con VANTS Clipper y estrategias verificadas del circuito.</p>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${state.clips.slice(0, 3).map((c) => `
                <button class="clip-row" data-play-clip="${c.id}">
                  <div class="clip-thumb-sm"><img src="${c.thumb}" alt="${esc(c.title)}"><span>${SVG.play}</span></div>
                  <div class="clip-info">
                    <b>${esc(c.title)}</b>
                    <div class="tag-line">
                      <span class="dot-pill"><i style="background:var(--cyan)"></i>${esc(c.game)}</span>
                      <span class="dot-pill"><i style="background:var(--teal)"></i>${esc(c.tag)}</span>
                      <span class="dot-pill"><i style="background:var(--red)"></i>${esc(c.duration)}</span>
                    </div>
                  </div>
                </button>`).join('')}
            </div>
            <button class="card-foot-link js-open-clip">Grabar o subir nuevo clip</button>
          </div>
        </div>
      </section>

      <!-- The Latest — 3 Tall Editorial Showcase Cards -->
      <section style="padding-bottom:64px">
        <div class="latest-head"><b>Lo más reciente</b> Echa un vistazo a las novedades del circuito ahora mismo.</div>
        <div class="latest-grid">
          <button class="latest-card" data-page="dashboard">
            <img src="assets/poster-valorant.jpg" alt="Temporada 04">
            <div class="latest-cap"><small>Circuito Oficial</small><b>Copa VANTS LATAM · Split 04 abierta</b></div>
          </button>
          <button class="latest-card" data-page="integrations">
            <img src="assets/card-tournament.jpg" alt="Integraciones">
            <div class="latest-cap"><small>Ecosistema</small><b>Nuevos adaptadores y overlay en vivo</b></div>
          </button>
          <button class="latest-card" data-page="community">
            <img src="assets/hero-arena.jpg" alt="Comunidad">
            <div class="latest-cap"><small>Salas en vivo</small><b>Scrims 5v5 diarios y salas de voz</b></div>
          </button>
        </div>
      </section>

      <!-- Performance Section (Exact TRACKX Image 2) -->
      <section class="perf-wrap">
        <h2 class="perf-title">Desata tu potencial competitivo con VANTS TRACK</h2>
        <div class="chip-rows">
          ${chips.map((c) => `<button class="subtle-chip ${state.perfTab === c ? 'active' : ''}" data-ptab="${c}">${c}</button>`).join('')}
        </div>

        <div class="perf-grid">
          <div>
            <div class="rank-card">
              <div class="rank-tabs">
                <button class="rank-tab ${state.seasonTab === 'overall' ? 'active' : ''}" data-stab="overall">General</button>
                <button class="rank-tab ${state.seasonTab === 's4' ? 'active' : ''}" data-stab="s4">Temporada 4</button>
              </div>
              <div class="rank-hero">
                <div class="rank-gem">${SVG.diamond}</div>
                <div>
                  <b style="font-size:17px;display:block">${esc(state.user.rank || 'Diamante 3')}</b>
                  <span style="font-size:12px;color:var(--tx-3)">12W · 8L &nbsp; 60% WR</span>
                </div>
              </div>
              <div class="rank-kv">
                <div><span>Kills/Death</span><b>2.11</b></div>
                <div><span>Dmg/Round</span><b>164.2</b></div>
                <div><span>Headshot %</span><b>30.2%</b></div>
                <div><span>Combat Score</span><b>268</b></div>
                <div><span>KAST %</span><b>78.4%</b></div>
                <div><span>First Bloods</span><b>42</b></div>
              </div>
            </div>

            <div class="shots-card">
              <small>AVG. SHOTS% · ÚLTIMAS 30 PARTIDAS</small>
              <div class="shots-row">
                <svg width="78" height="78" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff" stroke-width="6"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#ef233c" stroke-width="6" stroke-dasharray="32 56" stroke-dashoffset="22"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#2dd4bf" stroke-width="6" stroke-dasharray="28 60" stroke-dashoffset="-10"/>
                </svg>
                <div class="shots-leg">
                  <span><b style="color:#2dd4bf">30.1%</b> Head hits</span>
                  <span><b style="color:#ffffff">50.1%</b> Body hits</span>
                  <span><b style="color:#ef233c">19.8%</b> Leg hits</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="match-summary">
              <div>
                <div class="ms-metrics">
                  <div><b>11W 8L</b><small>Últimas 20</small></div>
                  <div><b>58%</b><small>Winrate</small></div>
                  <div><b>1.28</b><small>K/D</small></div>
                  <div><b>322.2</b><small>Avg. Score</small></div>
                </div>
                <div class="ms-bar"><i></i></div>
              </div>
              <div class="ms-agents">
                <span class="ms-ag" style="background:#14c6d4">J</span>
                <span class="ms-ag" style="background:#7c3aed">C</span>
                <span class="ms-ag" style="background:#ef233c">R</span>
              </div>
            </div>

            <div class="match-list">
              ${MATCHES.map((m) => `
                <div class="match-row">
                  <div class="m-av" style="background:${m.color}">${m.agent}</div>
                  <div class="m-res ${m.res}"><b>${m.label}</b><small>${m.score}</small></div>
                  <div>
                    <div class="m-stats-top">
                      <div><b>${m.kills}</b><span>Kills</span></div>
                      <div><b>${m.hs}</b><span>Headshot</span></div>
                      <div><b>${m.kd}</b><span>KD</span></div>
                      <div><b>${m.avg}</b><span>Avg. Score</span></div>
                    </div>
                    <div class="m-thin-bar">
                      <div class="${m.res === 'win' ? 'pos' : 'neg'}" style="width:${m.pct}%"></div>
                    </div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>

    <div style="text-align:center;padding:44px 20px 56px;border-top:1px solid var(--line)">
      <p style="margin:0 0 18px;font-size:15px;color:var(--tx-2)">Mide tu rendimiento a lo largo del tiempo con el cliente nativo de escritorio</p>
      <button class="btn btn-red js-install-pwa">${SVG.win} Descargar ahora</button>
    </div>
    ${renderFooter()}`;
  }

  // ---------- Page: Perfil del Jugador ----------
  const WEAPONS = [
    { name: 'Vandal', type: 'Rifle principal', hs: '36.4% HS', kills: '1,482 kills' },
    { name: 'Phantom', type: 'Rifle silenciado', hs: '31.2% HS', kills: '964 kills' },
    { name: 'Operator', type: 'Francotirador', hs: '18.5% HS', kills: '412 kills' },
    { name: 'Sheriff', type: 'Pistola táctica', hs: '52.8% HS', kills: '338 kills' },
  ];

  const PROFILE_MATCHES = [
    { res: 'win', label: 'Victoria', map: 'Ascent', score: '13 - 8', agent: 'J', color: '#14c6d4', kills: 24, hs: '55%', kd: '1.84', avg: '322.2', pct: 84, rr: '+24 RR' },
    { res: 'win', label: 'Victoria', map: 'Bind', score: '13 - 10', agent: 'C', color: '#7cff3a', kills: 21, hs: '48%', kd: '1.42', avg: '286.4', pct: 74, rr: '+19 RR' },
    { res: 'loss', label: 'Derrota', map: 'Haven', score: '9 - 13', agent: 'R', color: '#ef233c', kills: 16, hs: '41%', kd: '0.94', avg: '214.0', pct: 46, rr: '-14 RR' },
    { res: 'win', label: 'Victoria', map: 'Split', score: '13 - 4', agent: 'O', color: '#f5a623', kills: 19, hs: '62%', kd: '2.11', avg: '341.8', pct: 91, rr: '+27 RR' },
    { res: 'win', label: 'Victoria', map: 'Lotus', score: '13 - 11', agent: 'J', color: '#14c6d4', kills: 26, hs: '44%', kd: '1.63', avg: '308.5', pct: 80, rr: '+22 RR' },
    { res: 'loss', label: 'Derrota', map: 'Sunset', score: '10 - 13', agent: 'S', color: '#a855f7', kills: 14, hs: '39%', kd: '0.88', avg: '198.2', pct: 42, rr: '-16 RR' },
  ];

  const SEASON_HISTORY = [
    { id: 's4', name: 'Temporada 4 · Split Actual', rank: 'Radiante · 2480 RR', record: '98W - 54L', wr: '64.2%', kd: '1.48', acs: '274' },
    { id: 's3', name: 'Temporada 3 · Split 02', rank: 'Inmortal III · 2310 RR', record: '86W - 55L', wr: '61.0%', kd: '1.41', acs: '261' },
    { id: 's2', name: 'Temporada 2 · Split 01', rank: 'Inmortal II · 2040 RR', record: '74W - 49L', wr: '60.2%', kd: '1.36', acs: '249' },
    { id: 's1', name: 'Temporada 1 · Lanzamiento', rank: 'Diamante III · 1780 RR', record: '62W - 40L', wr: '60.8%', kd: '1.31', acs: '238' },
  ];

  const CAREER_MATCHES = [
    { res: 'win', label: 'Victoria', game: 'VALORANT', map: 'Ascent', score: '13 - 8', agent: 'J', color: '#14c6d4', kills: 24, hs: '55%', kd: '1.84', avg: '322.2', pct: 84, rr: '+24 RR' },
    { res: 'win', label: 'Victoria', game: 'Apex Legends', map: 'World\'s Edge', score: '#1 · Squad', agent: 'H', color: '#7c3aed', kills: 11, hs: '38%', kd: '3.67', avg: '2,480 DMG', pct: 92, rr: '+185 LP' },
    { res: 'win', label: 'Victoria', game: 'VALORANT', map: 'Bind', score: '13 - 10', agent: 'C', color: '#7cff3a', kills: 21, hs: '48%', kd: '1.42', avg: '286.4', pct: 74, rr: '+19 RR' },
    { res: 'loss', label: 'Derrota', game: 'VALORANT', map: 'Haven', score: '9 - 13', agent: 'R', color: '#ef233c', kills: 16, hs: '41%', kd: '0.94', avg: '214.0', pct: 46, rr: '-14 RR' },
    { res: 'win', label: 'Victoria', game: 'Fortnite', map: 'Ranked Zero Build', score: '#1 · Crown', agent: 'F', color: '#3b82f6', kills: 9, hs: '44%', kd: '4.50', avg: '1,910 DMG', pct: 88, rr: '+34%' },
    { res: 'win', label: 'Victoria', game: 'VALORANT', map: 'Split', score: '13 - 4', agent: 'O', color: '#f5a623', kills: 19, hs: '62%', kd: '2.11', avg: '341.8', pct: 91, rr: '+27 RR' },
    { res: 'loss', label: 'Derrota', game: 'Apex Legends', map: 'Storm Point', score: '#6 · Trios', agent: 'W', color: '#ef233c', kills: 4, hs: '29%', kd: '1.00', avg: '940 DMG', pct: 38, rr: '-20 LP' },
    { res: 'win', label: 'Victoria', game: 'VALORANT', map: 'Lotus', score: '13 - 11', agent: 'J', color: '#14c6d4', kills: 26, hs: '44%', kd: '1.63', avg: '308.5', pct: 80, rr: '+22 RR' },
  ];

  const TOURNEY_HISTORY = [
    { name: 'Copa VANTS Split 04 · LATAM', game: 'VALORANT', place: '1er Lugar', prize: '$1,500 USD', badge: 'gold', date: 'Nov 2026' },
    { name: 'Liga VANTS Norte · Playoffs S3', game: 'VALORANT', place: '2do Lugar', prize: '$950 USD', badge: 'teal', date: 'Sep 2026' },
    { name: 'Invitational Caracas 5v5', game: 'VALORANT', place: 'Campeón · MVP', prize: '$1,200 USD', badge: 'gold', date: 'Jul 2026' },
    { name: 'Arena Blitz Open Cup', game: 'Apex Legends', place: 'Top 3', prize: '$600 USD', badge: 'red', date: 'May 2026' },
  ];

  function renderProfilePage() {
    const vp = state.viewedPlayer;
    const isMe = !vp;
    const p = isMe
      ? {
          handle: state.user.handle || 'Jhoan_VANTS',
          tag: state.user.tag || '#VANTS',
          rank: state.user.rank || 'Radiante · 2480 RR',
          peakRank: state.user.peakRank || 'Radiante · Top 500 LATAM',
          team: state.user.team || 'VANTS Elite VE',
          region: state.user.region || 'Venezuela · LATAM',
          mainRole: state.user.mainRole || 'Duelista / IGL',
          bio: state.user.bio || 'Jugador competitivo del circuito VANTS LATAM. Scrims diarios 5v5 y torneos oficiales.',
          avatar: state.user.avatar,
          color: state.user.color || '#ef233c',
          wr: '64.2%',
          kd: '1.48',
          hs: '32.4%',
          acs: '274',
          rrPct: 84,
        }
      : {
          handle: vp.player,
          tag: '#LATAM',
          rank: `${vp.tier} · ${vp.rr} RR`,
          peakRank: `${vp.tier} · Top ${vp.pos} LATAM`,
          team: vp.team,
          region: 'LATAM Circuito',
          mainRole: 'Competidor Pro',
          bio: `Jugador del circuito oficial VANTS LATAM en ${vp.team}. Posición #${vp.pos} en la tabla Ranked actual.`,
          avatar: null,
          color: vp.color || '#ef233c',
          wr: vp.wr || '62%',
          kd: '1.52',
          hs: '34.1%',
          acs: '281',
          rrPct: Math.min(98, Math.round((vp.rr / 2800) * 100)),
        };

    const season = state.profileSeason || 's4';
    const filteredMatches = PROFILE_MATCHES.filter((m) => state.profileMatchFilter === 'all' || m.res === state.profileMatchFilter);
    const filteredCareer = CAREER_MATCHES.filter((m) => state.profileMatchFilter === 'all' || m.res === state.profileMatchFilter);
    const totalHours = state.games.reduce((a, g) => a + Number(g.hours || 0), 0).toFixed(1);
    const playerClips = state.clips.slice(0, 3);
    const agents = AGENT_STATS.VALORANT;
    const lbPos = state.leaderboard.find((r) => r.player === p.handle)?.pos || (vp ? vp.pos : 4);

    let tabBody = '';

    if (season === 's4') {
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Winrate · Split 04</small><b>${esc(p.wr)}</b><span>Top 4% LATAM</span></div>
        <div class="kpi-box"><small>K/D Ratio</small><b>${esc(p.kd)}</b><span>Últimas 30 partidas</span></div>
        <div class="kpi-box"><small>Headshot %</small><b>${esc(p.hs)}</b><span>Precisión verificada</span></div>
        <div class="kpi-box"><small>Avg. Combat Score</small><b>${esc(p.acs)}</b><span>Impacto por ronda</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="rank-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px;font-weight:600;color:var(--tx-3);text-transform:uppercase;font-family:var(--f-mono)">Rango competitivo</span>
              <span class="prof-pill red">SPLIT 04</span>
            </div>
            <div class="rank-hero">
              <div class="rank-gem">${SVG.diamond}</div>
              <div>
                <b style="font-size:18px;display:block">${esc(p.rank)}</b>
                <span style="font-size:12px;color:var(--tx-3)">Progreso hacia siguiente división</span>
              </div>
            </div>
            <div class="rr-track"><div class="rr-fill" style="width:${p.rrPct}%"></div></div>
            <div class="rank-kv">
              <div><span>Dmg/Ronda</span><b>164.2</b></div>
              <div><span>KAST %</span><b>78.4%</b></div>
              <div><span>First Bloods</span><b>48</b></div>
              <div><span>Clutches</span><b>19</b></div>
            </div>
          </div>

          <div class="shots-card" style="margin-top:0">
            <small>AVG. SHOTS% · ÚLTIMAS 30 PARTIDAS</small>
            <div class="shots-row">
              <svg width="78" height="78" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff" stroke-width="6"/>
                <circle cx="18" cy="18" r="14" fill="none" stroke="#ef233c" stroke-width="6" stroke-dasharray="30 58" stroke-dashoffset="22"/>
                <circle cx="18" cy="18" r="14" fill="none" stroke="#2dd4bf" stroke-width="6" stroke-dasharray="30 58" stroke-dashoffset="-8"/>
              </svg>
              <div class="shots-leg">
                <span><b style="color:#2dd4bf">${esc(p.hs)}</b> Head hits</span>
                <span><b style="color:#ffffff">48.8%</b> Body hits</span>
                <span><b style="color:#ef233c">18.8%</b> Leg hits</span>
              </div>
            </div>
          </div>

          <div class="matte-card">
            <h3>Armas Principales</h3>
            <div>
              ${WEAPONS.map((w) => `
                <div class="weapon-row">
                  <div><b>${esc(w.name)}</b><small>${esc(w.type)}</small></div>
                  <div class="weapon-stats"><span>${esc(w.hs)}</span>${esc(w.kills)}</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="matte-card">
            <h3>Insignias y Logros</h3>
            <div class="ach-grid">
              <div class="ach-item"><small>VERIFICADO</small><b>Anti-Cheat OK</b></div>
              <div class="ach-item"><small>CIRCUITO</small><b>Split 04 LATAM</b></div>
              <div class="ach-item"><small>CLIPPER</small><b>${state.clips.length} Clips 60FPS</b></div>
              <div class="ach-item"><small>EQUIPO</small><b>${esc(p.team)}</b></div>
            </div>
          </div>
        </div>

        <div class="prof-col">
          <div class="matte-card">
            <div class="match-filter-bar">
              <div>
                <h3>Historial de Partidas · Temporada 4</h3>
                <p class="matte-sub" style="margin-top:4px">Rendimiento del Split actual verificado por el adaptador de partidas</p>
              </div>
              <div class="mf-pills">
                <button class="subtle-chip ${state.profileMatchFilter === 'all' ? 'active' : ''}" data-mfilter="all">Todas</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'win' ? 'active' : ''}" data-mfilter="win">Victorias</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'loss' ? 'active' : ''}" data-mfilter="loss">Derrotas</button>
              </div>
            </div>

            <div class="match-list" style="border:0;padding:0">
              ${filteredMatches.map((m) => `
                <div class="match-row">
                  <div class="m-av" style="background:${m.color}">${m.agent}</div>
                  <div class="m-res ${m.res}"><b>${m.label}</b><small>${esc(m.map)} · ${m.score}</small></div>
                  <div>
                    <div class="m-stats-top">
                      <div><b>${m.kills}</b><span>Kills</span></div>
                      <div><b>${m.hs}</b><span>HS</span></div>
                      <div><b>${m.kd}</b><span>KD</span></div>
                      <div><b>${m.avg}</b><span>ACS</span></div>
                      <div style="margin-left:auto"><b style="color:${m.res === 'win' ? 'var(--teal)' : '#ff6b7d'}">${m.rr}</b><span>Cambio</span></div>
                    </div>
                    <div class="m-thin-bar">
                      <div class="${m.res === 'win' ? 'pos' : 'neg'}" style="width:${m.pct}%"></div>
                    </div>
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="matte-card">
            <h3>Agentes Más Jugados</h3>
            <table class="stat-table">
              <thead><tr><th>Agente</th><th>Win%</th><th>KD</th><th>ACS</th></tr></thead>
              <tbody>
                ${agents.map((a) => `
                  <tr>
                    <td><div class="ag-cell"><span class="ag-badge" style="background:${a.color}">${esc(a.name.charAt(0))}</span>${esc(a.name)}</div></td>
                    <td>${esc(a.win)}</td>
                    <td>${esc(a.kd)}</td>
                    <td>${a.score}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
    } else if (season === 'overall') {
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Partidas Totales</small><b>518</b><span>4 temporadas registradas</span></div>
        <div class="kpi-box"><small>Winrate Global</small><b>61.8%</b><span>320 victorias · 198 derrotas</span></div>
        <div class="kpi-box"><small>K/D de Carrera</small><b>1.41</b><span>Promedio multi-juego</span></div>
        <div class="kpi-box"><small>Horas Registradas</small><b>${totalHours} h</b><span>Sincronizadas en Launcher</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3>Trayectoria por Temporada</h3>
              <span class="prof-pill">GLOBAL</span>
            </div>
            <div>
              ${SEASON_HISTORY.map((s) => `
                <div class="season-row">
                  <div>
                    <b>${esc(s.name)}</b>
                    <small>${esc(s.rank)} · ${esc(s.record)}</small>
                  </div>
                  <div class="weapon-stats">
                    <span>${esc(s.wr)} WR</span>
                    KD ${esc(s.kd)} · ACS ${esc(s.acs)}
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="matte-card">
            <h3>Actividad por Juego</h3>
            <div>
              ${state.games.map((g) => `
                <div class="game-hist-row">
                  <div>
                    <b>${esc(g.title)}</b>
                    <small>${g.hours || 0} h · ${g.status === 'installed' ? 'Instalado' : 'Disponible'}</small>
                  </div>
                  <button class="btn btn-outline btn-sm" data-open-game="${g.id}">Ver Tracker</button>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="prof-col">
          <div class="matte-card">
            <div class="match-filter-bar">
              <div>
                <h3>Historial General Multi-Juego</h3>
                <p class="matte-sub" style="margin-top:4px">Registro consolidado de partidas en todos los títulos conectados a VANTS</p>
              </div>
              <div class="mf-pills">
                <button class="subtle-chip ${state.profileMatchFilter === 'all' ? 'active' : ''}" data-mfilter="all">Todas</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'win' ? 'active' : ''}" data-mfilter="win">Victorias</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'loss' ? 'active' : ''}" data-mfilter="loss">Derrotas</button>
              </div>
            </div>

            <div class="match-list" style="border:0;padding:0">
              ${filteredCareer.map((m) => `
                <div class="match-row">
                  <div class="m-av" style="background:${m.color}">${m.agent}</div>
                  <div class="m-res ${m.res}"><b>${m.label}</b><small>${esc(m.game)} · ${esc(m.map)} (${m.score})</small></div>
                  <div>
                    <div class="m-stats-top">
                      <div><b>${m.kills}</b><span>Kills</span></div>
                      <div><b>${m.hs}</b><span>HS</span></div>
                      <div><b>${m.kd}</b><span>KD</span></div>
                      <div><b>${m.avg}</b><span>Impacto</span></div>
                      <div style="margin-left:auto"><b style="color:${m.res === 'win' ? 'var(--teal)' : '#ff6b7d'}">${m.rr}</b><span>Progreso</span></div>
                    </div>
                    <div class="m-thin-bar">
                      <div class="${m.res === 'win' ? 'pos' : 'neg'}" style="width:${m.pct}%"></div>
                    </div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    } else {
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Torneos Abiertos</small><b>${state.tournaments.length}</b><span>Circuito VANTS Split 04</span></div>
        <div class="kpi-box"><small>Títulos Ganados</small><b>3</b><span>Circuito Oficial LATAM</span></div>
        <div class="kpi-box"><small>Premios Acumulados</small><b>$4,250</b><span>USD verificados</span></div>
        <div class="kpi-box"><small>Posición Circuito</small><b>#${lbPos}</b><span>Tabla Ranked LATAM</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3>Escuadra Oficial</h3>
              <span class="prof-pill red">ACTIVA</span>
            </div>
            <div class="rank-kv" style="margin-top:4px">
              <div><span>Equipo</span><b>${esc(p.team)}</b></div>
              <div><span>Rol</span><b>${esc(p.mainRole)}</b></div>
              <div><span>Anti-Cheat</span><b style="color:var(--teal)">Verificado</b></div>
              <div><span>Región</span><b>${esc(p.region)}</b></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
              <button class="btn btn-outline btn-sm js-go-tourney-chat">Sala #torneos-activos</button>
              <button class="btn btn-outline btn-sm" data-pseason="dashboard">Dashboard HQ</button>
            </div>
          </div>

          <div class="matte-card">
            <h3>Palmarés Reciente</h3>
            <div>
              ${TOURNEY_HISTORY.map((th) => `
                <div class="season-row">
                  <div>
                    <b>${esc(th.name)}</b>
                    <small>${esc(th.game)} · ${esc(th.date)}</small>
                  </div>
                  <div class="weapon-stats">
                    <span class="t-badge ${th.badge}">${esc(th.place)}</span>
                    <div style="margin-top:4px">${esc(th.prize)}</div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div>
                <h3>Torneos VANTS Abiertos</h3>
                <p class="matte-sub" style="margin-top:4px">Inscribe a ${esc(p.team)} en vivo y sincroniza brackets con el servidor</p>
              </div>
              <button class="btn btn-outline btn-sm" data-pseason="dashboard">Gestionar todos</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px">
              ${state.tournaments.map((t) => `
                <div class="tourney-card">
                  <div>
                    <b style="font-size:15px;color:#fff;display:block">${esc(t.title)}</b>
                    <div class="tourney-meta">
                      <span>${esc(t.game)}</span>
                      <span>·</span>
                      <span style="color:var(--teal);font-weight:600">${esc(t.prize)}</span>
                      <span>·</span>
                      <span>${(t.teams || []).length}/${t.slotsMax} equipos</span>
                    </div>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center">
                    <button class="btn btn-red btn-sm" data-join-t="${t.id}">Inscribir equipo</button>
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="matte-card">
            <h3>Tabla Ranked del Circuito</h3>
            <table class="stat-table">
              <thead><tr><th>#</th><th>Jugador</th><th>Equipo</th><th>WR</th><th>RR</th><th></th></tr></thead>
              <tbody>
                ${state.leaderboard.map((r) => `
                  <tr>
                    <td style="font-family:var(--f-mono);color:var(--red);font-weight:700">#${r.pos}</td>
                    <td style="color:#fff;font-weight:500">${esc(r.player)}</td>
                    <td>${esc(r.team)}</td>
                    <td>${esc(r.wr)}</td>
                    <td style="font-family:var(--f-mono);color:var(--teal);font-weight:600">${r.rr}</td>
                    <td style="text-align:right"><button class="btn btn-outline btn-sm" data-inspect-player="${esc(r.player)}">Ver perfil</button></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
    }

    if (season === 'integrations') {
      const categories = ['Adaptadores', 'Overlays', 'Clipper', 'Anti-Cheat', 'Comunidad', 'Audio & Voz'];
      const q = state.intQuery.trim().toLowerCase();
      const list = INTEGRATIONS.filter((it) => {
        const catOk = state.intCats.size === 0 || state.intCats.has(it.cat);
        const qOk = !q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q);
        return catOk && qOk;
      });
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Integraciones Activas</small><b>${state.installedInts.size}</b><span>Sincronizadas con tu perfil</span></div>
        <div class="kpi-box"><small>Catálogo Disponible</small><b>${INTEGRATIONS.length}</b><span>Adaptadores y overlays</span></div>
        <div class="kpi-box"><small>Adaptador Principal</small><b>Riot API</b><span>Telemetría 128Hz</span></div>
        <div class="kpi-box"><small>Estado Anti-Cheat</small><b>OK</b><span>Kernel Guard verificado</span></div>
      </div>

      <div class="prof-int-split">
        <aside class="astro-sidebar">
          <div class="astro-search">
            ${SVG.search}
            <input id="int-search" value="${esc(state.intQuery)}" placeholder="Buscar integración..." autocomplete="off">
          </div>

          <div>
            <div class="filter-head">
              <h2>Filtros</h2>
              <button class="js-reset-int">restablecer</button>
            </div>
            <div style="margin-top:16px;font-family:var(--f-mono);font-size:12px;color:var(--tx-2)">Categorías</div>
            <div class="cat-list">
              ${categories.map((cat) => {
                const on = state.intCats.has(cat);
                return `
                <button class="cat-check ${on ? 'on' : ''}" data-intcat="${esc(cat)}">
                  <span class="cat-box">${on ? SVG.check : ''}</span>
                  <span>${esc(cat)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="submit-box">
            <h3>Proponer integración</h3>
            <p>¿Creaste un overlay, adaptador o plugin para VANTS? Compártelo con la comunidad.</p>
            <button class="btn btn-red btn-sm" data-page="community">Proponer en Comunidad</button>
          </div>
        </aside>

        <div>
          <div class="prof-int-grid">
            ${list.map((it) => {
              const inst = state.installedInts.has(it.id);
              return `
              <article class="astro-card ${inst ? 'installed-card' : ''}" data-toggle-int="${it.id}" style="cursor:pointer">
                ${it.isNew ? '<span class="astro-ribbon">NEW</span>' : ''}
                <div class="astro-icon-circle" ${it.iconBg ? `style="background:${it.iconBg}"` : ''}><img src="${it.icon}" alt="${esc(it.name)}"></div>
                <h3>${esc(it.name)} ${it.official ? SVG.verified : ''}</h3>
                <p>${esc(it.desc)}</p>
                <div class="astro-card-foot">
                  <span>${SVG.dl} ${esc(it.dl)}</span>
                  <span style="color:${inst ? 'var(--teal)' : 'var(--tx-3)'}">${inst ? 'ACTIVO' : 'INSTALAR'}</span>
                </div>
              </article>`;
            }).join('')}
          </div>
          ${!list.length ? '<p style="color:var(--tx-3);font-size:14px">No se encontraron integraciones con ese filtro.</p>' : ''}
        </div>
      </div>`;
    } else if (season === 'dashboard') {
      const totalMsgs = Object.values(state.messagesByKey).reduce((a, b) => a + b.length, 0);
      const totalTeams = state.tournaments.reduce((a, t) => a + (t.teams ? t.teams.length : 0), 0);
      const voiceUsers = Object.values(state.voiceRooms).reduce((a, b) => a + b.length, 0);
      const totalPrize = state.tournaments.reduce((a, t) => {
        const m = String(t.prize || '').replace(/,/g, '').match(/(\d+)/);
        return a + (m ? Number(m[1]) : 0);
      }, 0);
      tabBody = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:20px">Dashboard Operativo · ${esc(p.handle)}</h2>
          <p style="font-size:13px;color:var(--tx-3);margin-top:4px">Control de torneos, tabla Ranked LATAM y anuncios en tiempo real desde tu perfil.</p>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-open-rank">+ Actualizar Ranked</button>
          <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
        </div>
      </div>

      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Mensajes en vivo</small><b>${totalMsgs}</b><span>${state.staticMode ? 'Guardado en navegador' : 'Sincronizado por SSE'}</span></div>
        <div class="kpi-box"><small>Equipos inscritos</small><b>${totalTeams}</b><span>En ${state.tournaments.length} torneos</span></div>
        <div class="kpi-box"><small>Jugadores en voz</small><b>${voiceUsers}</b><span>Salas competitivas</span></div>
        <div class="kpi-box"><small>Bolsa de premios</small><b>$${totalPrize.toLocaleString('en-US')}</b><span>USD Split 04</span></div>
      </div>

      <div class="two-col">
        <div class="matte-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>Torneos Abiertos</h3>
            <button class="btn btn-outline btn-sm js-open-create-t">+ Nuevo</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${state.tournaments.map((t) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)">
                <div>
                  <b style="font-size:14px;display:block">${esc(t.title)}</b>
                  <span style="font-size:12px;color:var(--tx-3)">${esc(t.game)} · ${esc(t.prize)} · ${(t.teams || []).length}/${t.slotsMax} equipos</span>
                </div>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-red btn-sm" data-join-t="${t.id}">Inscribir</button>
                  <button class="btn btn-outline btn-sm" data-del-t="${t.id}">Eliminar</button>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="matte-card">
          <h3>Tabla Ranked LATAM</h3>
          <table class="stat-table">
            <thead><tr><th>#</th><th>Jugador</th><th>Equipo</th><th>WR</th><th>RR</th><th></th></tr></thead>
            <tbody>
              ${state.leaderboard.map((r) => `
                <tr>
                  <td style="font-family:var(--f-mono);color:var(--red);font-weight:700">#${r.pos}</td>
                  <td style="color:#fff;font-weight:500">${esc(r.player)}</td>
                  <td>${esc(r.team)}</td>
                  <td>${esc(r.wr)}</td>
                  <td style="font-family:var(--f-mono);color:var(--teal);font-weight:600">${r.rr}</td>
                  <td style="text-align:right"><button class="btn btn-outline btn-sm" data-inspect-player="${esc(r.player)}">Perfil</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="matte-card">
        <h3>Publicar Anuncio Global</h3>
        <form id="ann-form" style="display:grid;grid-template-columns:220px 1fr auto;gap:12px;align-items:center">
          <select id="ann-channel" style="height:40px;border-radius:6px;border:1px solid var(--line);background:var(--bg);padding:0 12px;color:#fff">
            <option value="anuncios-circuito"># anuncios-circuito</option>
            <option value="sala-general"># sala-general</option>
            <option value="torneos-activos"># torneos-activos</option>
          </select>
          <input id="ann-text" required placeholder="Escribe un anuncio oficial para transmitir en vivo..." style="height:40px;border-radius:6px;border:1px solid var(--line);background:var(--bg);padding:0 14px;color:#fff;outline:none">
          <button type="submit" class="btn btn-red">Publicar</button>
        </form>
      </div>`;
    } else if (season === 'clips') {
      const totalLikes = state.clips.reduce((a, c) => a + Number(c.likes || 0), 0);
      tabBody = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:20px">Clips Destacados · VANTS Clipper</h2>
          <p style="font-size:13px;color:var(--tx-3);margin-top:4px">Mejores jugadas a 60 FPS capturadas y compartidas desde tu perfil.</p>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-go-clips-chat">Canal #clips-jugadas</button>
          <button class="btn btn-red btn-sm js-open-clip">+ Subir clip</button>
        </div>
      </div>

      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Clips Publicados</small><b>${state.clips.length}</b><span>Galería del perfil</span></div>
        <div class="kpi-box"><small>Me Gusta Totales</small><b>${totalLikes}</b><span>Reacciones verificadas</span></div>
        <div class="kpi-box"><small>Calidad Clipper</small><b>1080p60</b><span>Sin impacto en FPS</span></div>
        <div class="kpi-box"><small>Canal Vinculado</small><b>#clips</b><span>Compartido automático</span></div>
      </div>

      <div class="clips-grid">
        ${state.clips.map((c) => `
          <article class="clip-card">
            <button type="button" class="clip-card-thumb" data-play-clip="${c.id}">
              <img src="${c.thumb}" alt="${esc(c.title)}">
              <div class="clip-play-pill"><span>${SVG.play}</span></div>
              <span class="clip-dur">${esc(c.duration)}</span>
            </button>
            <div class="clip-card-body">
              <div class="tag-line">
                <span class="dot-pill"><i style="background:var(--cyan)"></i>${esc(c.game)}</span>
                <span class="dot-pill"><i style="background:var(--teal)"></i>${esc(c.tag || '60FPS')}</span>
              </div>
              <h4>${esc(c.title)}</h4>
              <div class="clip-card-foot">
                <span>${esc(c.author)} · ${esc(c.time || 'Reciente')}</span>
                <button type="button" class="clip-like-btn ${c.liked ? 'liked' : ''}" data-like-clip="${c.id}">${c.liked ? '♥' : '♡'} ${c.likes || 0}</button>
              </div>
            </div>
          </article>`).join('')}
      </div>`;
    }

    return `
    <section class="prof-banner">
      <div class="container">
        <div class="prof-head">
          <div class="prof-id">
            <div class="prof-av-wrap">
              ${isMe
                ? `<button type="button" class="prof-av-btn js-open-photo" title="Cambiar foto de perfil">
                     <div class="prof-av" style="background:${p.color}">
                       ${p.avatar ? `<img src="${p.avatar}" alt="${esc(p.handle)}">` : esc(p.handle.charAt(0).toUpperCase())}
                     </div>
                     <span class="prof-av-edit">${SVG.camera}<span>Cambiar</span></span>
                   </button>`
                : `<div class="prof-av" style="background:${p.color}">
                     ${p.avatar ? `<img src="${p.avatar}" alt="${esc(p.handle)}">` : esc(p.handle.charAt(0).toUpperCase())}
                   </div>`}
              <span class="prof-online" title="En línea"></span>
            </div>
            <div>
              <div class="prof-name-row">
                <h1>${esc(p.handle)}</h1>
                <span class="prof-tag">${esc(p.tag)}</span>
                ${SVG.verified}
                <span class="prof-pill red">${esc(p.team)}</span>
                <span class="prof-pill">${esc(p.mainRole)}</span>
              </div>
              <p class="prof-bio">${esc(p.bio)}</p>
              <div class="prof-meta">
                <span>Región: <b>${esc(p.region)}</b></span>
                <span>Rango máximo: <b>${esc(p.peakRank)}</b></span>
                <span>Horas registradas: <b>${totalHours} h</b></span>
                <span>Torneos activos: <b>${state.tournaments.length}</b></span>
              </div>
            </div>
          </div>

          <div class="prof-actions">
            ${isMe
              ? `<button class="btn btn-red btn-sm js-open-auth">Editar perfil</button>
                 <button class="btn btn-outline btn-sm js-open-photo">${SVG.camera} Cambiar foto</button>
                 <button class="btn btn-outline btn-sm js-share-profile">Compartir</button>
                 <button class="btn btn-outline btn-sm js-open-clip">Subir clip</button>`
              : `<button class="btn btn-red btn-sm js-my-profile">Volver a mi perfil</button>
                 <button class="btn btn-outline btn-sm js-share-profile">Copiar ID</button>`}
          </div>
        </div>
      </div>
    </section>

    <div class="prof-tabs-bar">
      <div class="prof-tabs-inner">
        <nav class="prof-tabs" aria-label="Secciones del perfil">
          <a href="#perfil/temporada-4" class="prof-tab ${season === 's4' ? 'active' : ''}" data-pseason="s4">Temporada 4 · Split Actual</a>
          <a href="#perfil/historial" class="prof-tab ${season === 'overall' ? 'active' : ''}" data-pseason="overall">Historial General</a>
          <a href="#perfil/torneos" class="prof-tab ${season === 'comp' ? 'active' : ''}" data-pseason="comp">Torneos VANTS</a>
          <a href="#perfil/integraciones" class="prof-tab ${season === 'integrations' ? 'active' : ''}" data-pseason="integrations">Integraciones</a>
          <a href="#perfil/dashboard" class="prof-tab ${season === 'dashboard' ? 'active' : ''}" data-pseason="dashboard">Dashboard</a>
          <a href="#perfil/clips" class="prof-tab ${season === 'clips' ? 'active' : ''}" data-pseason="clips">Clips Destacados</a>
        </nav>
        <button class="btn btn-outline btn-sm" data-page="tracker">Abrir Tracker</button>
      </div>
    </div>

    <main class="container prof-main">
      ${tabBody}
    </main>
    ${renderFooter()}`;
  }

  // ---------- Page 3: Integraciones (Exact Astro.build/integrations Architecture) ----------
  function renderIntegrationsPage() {
    const categories = ['Adaptadores', 'Overlays', 'Clipper', 'Anti-Cheat', 'Comunidad', 'Audio & Voz'];
    const q = state.intQuery.trim().toLowerCase();
    const list = INTEGRATIONS.filter((it) => {
      const catOk = state.intCats.size === 0 || state.intCats.has(it.cat);
      const qOk = !q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q);
      return catOk && qOk;
    });

    return `
    <section class="astro-hero">
      <h1>Potencia tu setup al máximo con integraciones</h1>
      <p>Conecta adaptadores de juegos, overlays competitivos, anti-cheat y VANTS Clipper en un clic.</p>
    </section>

    <div class="astro-split">
      <aside class="astro-sidebar">
        <div class="astro-search">
          ${SVG.search}
          <input id="int-search" value="${esc(state.intQuery)}" placeholder="Buscar una integración..." autocomplete="off">
        </div>

        <div>
          <div class="filter-head">
            <h2>Filtros</h2>
            <button class="js-reset-int">restablecer</button>
          </div>
          <div style="margin-top:16px;font-family:var(--f-mono);font-size:12px;color:var(--tx-2)">Categorías</div>
          <div class="cat-list">
            ${categories.map((cat) => {
              const on = state.intCats.has(cat);
              return `
              <button class="cat-check ${on ? 'on' : ''}" data-intcat="${esc(cat)}">
                <span class="cat-box">${on ? SVG.check : ''}</span>
                <span>${esc(cat)}</span>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="submit-box">
          <h3>Enviar una integración</h3>
          <p>¿Creaste un overlay, adaptador de juego o herramienta para VANTS? Compártela con la comunidad.</p>
          <button class="btn btn-red btn-sm" data-page="community">Proponer en Comunidad</button>
        </div>
      </aside>

      <main class="astro-grid-wrap">
        <div class="astro-grid">
          ${list.map((it) => {
            const inst = state.installedInts.has(it.id);
            return `
            <article class="astro-card ${inst ? 'installed-card' : ''}" data-toggle-int="${it.id}" style="cursor:pointer">
              ${it.isNew ? '<span class="astro-ribbon">NEW</span>' : ''}
              <div class="astro-icon-circle" ${it.iconBg ? `style="background:${it.iconBg}"` : ''}><img src="${it.icon}" alt="${esc(it.name)}"></div>
              <h3>${esc(it.name)} ${it.official ? SVG.verified : ''}</h3>
              <p>${esc(it.desc)}</p>
              <div class="astro-card-foot">
                <span>${SVG.dl} ${esc(it.dl)}</span>
                <span style="color:${inst ? 'var(--teal)' : 'var(--tx-3)'}">${inst ? 'ACTIVO' : 'INSTALAR'}</span>
              </div>
            </article>`;
          }).join('')}
        </div>
        ${!list.length ? '<p style="color:var(--tx-3);font-size:14px">No se encontraron integraciones con ese filtro.</p>' : ''}
      </main>
    </div>
    ${renderFooter()}`;
  }

  // ---------- Page 4: Dashboard (Clean Architectural Operations Panel) ----------
  function renderDashboardPage() {
    const totalMsgs = Object.values(state.messagesByKey).reduce((a, b) => a + b.length, 0);
    const totalTeams = state.tournaments.reduce((a, t) => a + (t.teams ? t.teams.length : 0), 0);
    const voiceUsers = Object.values(state.voiceRooms).reduce((a, b) => a + b.length, 0);
    const totalPrize = state.tournaments.reduce((a, t) => {
      const m = String(t.prize || '').replace(/,/g, '').match(/(\d+)/);
      return a + (m ? Number(m[1]) : 0);
    }, 0);

    return `
    <section class="astro-hero" style="padding:56px 32px 48px">
      <h1>Dashboard Operativo · VANTS HQ</h1>
      <p>Control en tiempo real de torneos, tabla Ranked LATAM y anuncios del circuito competitivo.</p>
    </section>

    <main class="container" style="padding-top:40px;padding-bottom:72px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:24px;flex-wrap:wrap">
        <h2 style="font-size:20px">Métricas en vivo</h2>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-open-rank">+ Actualizar Ranked</button>
          <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
        </div>
      </div>

      <div class="kpi-row">
        <div class="kpi-box"><small>Mensajes en vivo</small><b>${totalMsgs}</b><span>Sincronizado por SSE</span></div>
        <div class="kpi-box"><small>Equipos inscritos</small><b>${totalTeams}</b><span>En ${state.tournaments.length} torneos</span></div>
        <div class="kpi-box"><small>Jugadores en voz</small><b>${voiceUsers}</b><span>Salas competitivas</span></div>
        <div class="kpi-box"><small>Bolsa de premios</small><b>$${totalPrize.toLocaleString('en-US')}</b><span>USD Split 04</span></div>
      </div>

      <div class="two-col">
        <div class="matte-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>Torneos Abiertos</h3>
            <button class="btn btn-outline btn-sm js-open-create-t">+ Nuevo</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${state.tournaments.map((t) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)">
                <div>
                  <b style="font-size:14px;display:block">${esc(t.title)}</b>
                  <span style="font-size:12px;color:var(--tx-3)">${esc(t.game)} · ${esc(t.prize)} · ${t.teams.length}/${t.slotsMax} equipos</span>
                </div>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-red btn-sm" data-join-t="${t.id}">Inscribir</button>
                  <button class="btn btn-outline btn-sm" data-del-t="${t.id}">Eliminar</button>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="matte-card">
          <h3>Tabla Ranked LATAM</h3>
          <table class="stat-table">
            <thead><tr><th>#</th><th>Jugador</th><th>Equipo</th><th>WR</th><th>RR</th></tr></thead>
            <tbody>
              ${state.leaderboard.map((r) => `
                <tr>
                  <td style="font-family:var(--f-mono);color:var(--red);font-weight:700">#${r.pos}</td>
                  <td style="color:#fff;font-weight:500">${esc(r.player)}</td>
                  <td>${esc(r.team)}</td>
                  <td>${esc(r.wr)}</td>
                  <td style="font-family:var(--f-mono);color:var(--teal);font-weight:600">${r.rr}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="matte-card" style="margin-top:28px">
        <h3>Publicar Anuncio Global</h3>
        <form id="ann-form" style="display:grid;grid-template-columns:220px 1fr auto;gap:12px;align-items:center">
          <select id="ann-channel" style="height:40px;border-radius:6px;border:1px solid var(--line);background:var(--bg);padding:0 12px;color:#fff">
            <option value="anuncios-circuito"># anuncios-circuito</option>
            <option value="sala-general"># sala-general</option>
            <option value="torneos-activos"># torneos-activos</option>
          </select>
          <input id="ann-text" required placeholder="Escribe un anuncio oficial para transmitir en vivo..." style="height:40px;border-radius:6px;border:1px solid var(--line);background:var(--bg);padding:0 14px;color:#fff;outline:none">
          <button type="submit" class="btn btn-red">Publicar</button>
        </form>
      </div>
    </main>
    ${renderFooter()}`;
  }

  // ---------- Page 5: Comunidad (Clean Full-Width Real-Time SSE Chat) ----------
  function renderCommunityPage() {
    const channels = [
      { id: 'sala-general', name: 'sala-general', topic: 'Chat principal de la comunidad VANTS LATAM' },
      { id: 'torneos-activos', name: 'torneos-activos', topic: 'Brackets, inscripciones y avisos de torneos' },
      { id: 'anuncios-circuito', name: 'anuncios-circuito', topic: 'Comunicados oficiales de VANTS' },
      { id: 'clips-jugadas', name: 'clips-jugadas', topic: 'Highlights compartidos desde VANTS Clipper' },
      { id: 'buscar-equipo-lfg', name: 'buscar-equipo-lfg', topic: 'Encuentra escuadra 5v5 y scrims' },
    ];
    const activeCh = channels.find((c) => c.id === state.channelId) || channels[0];
    const msgs = state.messagesByKey[`vants:${activeCh.id}`] || [];

    return `
    <div class="comm-layout">
      <aside class="comm-side">
        <div>
          <div class="comm-group-ttl">Canales de texto</div>
          ${channels.map((c) => `<button class="comm-btn ${c.id === activeCh.id ? 'active' : ''}" data-ch="${c.id}">${SVG.hash} ${esc(c.name)}</button>`).join('')}
        </div>
        <div>
          <div class="comm-group-ttl">Salas de voz</div>
          ${Object.entries(state.voiceRooms).map(([room, users]) => `
            <button class="comm-btn" data-vc="${esc(room)}">${SVG.mic} ${esc(room)} <span style="margin-left:auto;font-family:var(--f-mono);font-size:11px;color:var(--teal)">${users.length}</span></button>`).join('')}
        </div>
      </aside>

      <main class="comm-chat">
        <div class="comm-chat-head">
          <div><b># ${esc(activeCh.name)}</b><span>${esc(activeCh.topic)}</span></div>
          <button class="btn btn-outline btn-sm" data-pseason="dashboard">Ir al Dashboard</button>
        </div>
        <div class="comm-msgs" id="comm-scroll">
          ${msgs.map((m) => `
            <div class="c-msg">
              <div class="c-av" style="background:${m.color || '#ef233c'}">
                ${m.avatar ? `<img src="${m.avatar}" alt="${esc(m.author)}">` : esc((m.author || 'V').charAt(0).toUpperCase())}
              </div>
              <div>
                <div class="c-msg-head"><b>${esc(m.author)}</b><small>${esc(m.time)}</small></div>
                <div class="c-msg-body">${(m.lines || []).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
              </div>
            </div>`).join('')}
        </div>
        <div class="comm-composer">
          <form id="chat-form">
            <input id="chat-input" type="text" placeholder="Enviar mensaje a #${esc(activeCh.name)} como ${esc(state.user.handle)}..." autocomplete="off">
            <button type="submit" class="btn btn-red btn-sm">Enviar</button>
          </form>
        </div>
      </main>

      <aside class="comm-side right">
        <div>
          <div class="comm-group-ttl">Top Ranked en línea</div>
          ${state.leaderboard.slice(0, 6).map((r) => `
            <div class="comm-btn" style="cursor:default">
              <span style="width:8px;height:8px;border-radius:50%;background:var(--teal)"></span>
              <span style="color:#fff">${esc(r.player)}</span>
              <span style="margin-left:auto;font-family:var(--f-mono);font-size:11px;color:var(--tx-3)">${r.rr}</span>
            </div>`).join('')}
        </div>
      </aside>
    </div>`;
  }

  // ---------- Modals ----------
  function renderModals() {
    const root = $('#modal-root');
    if (!state.modal) { root.innerHTML = ''; return; }
    let html = '';

    if (state.modal === 'photo') {
      const draft = state.photoDraft || { avatar: state.user.avatar, color: state.user.color || '#ef233c' };
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="photo-form">
          <h3>Cambiar foto de perfil</h3>
          <p>Sube una imagen desde tu equipo, elige un avatar oficial de VANTS o usa tu inicial con color.</p>
          <div class="av-modal-preview">
            <div class="av-preview-lg" style="background:${draft.color}">
              ${draft.avatar ? `<img src="${draft.avatar}" alt="Vista previa">` : esc((state.user.handle || 'V').charAt(0).toUpperCase())}
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;flex:1">
              <label class="btn btn-red btn-sm" style="width:fit-content;cursor:pointer">
                ${SVG.camera} Subir desde tu PC
                <input id="avatar-file-input" type="file" accept="image/*" style="display:none">
              </label>
              <span style="font-size:11.5px;color:var(--tx-3)">JPG, PNG o WebP · Se ajusta automáticamente a 256×256</span>
            </div>
          </div>
          <div class="f-grp">
            <label>Avatares VANTS</label>
            <div class="av-preset-grid">
              ${AVATAR_PRESETS.map((ap) => `
                <button type="button" class="av-preset-btn ${draft.avatar === ap.src ? 'active' : ''}" data-pick-avatar="${ap.src}" title="${esc(ap.label)}">
                  <img src="${ap.src}" alt="${esc(ap.label)}">
                </button>`).join('')}
            </div>
          </div>
          <div class="f-grp">
            <label>O usar inicial y color</label>
            <div class="av-swatches">
              ${AVATAR_COLORS.map((col) => `
                <button type="button" class="av-swatch ${!draft.avatar && draft.color === col ? 'active' : ''}" data-pick-color="${col}" style="background:${col}" title="${col}"></button>`).join('')}
              <button type="button" class="btn btn-outline btn-sm js-clear-avatar" style="margin-left:auto">Quitar foto</button>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-outline js-close-modal">Cancelar</button>
            <button type="submit" class="btn btn-red">Guardar foto</button>
          </div>
        </form>
      </div>`;
    } else if (state.modal === 'auth') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="auth-form">
          <h3>Editar perfil del jugador</h3>
          <p>Tu identidad competitiva se guarda y se sincroniza en toda la plataforma.</p>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)">
            <div style="display:flex;align-items:center;gap:12px">
              <div class="av-preview-lg" style="width:44px;height:44px;font-size:18px;background:${state.user.color || '#ef233c'}">
                ${state.user.avatar ? `<img src="${state.user.avatar}" alt="${esc(state.user.handle)}">` : esc((state.user.handle || 'V').charAt(0).toUpperCase())}
              </div>
              <div>
                <b style="font-size:13px;display:block">Foto de perfil</b>
                <span style="font-size:11.5px;color:var(--tx-3)">Imagen personalizada o avatar VANTS</span>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm js-open-photo">${SVG.camera} Cambiar</button>
          </div>
          <div style="display:grid;grid-template-columns:1.4fr 0.8fr;gap:10px">
            <div class="f-grp"><label>Nickname</label><input id="a-handle" required maxlength="24" value="${esc(state.user.handle)}"></div>
            <div class="f-grp"><label>Tag</label><input id="a-tag" maxlength="10" value="${esc(state.user.tag || '#VANTS')}"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="f-grp"><label>Equipo</label><input id="a-team" maxlength="32" value="${esc(state.user.team || 'VANTS Elite VE')}"></div>
            <div class="f-grp"><label>Rol principal</label><input id="a-role" maxlength="28" value="${esc(state.user.mainRole || 'Duelista / IGL')}"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="f-grp"><label>Rango actual</label><input id="a-rank" maxlength="28" value="${esc(state.user.rank || 'Radiante · 2480 RR')}"></div>
            <div class="f-grp"><label>Región</label><input id="a-region" maxlength="32" value="${esc(state.user.region || 'Venezuela · LATAM')}"></div>
          </div>
          <div class="f-grp"><label>Biografía</label><textarea id="a-bio" rows="2" maxlength="180">${esc(state.user.bio || '')}</textarea></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar perfil</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'new-clip') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="clip-form">
          <h3>Capturar clip · VANTS Clipper</h3>
          <p>Guarda tu jugada a 60 FPS y compártela automáticamente en #clips-jugadas.</p>
          <div class="f-grp"><label>Título</label><input id="cl-title" required maxlength="64" placeholder="Ej. Clutch 1v4 en Ascent"></div>
          <div class="f-grp"><label>Juego</label><select id="cl-game">${state.games.map((g) => `<option ${g.id === state.selectedGameId ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar clip</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'create-tourney') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="ct-form">
          <h3>Crear nuevo torneo</h3>
          <div class="f-grp"><label>Nombre</label><input id="ct-title" required maxlength="60" placeholder="Ej. VANTS MASTERS LATAM"></div>
          <div class="f-grp"><label>Juego</label><input id="ct-game" value="VALORANT"></div>
          <div class="f-grp"><label>Premio</label><input id="ct-prize" value="$1,500 USD"></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Crear torneo</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'add-rank') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="rk-form">
          <h3>Actualizar Tabla Ranked</h3>
          <div class="f-grp"><label>Jugador</label><input id="rk-player" required value="${esc(state.user.handle)}"></div>
          <div class="f-grp"><label>Equipo</label><input id="rk-team" value="VANTS Elite VE"></div>
          <div class="f-grp"><label>Puntos RR</label><input id="rk-rr" type="number" value="2720"></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar</button></div>
        </form>
      </div>`;
    } else if (state.modal.type === 'join') {
      const t = state.tournaments.find((x) => x.id === state.modal.id);
      if (t) {
        html = `
        <div class="modal-bg js-close-modal">
          <form class="modal-box" id="join-form">
            <h3>Inscribir equipo</h3>
            <p>${esc(t.title)} · ${esc(t.prize)}</p>
            <div class="f-grp"><label>Nombre del equipo</label><input id="jn-team" required placeholder="Ej. VANTS Squad"></div>
            <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Confirmar</button></div>
          </form>
        </div>`;
      }
    } else if (state.modal.type === 'clip-play') {
      const c = state.clips.find((x) => x.id === state.modal.id);
      if (c) {
        html = `
        <div class="modal-bg js-close-modal">
          <div class="modal-box" style="width:min(560px,100%)">
            <h3>${esc(c.title)}</h3>
            <img src="${c.thumb}" alt="${esc(c.title)}" style="width:100%;height:260px;object-fit:cover;border-radius:8px;border:1px solid var(--line)">
            <p>${esc(c.game)} · ${esc(c.tag)} · Capturado por ${esc(c.author)}</p>
            <div class="modal-foot"><button type="button" class="btn btn-red js-close-modal">Cerrar</button></div>
          </div>
        </div>`;
      }
    }

    root.innerHTML = html;

    $('#avatar-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 256;
          const cv = document.createElement('canvas');
          cv.width = size; cv.height = size;
          const ctx = cv.getContext('2d');
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const dataUrl = cv.toDataURL('image/jpeg', 0.88);
          state.photoDraft = { avatar: dataUrl, color: state.photoDraft?.color || state.user.color || '#ef233c' };
          renderModals();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    $('#photo-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const draft = state.photoDraft || { avatar: state.user.avatar, color: state.user.color || '#ef233c' };
      try {
        const d = await api('/api/profile/update', { avatar: draft.avatar, color: draft.color });
        state.user = d.user;
        state.viewedPlayer = null;
        state.photoDraft = null;
        state.modal = null;
        toast('Foto de perfil actualizada');
        render();
      } catch { toast('Error al guardar foto de perfil'); }
    });

    $('#auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/profile/update', {
          handle: $('#a-handle').value,
          tag: $('#a-tag').value,
          team: $('#a-team').value,
          mainRole: $('#a-role').value,
          rank: $('#a-rank').value,
          region: $('#a-region').value,
          bio: $('#a-bio').value,
        });
        state.user = d.user;
        state.viewedPlayer = null;
        state.modal = null;
        toast(`Perfil actualizado: ${d.user.handle}`);
        render();
      } catch { toast('Error al actualizar perfil'); }
    });
    $('#clip-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/clips/create', { title: $('#cl-title').value, game: $('#cl-game').value, tag: '60FPS', shareToChat: true });
        state.clips = d.clips; state.modal = null; toast('Clip guardado y compartido en Comunidad'); render();
      } catch { toast('Error al guardar clip'); }
    });
    $('#ct-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/tournaments/create', { title: $('#ct-title').value, game: $('#ct-game').value, prize: $('#ct-prize').value, slotsMax: 16 });
        state.tournaments = d.tournaments; state.modal = null; toast('Torneo creado y publicado'); render();
      } catch { toast('Error al crear torneo'); }
    });
    $('#rk-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/leaderboard/add', { player: $('#rk-player').value, team: $('#rk-team').value, rr: Number($('#rk-rr').value) });
        state.leaderboard = d.leaderboard; state.modal = null; toast('Tabla Ranked actualizada'); render();
      } catch { toast('Error al actualizar ranking'); }
    });
    $('#join-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/tournaments/join', { tournamentId: state.modal.id, teamName: $('#jn-team').value });
        const i = state.tournaments.findIndex((x) => x.id === d.tournament.id);
        if (i >= 0) state.tournaments[i] = d.tournament;
        state.modal = null; toast('Equipo inscrito correctamente'); render();
      } catch { toast('Error al inscribir equipo'); }
    });
  }

  // ---------- Main Render ----------
  function render() {
    const body =
      state.page === 'games' ? renderGamesPage() :
      state.page === 'tracker' ? renderTrackerPage() :
      state.page === 'profile' ? renderProfilePage() :
      state.page === 'integrations' ? renderIntegrationsPage() :
      state.page === 'dashboard' ? renderDashboardPage() :
      renderCommunityPage();

    $('#app').innerHTML = renderHeader() + (state.page !== 'community' ? renderStatusBars() : '') + body;
    renderModals();

    const cs = $('#comm-scroll'); if (cs) cs.scrollTop = cs.scrollHeight;

    $('#int-search')?.addEventListener('input', (e) => {
      state.intQuery = e.target.value;
      render();
      const inp = $('#int-search'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    $('#tracker-search')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#ts-input').value.trim();
      if (q) toast(`Buscando "${q}" en estadísticas de ${state.games.find((x) => x.id === state.selectedGameId)?.title || 'VANTS'}`);
    });

    $('#chat-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = $('#chat-input'); const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      try {
        const { message } = await api('/api/messages', { serverId: 'vants', channelId: state.channelId, text });
        const key = `vants:${state.channelId}`;
        state.messagesByKey[key] ||= [];
        if (!state.messagesByKey[key].some((m) => m.id === message.id)) state.messagesByKey[key].push(message);
        render(); $('#chat-input')?.focus();
      } catch { toast('Error al enviar mensaje'); }
    });

    $('#ann-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = $('#ann-text').value.trim();
      const channelId = $('#ann-channel').value;
      if (!text) return;
      try {
        const d = await api('/api/announce', { text, channelId });
        state.messagesByKey[d.key] ||= [];
        if (!state.messagesByKey[d.key].some((m) => m.id === d.message.id)) state.messagesByKey[d.key].push(d.message);
        toast(`Anuncio publicado en #${channelId}`); render();
      } catch { toast('Error al publicar anuncio'); }
    });
  }

  // ---------- Delegated Clicks ----------
  document.addEventListener('click', async (e) => {
    const t = e.target;
    if (t.classList.contains('modal-bg') || t.closest('button.js-close-modal')) { state.modal = null; state.photoDraft = null; renderModals(); return; }
    if (t.closest('.js-open-auth')) { state.modal = 'auth'; renderModals(); return; }
    if (t.closest('.js-open-photo')) {
      state.photoDraft = { avatar: state.user.avatar || null, color: state.user.color || '#ef233c' };
      state.modal = 'photo';
      renderModals();
      return;
    }
    const pa = t.closest('[data-pick-avatar]');
    if (pa) {
      state.photoDraft = { avatar: pa.dataset.pickAvatar, color: state.photoDraft?.color || state.user.color || '#ef233c' };
      renderModals();
      return;
    }
    const pc = t.closest('[data-pick-color]');
    if (pc) {
      state.photoDraft = { avatar: null, color: pc.dataset.pickColor };
      renderModals();
      return;
    }
    if (t.closest('.js-clear-avatar')) {
      state.photoDraft = { avatar: null, color: state.photoDraft?.color || state.user.color || '#ef233c' };
      renderModals();
      return;
    }
    if (t.closest('.js-my-profile')) { state.viewedPlayer = null; state.page = 'profile'; syncHash(); window.scrollTo(0, 0); render(); return; }
    if (t.closest('.js-go-tourney-chat')) { state.channelId = 'torneos-activos'; state.page = 'community'; syncHash(); window.scrollTo(0, 0); render(); return; }
    if (t.closest('.js-go-clips-chat')) { state.channelId = 'clips-jugadas'; state.page = 'community'; syncHash(); window.scrollTo(0, 0); render(); return; }
    if (t.closest('.js-share-profile')) {
      const name = state.viewedPlayer ? state.viewedPlayer.player : `${state.user.handle} ${state.user.tag || '#VANTS'}`;
      navigator.clipboard?.writeText(name).catch(() => {});
      toast(`ID copiado: ${name}`);
      return;
    }
    const ip = t.closest('[data-inspect-player]');
    if (ip) {
      const found = state.leaderboard.find((x) => x.player === ip.dataset.inspectPlayer);
      state.viewedPlayer = found || null;
      state.page = 'profile';
      state.profileSeason = 's4';
      syncHash();
      window.scrollTo(0, 0);
      render();
      return;
    }
    const ps = t.closest('[data-pseason]');
    if (ps) {
      e.preventDefault();
      state.page = 'profile';
      state.profileSeason = ps.dataset.pseason;
      const targetHash = PROFILE_HASH[state.profileSeason] || '#perfil/temporada-4';
      if (window.location.hash !== targetHash) history.pushState(null, '', targetHash);
      window.scrollTo(0, 0);
      render();
      return;
    }
    const mf = t.closest('[data-mfilter]');
    if (mf) { state.profileMatchFilter = mf.dataset.mfilter; render(); return; }
    if (t.closest('.js-open-clip')) { state.modal = 'new-clip'; renderModals(); return; }
    if (t.closest('.js-open-create-t')) { state.modal = 'create-tourney'; renderModals(); return; }
    if (t.closest('.js-open-rank')) { state.modal = 'add-rank'; renderModals(); return; }
    if (t.closest('.js-stop-game')) { stopGame(); return; }
    if (t.closest('.js-dl-cancel')) { clearInterval(dlTimer); state.download = null; render(); return; }
    if (t.closest('.js-sort-games')) { state.gameSort = state.gameSort === 'popular' ? 'hours' : 'popular'; render(); return; }
    if (t.closest('.js-reset-int')) { state.intQuery = ''; state.intCats.clear(); render(); return; }
    if (t.closest('.js-install-pwa')) {
      if (state.deferredInstall) { state.deferredInstall.prompt(); state.deferredInstall = null; }
      else toast('Usa el botón Instalar (⊕) en la barra de tu navegador para instalar VANTS PC.');
      return;
    }

    const pg = t.closest('[data-page]');
    if (pg) { state.page = pg.dataset.page; syncHash(); window.scrollTo(0, 0); render(); return; }

    const og = t.closest('[data-open-game]');
    if (og) { state.selectedGameId = og.dataset.openGame; state.page = 'tracker'; syncHash(); window.scrollTo(0, 0); render(); return; }

    const play = t.closest('[data-play-game]');
    if (play) {
      const g = state.games.find((x) => x.id === play.dataset.playGame);
      if (g) { state.playingGameId === g.id ? stopGame() : launchGame(g); }
      return;
    }

    const ic = t.closest('[data-intcat]');
    if (ic) {
      const c = ic.dataset.intcat;
      if (state.intCats.has(c)) state.intCats.delete(c); else state.intCats.add(c);
      render(); return;
    }

    const ti = t.closest('[data-toggle-int]');
    if (ti) {
      const id = ti.dataset.toggleInt;
      if (state.installedInts.has(id)) { state.installedInts.delete(id); toast('Integración desactivada'); }
      else { state.installedInts.add(id); toast('Integración instalada en VANTS Launcher'); }
      render(); return;
    }

    const pt = t.closest('[data-ptab]');
    if (pt) { state.perfTab = pt.dataset.ptab; render(); return; }
    const st = t.closest('[data-stab]');
    if (st) { state.seasonTab = st.dataset.stab; render(); return; }

    const ch = t.closest('[data-ch]');
    if (ch) { state.channelId = ch.dataset.ch; render(); return; }

    const vc = t.closest('[data-vc]');
    if (vc) {
      try { const d = await api('/api/voice', { room: vc.dataset.vc }); state.voiceRooms = d.voiceRooms; toast(`Conectado a ${vc.dataset.vc}`); render(); } catch {}
      return;
    }

    const jt = t.closest('[data-join-t]');
    if (jt) { state.modal = { type: 'join', id: jt.dataset.joinT }; renderModals(); return; }

    const dt = t.closest('[data-del-t]');
    if (dt) {
      try { const d = await api('/api/tournaments/delete', { tournamentId: dt.dataset.delT }); state.tournaments = d.tournaments; toast('Torneo eliminado'); render(); } catch {}
      return;
    }

    const lc = t.closest('[data-like-clip]');
    if (lc) {
      try { const d = await api('/api/clips/like', { clipId: lc.dataset.likeClip }); state.clips = d.clips; render(); } catch {}
      return;
    }

    const cp = t.closest('[data-play-clip]');
    if (cp) { state.modal = { type: 'clip-play', id: cp.dataset.playClip }; renderModals(); return; }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modal) { state.modal = null; renderModals(); }
  });

  bootstrap();
})();
