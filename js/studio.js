/* =========================================================================
   VANTS TRACK — Architectural Redesign (Astro.build × TRACK × Live Node SSE)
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
    discord: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    logout: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    youtube: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.27 3.6-6.27 3.6Z"/></svg>',
    eye: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    thumb: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
    ext: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    refresh: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>',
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

  // All 11 Gaming & Creator Account Link Platforms (plus native Discord OAuth2)
  const CONNECTED_PLATFORMS = [
    { id: 'epic',      name: 'Epic Games',  group: 'Juegos & Competitivo', color: '#e2e8f0', badge: 'EG', placeholder: 'Tu nombre en Epic / Fortnite', oauthUrl: 'https://vants.cc/perfil/cuentas' },
    { id: 'faceit',    name: 'FACEIT',      group: 'Juegos & Competitivo', color: '#ff5500', badge: 'FC', placeholder: 'Tu nickname de FACEIT', oauthUrl: 'https://vants.cc/perfil/cuentas' },
    { id: 'steam',     name: 'Steam',       group: 'Juegos & Competitivo', color: '#66c0f4', badge: 'ST', placeholder: 'Tu Steam ID o URL personalizada', oauthUrl: 'https://vants.cc/perfil/cuentas' },
    { id: 'riot',      name: 'Riot Games',  group: 'Juegos & Competitivo', color: '#eb0029', badge: 'RG', placeholder: 'Tu Riot ID (ej. FE1SS#LATAM)', oauthUrl: '' },
    { id: 'youtube',   name: 'YouTube',     group: 'Streaming & Redes',    color: '#ff0033', badge: 'YT', placeholder: '@tucanal o URL de YouTube', oauthUrl: 'https://vants.cc/perfil/cuentas' },
    { id: 'twitch',    name: 'Twitch',      group: 'Streaming & Redes',    color: '#9146ff', badge: 'TW', placeholder: 'Tu canal de Twitch', oauthUrl: 'https://vants.cc/perfil/cuentas' },
    { id: 'kick',      name: 'Kick',        group: 'Streaming & Redes',    color: '#53fc18', badge: 'KK', placeholder: 'Tu canal de Kick', oauthUrl: '' },
    { id: 'gosh',      name: 'Gosh Live',   group: 'Streaming & Redes',    color: '#2dd4bf', badge: 'GL', placeholder: 'Tu usuario o URL de Gosh Live', oauthUrl: '' },
    { id: 'twitter',   name: 'Twitter / X', group: 'Streaming & Redes',    color: '#ffffff', badge: 'X',  placeholder: '@tuusuario en X', oauthUrl: '' },
    { id: 'instagram', name: 'Instagram',   group: 'Streaming & Redes',    color: '#e1306c', badge: 'IG', placeholder: '@tuusuario en Instagram', oauthUrl: '' },
    { id: 'tiktok',    name: 'TikTok',      group: 'Streaming & Redes',    color: '#00f2ea', badge: 'TT', placeholder: '@tuusuario en TikTok', oauthUrl: '' },
  ];

  // Official VALORANT Competitive Ranks (valorant-api.com es-MX, 26 official tiers + local HD PNG emblems)
  const VALORANT_RANKS = [
    { tier: 0,  name: 'Sin clasificar', division: 'SIN CLASIFICAR', color: '#646b7d', icon: 'assets/ranks/0.png' },
    { tier: 3,  name: 'Hierro 1',       division: 'HIERRO',         color: '#868986', icon: 'assets/ranks/3.png' },
    { tier: 4,  name: 'Hierro 2',       division: 'HIERRO',         color: '#868986', icon: 'assets/ranks/4.png' },
    { tier: 5,  name: 'Hierro 3',       division: 'HIERRO',         color: '#868986', icon: 'assets/ranks/5.png' },
    { tier: 6,  name: 'Bronce 1',       division: 'BRONCE',         color: '#a5855d', icon: 'assets/ranks/6.png' },
    { tier: 7,  name: 'Bronce 2',       division: 'BRONCE',         color: '#a5855d', icon: 'assets/ranks/7.png' },
    { tier: 8,  name: 'Bronce 3',       division: 'BRONCE',         color: '#a5855d', icon: 'assets/ranks/8.png' },
    { tier: 9,  name: 'Plata 1',        division: 'PLATA',          color: '#bbc2c2', icon: 'assets/ranks/9.png' },
    { tier: 10, name: 'Plata 2',        division: 'PLATA',          color: '#bbc2c2', icon: 'assets/ranks/10.png' },
    { tier: 11, name: 'Plata 3',        division: 'PLATA',          color: '#bbc2c2', icon: 'assets/ranks/11.png' },
    { tier: 12, name: 'Oro 1',          division: 'ORO',            color: '#eccf56', icon: 'assets/ranks/12.png' },
    { tier: 13, name: 'Oro 2',          division: 'ORO',            color: '#eccf56', icon: 'assets/ranks/13.png' },
    { tier: 14, name: 'Oro 3',          division: 'ORO',            color: '#eccf56', icon: 'assets/ranks/14.png' },
    { tier: 15, name: 'Platino 1',      division: 'PLATINO',        color: '#59a9b6', icon: 'assets/ranks/15.png' },
    { tier: 16, name: 'Platino 2',      division: 'PLATINO',        color: '#59a9b6', icon: 'assets/ranks/16.png' },
    { tier: 17, name: 'Platino 3',      division: 'PLATINO',        color: '#59a9b6', icon: 'assets/ranks/17.png' },
    { tier: 18, name: 'Diamante 1',     division: 'DIAMANTE',       color: '#b489c4', icon: 'assets/ranks/18.png' },
    { tier: 19, name: 'Diamante 2',     division: 'DIAMANTE',       color: '#b489c4', icon: 'assets/ranks/19.png' },
    { tier: 20, name: 'Diamante 3',     division: 'DIAMANTE',       color: '#b489c4', icon: 'assets/ranks/20.png' },
    { tier: 21, name: 'Ascendente 1',   division: 'ASCENDENTE',     color: '#6ae2af', icon: 'assets/ranks/21.png' },
    { tier: 22, name: 'Ascendente 2',   division: 'ASCENDENTE',     color: '#6ae2af', icon: 'assets/ranks/22.png' },
    { tier: 23, name: 'Ascendente 3',   division: 'ASCENDENTE',     color: '#6ae2af', icon: 'assets/ranks/23.png' },
    { tier: 24, name: 'Inmortal 1',     division: 'INMORTAL',       color: '#bb3d65', icon: 'assets/ranks/24.png' },
    { tier: 25, name: 'Inmortal 2',     division: 'INMORTAL',       color: '#bb3d65', icon: 'assets/ranks/25.png' },
    { tier: 26, name: 'Inmortal 3',     division: 'INMORTAL',       color: '#bb3d65', icon: 'assets/ranks/26.png' },
    { tier: 27, name: 'Radiante',       division: 'RADIANTE',       color: '#ffffaa', icon: 'assets/ranks/27.png' },
  ];

  function getRankMeta(tier, rankStr) {
    if (tier !== undefined && tier !== null) {
      const byTier = VALORANT_RANKS.find((r) => r.tier === Number(tier));
      if (byTier) return byTier;
    }
    const low = String(rankStr || '').toLowerCase();
    const byName = VALORANT_RANKS.find((r) => r.tier > 0 && low.includes(r.name.toLowerCase()));
    return byName || VALORANT_RANKS[0];
  }

  function formatRankLabel(tier, rr) {
    const meta = getRankMeta(tier);
    if (meta.tier === 0) return 'Sin clasificar';
    const n = Number(rr);
    return Number.isFinite(n) && n > 0 ? `${meta.name} · ${n} RR` : meta.name;
  }

  // Official 8 vertical HD (600x800 / 600x900) game posters
  const POSTER_ART = {
    g_lol: { art: 'assets/poster-lol.jpg?v=hd', tint: 'none' },
    g_cs2: { art: 'assets/poster-cs2.jpg?v=hd', tint: 'none' },
    g_valorant: { art: 'assets/poster-val.jpg?v=hd', tint: 'none' },
    g_tft: { art: 'assets/poster-tft.jpg?v=hd', tint: 'none' },
    g_apex: { art: 'assets/poster-apex.jpg?v=hd', tint: 'none' },
    g_fortnite: { art: 'assets/poster-fortnite.jpg?v=hd', tint: 'none' },
    g_tarkov: { art: 'assets/poster-tarkov.jpg?v=hd', tint: 'none' },
    g_destiny2: { art: 'assets/poster-destiny2.jpg?v=hd', tint: 'none' },
  };

  // Curated Astro-style Integrations / Adapters / Plugins catalog (no fictional counts)
  const INTEGRATIONS = [
    { id: 'i_riot', name: '@vants/riot-adapter', cat: 'Adaptadores', official: true, isNew: false, icon: 'assets/4cea5.png', desc: 'Sincroniza partidas, RR, agentes y telemetría desde Riot Games API.' },
    { id: 'i_clipper', name: '@vants/clipper-60fps', cat: 'Clipper', official: true, isNew: true, icon: 'assets/a9890.png', desc: 'Captura automática de jugadas en 1080p60 sin impacto en FPS.' },
    { id: 'i_overlay', name: '@vants/live-overlay', cat: 'Overlays', official: true, isNew: false, icon: 'assets/e369c.png', desc: 'Overlay minimalista en partida con K/D, economía y ping de servidor.' },
    { id: 'i_discord', name: '@vants/discord-rpc', cat: 'Comunidad', official: true, isNew: false, icon: 'assets/672d9.svg', iconBg: '#5865f2', desc: 'Conecta tu estado en partida, salas de voz y brackets con Discord.' },
    { id: 'i_anticheat', name: '@vants/kernel-guard', cat: 'Anti-Cheat', official: true, isNew: false, icon: 'assets/31153.png', desc: 'Verificación de integridad para torneos oficiales y ligas competitivas.' },
    { id: 'i_obs', name: '@vants/obs-hud', cat: 'Overlays', official: false, isNew: true, icon: 'assets/4d990.png', desc: 'Fuentes de navegador listas para OBS Studio con marcador y tabla Ranked.' },
    { id: 'i_apex', name: '@vants/apex-tracker', cat: 'Adaptadores', official: true, isNew: false, icon: 'assets/5e537.png', desc: 'Seguimiento de daño por partida, leyendas y posiciones en Apex Legends.' },
    { id: 'i_voice', name: '@vants/spatial-voice', cat: 'Audio & Voz', official: false, isNew: false, icon: 'assets/68266.png', desc: 'Cancelación de ruido y audio posicional de baja latencia para escuadras.' },
    { id: 'i_brackets', name: '@vants/bracket-sync', cat: 'Comunidad', official: true, isNew: true, icon: 'assets/86f25.png', desc: 'Reporta resultados de partidas automáticamente al árbol del torneo.' },
  ];

  // ---------- App State (Zero Fictional Data) ----------
  let savedInts = [];
  try { savedInts = JSON.parse(localStorage.getItem('vants.track.ints.v1') || '[]'); } catch {}

  const state = {
    page: 'profile', // 'games' | 'tracker' | 'profile' | 'community'
    selectedGameId: 'g_valorant',
    gameSort: 'popular',
    perfTab: 'Perfil',
    seasonTab: 's4',
    profileSeason: 's4', // 's4' | 'overall' | 'comp' | 'integrations' | 'dashboard' | 'clips'
    profileMatchFilter: 'all', // 'all' | 'win' | 'loss'
    viewedPlayer: null,
    intQuery: '',
    intCats: new Set(),
    installedInts: new Set(Array.isArray(savedInts) ? savedInts : []),
    channelId: 'sala-general',
    playingGameId: null,
    download: null,
    deferredInstall: null,
    liveConnected: false,
    staticMode: false,
    modal: null,
    photoDraft: null,
    rankDraft: null,
    discordDraft: null,
    yt: {
      loading: false,
      loaded: false,
      error: null,
      query: '@feispla',
      sort: 'recent', // 'recent' | 'views'
      titleFilter: '',
      channel: null,
      videos: [],
      shortsCount: 0,
      lastPublishedAt: null,
      communityChannels: [{ handle: '@feispla', label: 'FEIS VI · Oficial', official: true }],
      fetchedAt: null,
      subscribedIds: new Set(),
      uploading: false,
      lastUploadedUrl: null,
      auto: {
        loaded: false,
        oauthConfigured: false,
        connected: false,
        canUpload: false,
        canSubscribe: false,
        channelHandle: null,
        autoUpload: true,
        privacy: 'unlisted',
        format: 'short',
      },
    },
    discordServer: {
      name: 'VANTS Creators',
      tag: 'Servidor oficial',
      desc: 'Servidor oficial de Discord conectado a VANTS TRACK.',
      inviteUrl: '',
      guildId: '1546641331927908472',
      icon: 'assets/672d9.svg',
      iconBg: '#5865f2',
      banner: 'assets/hero-arena.jpg',
    },
    discordWidget: null,
    discordMembers: [],
    discordSource: '',
    discordGuildLive: null,
    auth: {
      checked: false,
      authenticated: false,
      oauthConfigured: false,
      clientId: '1564805627979632730',
      redirectUri: 'https://track.vants.cc/api/auth/discord/callback',
    },
    accountsByDiscordId: {},
    linkerStatus: {},
    valotracker: { totalDiscord: 0, totalRanked: 0, ultima: null, distribution: [], jugadores: [] },
    token: localStorage.getItem('vants.token') || '',
    user: {
      handle: 'Jugador', tag: '#VANTS', rank: 'Sin clasificar', rankTier: 0, rankRr: 0, rankSource: '', discordId: '', peakRank: 'Sin registro',
      team: 'Sin equipo', region: 'Sin definir', mainRole: 'Sin rol',
      bio: 'Completa tu perfil competitivo desde Editar perfil.',
      role: 'JUGADOR', avatar: null, color: '#ef233c',
    },
    games: [],
    clips: [],
    matches: [],
    tournaments: [],
    leaderboard: [],
    voiceRooms: {},
    messagesByKey: {},
    activitySeries: [],
  };

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.deferredInstall = e; render(); });

  // ---------- Cloudflare Static Mode Persistence (Zero Mock Data) ----------
  const STATIC_KEY = 'vants.track.real.v2';
  function seedStaticDb() {
    return {
      user: { ...state.user },
      games: [
        { id: 'g_lol', title: 'League of Legends', genre: 'MOBA', serverId: 'lol', logo: 'assets/poster-lol.jpg', cover: 'assets/hero-arena.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_cs2', title: 'Counter-Strike 2', genre: 'SHOOTER', serverId: 'cs2', logo: 'assets/poster-cs2.jpg', cover: 'assets/bento-hardware.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_valorant', title: 'VALORANT', genre: 'SHOOTER', serverId: 'valorant', logo: 'assets/4cea5.png', cover: 'assets/latest-3.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_tft', title: 'Teamfight Tactics', genre: 'ESTRATEGIA', serverId: 'tft', logo: 'assets/poster-tft.jpg', cover: 'assets/card-studio.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_apex', title: 'Apex Legends', genre: 'SHOOTER', serverId: 'apex', logo: 'assets/5e537.png', cover: 'assets/card-tournament.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_fortnite', title: 'Fortnite', genre: 'SHOOTER', serverId: 'fortnite', logo: 'assets/86f25.png', cover: 'assets/bento-hardware.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_tarkov', title: 'Escape from Tarkov', genre: 'EXTRACTION', serverId: 'tarkov', logo: 'assets/poster-tarkov.jpg', cover: 'assets/hero-arena.jpg', version: 'PC', status: 'available', sizeGb: 0, hours: 0, ping: 'Sin conectar', serverHealth: 'DISPONIBLE' },
        { id: 'g_destiny2', title: 'Destiny 2', genre: 'SHOOTER', serverId: 'destiny2', logo: 'assets/31153.png', cover: 'assets/card-studio.jpg', version: 'PC', status: 'soon', sizeGb: 0, hours: 0, ping: 'Próximamente', serverHealth: 'PRÓXIMAMENTE' },
      ],
      clips: [],
      matches: [],
      tournaments: [],
      leaderboard: [],
      voiceRooms: {
        'Lobby Ranked #1': [],
        'Scrims 5v5': [],
        'Sala Capitanes': [],
        'Escenario Finales': [],
      },
      messages: {
        'vants:sala-general': [],
        'vants:torneos-activos': [],
        'vants:anuncios-circuito': [],
        'vants:clips-jugadas': [],
        'vants:buscar-equipo-lfg': [],
      },
    };
  }

  function computeMatchStats(matches) {
    const list = matches || [];
    const total = list.length;
    if (!total) {
      return { total: 0, wins: 0, losses: 0, wr: '—', wrNum: 0, kd: '—', hs: '—', hsNum: 0, acs: '—', agents: [], weapons: [] };
    }
    const wins = list.filter((m) => m.res === 'win').length;
    const losses = total - wins;
    const totalKills = list.reduce((a, m) => a + (Number(m.kills) || 0), 0);
    const totalDeaths = list.reduce((a, m) => a + (Number(m.deaths) || 0), 0);
    const avgHs = list.reduce((a, m) => a + (Number(m.hsNum) || 0), 0) / total;
    const avgAcs = list.reduce((a, m) => a + (Number(m.acsNum) || 0), 0) / total;

    const agMap = {};
    const wpMap = {};
    list.forEach((m) => {
      if (m.agent) {
        agMap[m.agent] ||= { name: m.agent, color: m.color || '#ef233c', n: 0, wins: 0, kills: 0, deaths: 0, acs: 0 };
        const a = agMap[m.agent];
        a.n += 1; if (m.res === 'win') a.wins += 1;
        a.kills += Number(m.kills) || 0; a.deaths += Number(m.deaths) || 0; a.acs += Number(m.acsNum) || 0;
      }
      if (m.weapon) {
        wpMap[m.weapon] ||= { name: m.weapon, n: 0, kills: 0, hs: 0 };
        const w = wpMap[m.weapon];
        w.n += 1; w.kills += Number(m.kills) || 0; w.hs += Number(m.hsNum) || 0;
      }
    });

    const agents = Object.values(agMap).sort((a, b) => b.n - a.n).map((a) => ({
      name: a.name,
      color: a.color,
      win: `${Math.round((a.wins / a.n) * 100)}%`,
      kd: a.deaths > 0 ? (a.kills / a.deaths).toFixed(2) : a.kills.toFixed(2),
      score: Math.round(a.acs / a.n),
    }));
    const weapons = Object.values(wpMap).sort((a, b) => b.kills - a.kills).map((w) => ({
      name: w.name,
      type: `${w.n} partida${w.n === 1 ? '' : 's'}`,
      hs: `${Math.round(w.hs / w.n)}% HS`,
      kills: `${w.kills} kills`,
    }));

    const wrNum = Math.round((wins / total) * 100);
    return {
      total,
      wins,
      losses,
      wr: `${wrNum}%`,
      wrNum,
      kd: totalDeaths > 0 ? (totalKills / totalDeaths).toFixed(2) : totalKills.toFixed(2),
      hs: `${avgHs.toFixed(1)}%`,
      hsNum: Math.round(avgHs),
      acs: String(Math.round(avgAcs)),
      agents,
      weapons,
    };
  }

  // ---------- Permanent User Profile Storage (survives reloads & deploys) ----------
  const USER_KEY = 'vants.track.user.v1';
  function loadSavedUser() {
    try {
      const direct = localStorage.getItem(USER_KEY);
      if (direct) return JSON.parse(direct);
      // Migrate from any older static DB key if user already edited before
      for (const oldKey of ['vants.track.real.v2', 'vants.track.real.v1', 'vants.track.static.v1']) {
        const raw = localStorage.getItem(oldKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.user && (parsed.user.handle !== 'Jugador' || parsed.user.avatar)) {
            localStorage.setItem(USER_KEY, JSON.stringify(parsed.user));
            return parsed.user;
          }
        }
      }
    } catch {}
    return null;
  }

  function saveUserLocally(u) {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      return true;
    } catch {
      try {
        const slim = { ...u, avatar: u.avatar && u.avatar.startsWith('data:') ? null : u.avatar };
        localStorage.setItem(USER_KEY, JSON.stringify(slim));
      } catch {}
      return false;
    }
  }

  // Hydrate user immediately on script load so UI never flashes default before bootstrap
  const hydratedUser = loadSavedUser();
  if (hydratedUser) state.user = { ...state.user, ...hydratedUser };

  // ---------- Permanent Discord Server Profile Storage + Live Members Sync ----------
  const DISCORD_KEY = 'vants.track.discord.v1';
  try {
    const savedSrv = localStorage.getItem(DISCORD_KEY);
    if (savedSrv) {
      const parsed = JSON.parse(savedSrv);
      state.discordServer = { ...state.discordServer, ...parsed };
      if (!state.discordServer.guildId) state.discordServer.guildId = '1546641331927908472';
    }
  } catch {}

  function saveDiscordServer(srv) {
    state.discordServer = { ...state.discordServer, ...srv };
    try { localStorage.setItem(DISCORD_KEY, JSON.stringify(state.discordServer)); } catch {}
  }

  async function syncDiscordWidget(guildId) {
    const id = String(guildId || state.discordServer.guildId || '1546641331927908472').trim();
    if (!/^\d{15,22}$/.test(id)) { state.discordWidget = null; state.discordMembers = []; return null; }
    // 1. Try our Cloudflare Worker endpoint /api/discord/members (returns all 35+ members when DISCORD_BOT_TOKEN secret is set, or Widget members otherwise)
    try {
      const res = await fetch(`/api/discord/members?guildId=${encodeURIComponent(id)}`);
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        state.discordSource = data.source || '';
        state.discordGuildLive = data.guild || null;
        state.discordMembers = Array.isArray(data.members) ? data.members : [];
        if (data.guild) {
          state.discordWidget = {
            name: data.guild.name,
            instant_invite: data.guild.invite || '',
            presence_count: data.guild.onlineCount || 0,
            member_count: data.guild.memberCount || state.discordMembers.length,
          };
        }
        autoSyncMyDiscordRank(state.discordMembers);
        render();
        return data;
      }
    } catch {}
    // 2. Direct public Discord Widget fallback (for localhost without Worker)
    try {
      const res = await fetch(`https://discord.com/api/guilds/${id}/widget.json`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      state.discordSource = 'widget_only';
      state.discordWidget = data;
      state.discordMembers = (data.members || []).map((m) => ({
        id: String(m.id),
        username: m.username,
        displayName: m.username,
        avatar: m.avatar_url,
        role: 'En línea · Discord',
        roleColor: '#5865f2',
        roles: [],
        status: m.status || 'online',
        online: true,
        activity: m.game?.name || '',
        rank: { tier_id: 0, tier: 'Sin clasificar', color: '#8b93a7', icon: 'assets/ranks/0.png', region: 'LATAM', fuente: 'Discord' },
      }));
      render();
      return data;
    } catch {
      return null;
    }
  }

  function normMatch(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  // Automatic sync: ONLY refreshes authenticated user's Discord profile (zero spoofing/impersonation)
  function autoSyncMyDiscordRank(members) {
    if (!Array.isArray(members) || !members.length) return;
    // Refresh viewedPlayer if currently inspecting a Discord member
    if (state.viewedPlayer?.discordId) {
      const fresh = members.find((m) => String(m.id) === String(state.viewedPlayer.discordId));
      if (fresh) state.viewedPlayer = buildDiscordProfile(fresh);
    }
    // Never auto-claim or sync a Discord profile unless authenticated via signed Discord OAuth2 session
    if (!state.auth.authenticated || !state.user.discordId) return;
    const me = members.find((m) => String(m.id) === String(state.user.discordId));
    if (!me) return;

    const r = me.rank || {};
    const tid = Number(r.tier_id) || 0;
    const nextRank = r.tier || 'Sin clasificar';
    const nextRegion = r.region || state.user.region || 'LATAM';
    const hasCustomDataAvatar = typeof state.user.avatar === 'string' && state.user.avatar.startsWith('data:');
    const nextAvatar = hasCustomDataAvatar ? state.user.avatar : (me.avatar || state.user.avatar);
    const prevPeakTier = getRankMeta(null, state.user.peakRank).tier;
    const nextPeak = tid >= prevPeakTier && tid > 0 ? nextRank : (state.user.peakRank || (tid > 0 ? nextRank : 'Sin registro'));

    const changed =
      state.user.discordUsername !== me.username ||
      Number(state.user.rankTier) !== tid ||
      state.user.rank !== nextRank ||
      state.user.rankSource !== 'ValoTracker' ||
      state.user.avatar !== nextAvatar;

    state.user = {
      ...state.user,
      discordId: String(me.id),
      discordUsername: me.username,
      discordRoles: me.roles || [],
      rankTier: tid,
      rankRr: 0,
      rank: nextRank,
      rankSource: tid > 0 ? 'ValoTracker' : 'Discord',
      peakRank: nextPeak,
      region: nextRegion,
      avatar: nextAvatar,
    };
    if (changed) saveUserLocally(state.user);
  }

  function buildDiscordProfile(mb, explicitPos) {
    const r = mb.rank || {};
    const tid = Number(r.tier_id ?? mb.tier_id) || 0;
    const tierName = r.tier || mb.tier || 'Sin clasificar';
    const rankedList = getMergedRanking();
    const foundPos = explicitPos || rankedList.find((x) => String(x.discord_id) === String(mb.id || mb.discord_id))?.pos || (tid > 0 ? 'Ranked' : 'Discord');
    return {
      discordId: String(mb.id || mb.discord_id || ''),
      username: mb.username || '',
      player: mb.displayName || mb.player || 'Jugador',
      team: state.discordGuildLive?.name || state.discordServer.name || 'VANTS Creators',
      tier: tierName,
      tier_id: tid,
      icon: r.icon || mb.icon || `assets/ranks/${tid}.png`,
      rr: 0,
      pos: foundPos,
      wr: 'ValoTracker',
      avatar: mb.avatar || null,
      color: r.color || mb.roleColor || '#5865f2',
      role: mb.role || 'Miembro Discord',
      roles: mb.roles || [],
      region: r.region || mb.region || 'LATAM',
      online: Boolean(mb.online),
      activity: mb.activity || '',
      joinedAt: mb.joinedAt || null,
      fuente: tid > 0 ? 'ValoTracker' : 'Discord',
      isDiscordMember: true,
      bio: mb.activity
        ? `Jugando ${mb.activity} en Discord · Miembro verificado de ${state.discordGuildLive?.name || 'VANTS Creators'}.`
        : `Perfil sincronizado automáticamente desde ${state.discordGuildLive?.name || 'VANTS Creators'} en Discord${mb.username ? ` (@${mb.username})` : ''}.`,
    };
  }

  syncDiscordWidget(state.discordServer.guildId);

  // ---------- Live Discord OAuth2 Session Sync (/api/auth/me) ----------
  async function syncAuthSession() {
    try {
      const sp = new URLSearchParams(window.location.search);
      const loginOk = sp.get('discord_login') === 'ok';
      const authSetup = sp.get('auth_setup') === '1';
      const authErr = sp.get('discord_error');
      const linkedProv = sp.get('linked');
      const linkErr = sp.get('link_err');
      const linkSetup = sp.get('link_setup');
      if (loginOk || authSetup || authErr || linkedProv || linkErr || linkSetup) {
        history.replaceState(null, '', window.location.pathname + (window.location.hash || '#perfil/temporada-4'));
      }

      fetch('/api/link/status', { credentials: 'same-origin' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d?.ok) { state.linkerStatus = d.providers || {}; render(); } })
        .catch(() => {});

      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        state.auth = {
          checked: true,
          authenticated: Boolean(data.authenticated),
          oauthConfigured: Boolean(data.oauthConfigured),
          clientId: data.clientId || state.auth.clientId,
          redirectUri: data.redirectUri || state.auth.redirectUri,
        };
        if (data.authenticated && data.user) {
          const u = data.user;
          const rk = u.rank || {};
          const tid = Number(rk.tier_id) || 0;
          const tierName = rk.tier || 'Sin clasificar';
          const hasCustomDataAvatar = typeof state.user.avatar === 'string' && state.user.avatar.startsWith('data:');
          state.user = {
            ...state.user,
            handle: u.displayName || u.username || state.user.handle,
            tag: u.username ? `@${u.username}` : '#DISCORD',
            avatar: hasCustomDataAvatar ? state.user.avatar : (u.avatar || state.user.avatar),
            team: u.guildName || 'VANTS Creators',
            mainRole: u.role || state.user.mainRole || 'Miembro',
            region: rk.region || state.user.region || 'LATAM',
            rankTier: tid,
            rankRr: 0,
            rank: tierName,
            peakRank: tid > 0 ? tierName : (state.user.peakRank || 'Sin registro'),
            rankSource: tid > 0 ? 'ValoTracker' : 'Discord',
            discordId: String(u.discordId),
            discordUsername: u.username || '',
            discordRoles: u.roles || [],
            discordAuthed: true,
          };
          saveUserLocally(state.user);
          fetchAccountsFor(String(u.discordId));
          if (loginOk) toast(`Sesión verificada con Discord: ${state.user.handle} (${state.user.rank})`);
        } else if (state.user.discordId || state.user.discordAuthed || state.user.rankSource === 'ValoTracker') {
          // Enforce real OAuth2 verification: unauthenticated visitors cannot hold a claimed Discord profile
          state.user = {
            ...state.user,
            discordId: '',
            discordUsername: '',
            discordRoles: [],
            discordAuthed: false,
            rankTier: 0,
            rankRr: 0,
            rank: 'Sin clasificar',
            rankSource: '',
          };
          saveUserLocally(state.user);
        }
        if (authSetup) {
          state.modal = 'rank-picker';
          toast('Falta agregar DISCORD_CLIENT_SECRET en Cloudflare para activar OAuth2');
        } else if (authErr) {
          toast(`No se pudo completar el login con Discord (${authErr})`);
        } else if (linkedProv) {
          const plName = CONNECTED_PLATFORMS.find((x) => x.id === linkedProv)?.name || linkedProv;
          toast(`Cuenta verificada con OAuth: ${plName}`);
        } else if (linkSetup) {
          toast(`Falta el Client Secret de ${linkSetup.toUpperCase()} en Cloudflare (puedes vincular tu usuario manualmente mientras tanto)`);
        } else if (linkErr) {
          toast(`No se pudo verificar la cuenta (${linkErr})`);
        }
        render();
      }
    } catch {}
  }
  syncAuthSession();

  async function fetchAccountsFor(discordId) {
    const id = String(discordId || '').trim();
    if (!/^\d{15,22}$/.test(id)) return {};
    try {
      const res = await fetch(`/api/accounts?discordId=${encodeURIComponent(id)}`, { credentials: 'same-origin' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if (data?.ok) {
          state.accountsByDiscordId[id] = data.accounts || {};
          render();
          return state.accountsByDiscordId[id];
        }
      }
    } catch {}
    return state.accountsByDiscordId[id] || {};
  }

  // ---------- Live ValoTracker Sync (roles de VALORANT desde Discord → VANTS TRACK) ----------
  async function syncValotracker() {
    try {
      const res = await fetch('/api/valotracker');
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if (data?.ok) {
          state.valotracker = data;
          render();
          return data;
        }
      }
    } catch {}
    // Fallback for localhost without Worker: query public int.vants.cc directly
    try {
      const [r1, r2] = await Promise.all([
        fetch('https://int.vants.cc/valorant/ranking').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('https://int.vants.cc/valorant/estado').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (r1?.ok || r2?.ok) {
        state.valotracker = {
          ok: true,
          totalDiscord: r2?.ultima?.miembros || 0,
          totalRanked: r2?.ultima?.con_rango || 0,
          ultima: r2?.ultima || null,
          distribution: [],
          jugadores: (r1?.jugadores || []).map((j, idx) => ({
            pos: idx + 1,
            pid: j.pid,
            player: j.nick,
            avatar: j.avatar || null,
            tier_id: Number(j.tier_id) || 0,
            tier: j.tier || 'Sin clasificar',
            icon: `assets/ranks/${Number(j.tier_id) || 0}.png`,
            region: j.region ? String(j.region).toUpperCase() : 'LATAM',
            actualizado: j.actualizado || null,
            fuente: 'ValoTracker',
          })),
        };
        render();
      }
    } catch {}
    return null;
  }
  syncValotracker();

  function getMergedRanking() {
    const out = [];
    const seen = new Set();
    for (const j of (state.valotracker?.jugadores || [])) {
      const k = String(j.discord_id || j.player || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push({
        pos: out.length + 1,
        discord_id: j.discord_id || '',
        username: j.username || '',
        player: j.player,
        team: j.region || 'LATAM',
        tier: j.tier,
        tier_id: j.tier_id,
        icon: j.icon,
        avatar: j.avatar,
        role: j.role || 'Miembro',
        roles: j.roles || [],
        online: Boolean(j.online),
        activity: j.activity || '',
        joinedAt: j.joinedAt || null,
        rr: j.tier_id * 100,
        wr: 'ValoTracker',
        color: j.color || getRankMeta(j.tier_id).color,
        fuente: 'ValoTracker',
      });
    }
    for (const r of (state.leaderboard || [])) {
      const k = String(r.player || '').toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push({ ...r, pos: out.length + 1 });
    }
    return out;
  }

  let staticDbCache = null;
  function getStaticDb() {
    if (!staticDbCache) {
      try {
        const raw = localStorage.getItem(STATIC_KEY);
        staticDbCache = raw ? JSON.parse(raw) : seedStaticDb();
      } catch { staticDbCache = seedStaticDb(); }
      const savedU = loadSavedUser();
      if (savedU) staticDbCache.user = { ...staticDbCache.user, ...savedU };
    }
    return staticDbCache;
  }
  function persistStaticDb() {
    const db = getStaticDb();
    saveUserLocally(db.user);
    try { localStorage.setItem(STATIC_KEY, JSON.stringify(db)); } catch {}
  }

  function localNow() {
    return new Date().toLocaleTimeString('es-VE', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  }

  function handleStaticApi(path, body = {}) {
    const db = getStaticDb();
    if (path === '/api/bootstrap') return db;
    if (path === '/api/profile/update') {
      const u = db.user;
      if (body.handle !== undefined) {
        const h = String(body.handle).trim().slice(0, 24);
        if (h) u.handle = h;
      }
      if (body.tag !== undefined) {
        const tg = String(body.tag).trim().slice(0, 10);
        if (tg) u.tag = tg.startsWith('#') ? tg : '#' + tg;
      }
      if (body.rankTier !== undefined) {
        u.rankTier = Math.max(0, Math.min(27, Number(body.rankTier) || 0));
        if (body.rankRr !== undefined) u.rankRr = Math.max(0, Math.min(9999, Number(body.rankRr) || 0));
        u.rank = body.rank || formatRankLabel(u.rankTier, u.rankRr);
        if (u.rankTier > 0) u.peakRank = getRankMeta(u.rankTier).name;
      } else if (body.rank) {
        u.rank = String(body.rank).trim().slice(0, 32);
      }
      if (body.rankSource !== undefined) u.rankSource = String(body.rankSource || '').trim().slice(0, 32);
      if (body.discordId !== undefined) u.discordId = String(body.discordId || '').trim().slice(0, 24);
      if (body.peakRank) u.peakRank = String(body.peakRank).trim().slice(0, 36);
      if (body.team !== undefined) u.team = String(body.team).trim().slice(0, 32) || 'Sin equipo';
      if (body.region !== undefined) u.region = String(body.region).trim().slice(0, 32) || 'Sin definir';
      if (body.mainRole !== undefined) u.mainRole = String(body.mainRole).trim().slice(0, 28) || 'Sin rol';
      if (body.bio !== undefined) u.bio = String(body.bio).trim().slice(0, 180);
      if (body.color) u.color = body.color;
      if (body.avatar !== undefined) u.avatar = body.avatar || null;
      saveUserLocally(u);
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
    if (path === '/api/matches/add') {
      const resType = body.res === 'loss' ? 'loss' : 'win';
      const kills = Math.max(0, Number(body.kills) || 0);
      const deaths = Math.max(0, Number(body.deaths) || 0);
      const hs = Math.max(0, Math.min(100, Number(body.hs) || 0));
      const acs = Math.max(0, Number(body.acs) || 0);
      const rrNum = Number(body.rrDelta) || 0;
      const match = {
        id: 'mt_' + Date.now().toString(36),
        res: resType,
        label: resType === 'win' ? 'Victoria' : 'Derrota',
        game: String(body.game || 'VALORANT').trim().slice(0, 28),
        map: String(body.map || 'Mapa').trim().slice(0, 28),
        score: String(body.score || '0 - 0').trim().slice(0, 16),
        agent: String(body.agent || 'Jugador').trim().slice(0, 24),
        weapon: String(body.weapon || '').trim().slice(0, 24),
        color: resType === 'win' ? '#2dd4bf' : '#ef233c',
        kills, deaths, hs: `${hs}%`, hsNum: hs,
        kd: deaths > 0 ? (kills / deaths).toFixed(2) : kills.toFixed(2),
        avg: String(acs), acsNum: acs,
        pct: Math.max(10, Math.min(100, Math.round(acs / 3.5))),
        rr: rrNum >= 0 ? `+${rrNum} RR` : `${rrNum} RR`,
        season: 'Temporada 4 · Split Actual',
        date: new Date().toLocaleDateString('es-VE'),
      };
      db.matches ||= [];
      db.matches.unshift(match);
      persistStaticDb();
      return { match, matches: db.matches };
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
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
      const res = await fetch(path, body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (path === '/api/profile/update' && data?.user) saveUserLocally(data.user);
      return data;
    } catch (err) {
      if (path === '/api/bootstrap') throw err;
      state.staticMode = true;
      return handleStaticApi(path, body);
    }
  }

  const PROFILE_HASH = {
    s4: '#perfil/temporada-4',
    cuentas: '#perfil/cuentas',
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
    youtube: '#youtube',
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
    else if (h === '#youtube') state.page = 'youtube';
    else if (h === '#comunidad') state.page = 'community';
    else if (h === '#perfil/cuentas') { state.page = 'profile'; state.profileSeason = 'cuentas'; }
    else if (h === '#perfil/historial') { state.page = 'profile'; state.profileSeason = 'overall'; }
    else if (h === '#perfil/torneos') { state.page = 'profile'; state.profileSeason = 'comp'; }
    else if (h === '#perfil/integraciones' || h === '#integraciones') { state.page = 'profile'; state.profileSeason = 'integrations'; }
    else if (h === '#perfil/dashboard' || h === '#dashboard') { state.page = 'profile'; state.profileSeason = 'dashboard'; }
    else if (h === '#perfil/clips' || h === '#clips') { state.page = 'profile'; state.profileSeason = 'clips'; }
    else if (h === '#perfil' || h === '#perfil/temporada-4') { state.page = 'profile'; state.profileSeason = 's4'; }
    else syncHash();
    if (state.page === 'youtube' && !state.yt.loaded && !state.yt.loading) loadYouTubeChannel(state.yt.query);
    if (shouldRender) render();
  }

  function fmtCompact(n) {
    const v = Number(n) || 0;
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (v >= 10_000) return `${(v / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return new Intl.NumberFormat('es-ES').format(v);
  }

  function fmtRelDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
    if (diffSec < 3600) return `hace ${Math.max(1, Math.floor(diffSec / 60))} min`;
    if (diffSec < 86400) return `hace ${Math.floor(diffSec / 3600)} h`;
    const days = Math.floor(diffSec / 86400);
    if (days < 30) return `hace ${days} día${days === 1 ? '' : 's'}`;
    const months = Math.floor(days / 30);
    if (months < 12) return `hace ${months} mes${months === 1 ? '' : 'es'}`;
    const years = Math.floor(months / 12);
    return `hace ${years} año${years === 1 ? '' : 's'}`;
  }

  async function loadYouTubeAutoConfig() {
    try {
      const r = await fetch('/api/youtube/auto-config', { credentials: 'same-origin' });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        state.yt.auto = {
          loaded: true,
          oauthConfigured: Boolean(d.oauthConfigured),
          connected: Boolean(d.connected),
          canUpload: Boolean(d.canUpload),
          canSubscribe: Boolean(d.canSubscribe),
          channelHandle: d.channelHandle || null,
          autoUpload: d.autoUpload !== false,
          privacy: d.privacy || 'unlisted',
          format: d.format || 'short',
        };
      }
    } catch {}
  }

  async function loadYouTubeChannel(handleOrQuery = '@feispla', fresh = false) {
    const q = String(handleOrQuery || '@feispla').trim() || '@feispla';
    state.yt.loading = true;
    state.yt.error = null;
    state.yt.query = q;
    if (state.page === 'youtube') render();
    try {
      const params = new URLSearchParams({ handle: q });
      if (fresh) params.set('fresh', '1');
      const [r] = await Promise.all([
        fetch(`/api/youtube/channel?${params.toString()}`),
        !state.yt.auto.loaded || fresh ? loadYouTubeAutoConfig() : Promise.resolve(),
      ]);
      const d = await r.json().catch(() => ({}));
      if (Array.isArray(d.communityChannels) && d.communityChannels.length) {
        state.yt.communityChannels = d.communityChannels;
      }
      if (!r.ok || !d.ok) {
        throw new Error(d.error || 'No se pudo cargar el canal de YouTube.');
      }
      state.yt.channel = d.channel || null;
      state.yt.videos = Array.isArray(d.videos) ? d.videos.filter((v) => !v.isShort) : [];
      state.yt.shortsCount = Number(d.shortsCount || 0);
      state.yt.lastPublishedAt = d.lastPublishedAt || d.videos?.[0]?.publishedAt || null;
      state.yt.fetchedAt = d.fetchedAt || null;
      state.yt.loaded = true;
      state.yt.error = null;
    } catch (err) {
      state.yt.error = String(err?.message || err);
    } finally {
      state.yt.loading = false;
      if (state.page === 'youtube') render();
    }
  }

  window.addEventListener('hashchange', () => applyHashRoute(true));

  async function bootstrap() {
    applyHashRoute(false);
    try {
      const d = await api('/api/bootstrap');
      const localU = loadSavedUser();
      state.user = d.user || state.user;
      if (localU && state.user.handle === 'Jugador' && localU.handle !== 'Jugador') {
        state.user = { ...state.user, ...localU };
      }
      state.games = d.games || [];
      state.clips = d.clips || [];
      state.matches = d.matches || [];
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
      state.matches = d.matches || [];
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
      ['youtube', 'YouTube'],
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
          ${state.auth.authenticated
            ? `<button class="btn btn-outline btn-sm js-my-profile">${userAvatar} ${esc(state.user.handle)}</button>`
            : `<button class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Entrar con Discord</button>
               <button class="btn btn-outline btn-sm js-my-profile">${userAvatar} ${esc(state.user.handle)}</button>`}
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

  // ---------- Page 1: Juegos ----------
  function renderGamesPage() {
    const games = state.games.slice();
    if (state.gameSort === 'hours') games.sort((a, b) => b.hours - a.hours);
    return `
    <section class="home-top">
      <div class="container">
        <h1 class="home-headline">Estadísticas e insights reales de tus partidas</h1>
        <div class="home-metrics-bar">
          <div class="home-metrics">
            <div class="hm-item"><b>${state.valotracker.totalRanked || getMergedRanking().length}</b><span>Con rango ValoTracker</span></div>
            <div class="hm-div"></div>
            <div class="hm-item"><b>${state.valotracker.totalDiscord || state.discordMembers.length}</b><span>Miembros en Discord</span></div>
            <div class="hm-div"></div>
            <div class="hm-item">
              <div class="compliant-icons"><span>RIOT</span><span>EPIC</span><span>EA</span></div>
              <span>Plataformas compatibles</span>
            </div>
          </div>
          <button class="btn btn-red js-install-pwa">${SVG.win} Descargar VANTS PC</button>
        </div>
      </div>
    </section>

    <main class="container">
      <div class="section-bar">
        <h2>Todos los juegos <small>${games.length} títulos disponibles</small></h2>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-sort-games">Ordenar: ${state.gameSort === 'popular' ? 'Catálogo' : 'Más jugados'}</button>
          <button class="btn btn-outline btn-sm" data-pseason="integrations">Ver integraciones</button>
        </div>
      </div>

      <div class="poster-grid">
        ${games.map((g) => {
          const p = POSTER_ART[g.id] || { art: g.cover, tint: 'none' };
          return `
          <button class="poster-card" data-open-game="${g.id}">
            <div class="poster-art">
              <img class="keyart" src="${p.art}" alt="${esc(g.title)}" style="filter:${p.tint}">
            </div>
            <div class="poster-title">
              <b>${esc(g.title)}</b>
              ${g.status === 'soon' ? '<span class="soon-pill">PRÓXIMAMENTE</span>' : `<span>${g.hours || 0}h</span>`}
            </div>
          </button>`;
        }).join('')}
      </div>
    </main>
    ${renderFooter()}`;
  }

  // ---------- Page 2: Tracker & Performance (Zero Mock Data) ----------
  function renderTrackerPage() {
    const g = state.games.find((x) => x.id === state.selectedGameId) || state.games[0];
    if (!g) return '';
    const isRunning = state.playingGameId === g.id;
    const ctaTxt = isRunning ? 'Cerrar juego' : g.status === 'installed' ? 'Jugar ahora' : 'Conectar juego';
    const mergedRank = getMergedRanking();
    const top3 = mergedRank.slice(0, 3);
    const vt = state.valotracker || {};
    const vtDist = vt.distribution || [];
    const vtMax = Math.max(1, ...vtDist.map((d) => d.count));
    const gameMatches = state.matches.filter((m) => m.game === g.title);
    const st = computeMatchStats(gameMatches);
    const gameClips = state.clips.filter((c) => c.game === g.title).slice(0, 3);
    const chips = ['Perfil', 'Clasificación', 'Stats en vivo', 'Overlay Agentes', 'Pantalla de carga', 'Post-Partida', 'Armas', 'Mapas', 'Lineups', 'Guías'];
    const headPct = st.total ? st.hsNum : 0;
    const bodyPct = st.total ? Math.max(0, Math.round((100 - headPct) * 0.72)) : 0;
    const legPct = st.total ? Math.max(0, 100 - headPct - bodyPct) : 0;

    return `
    <div class="tx-subnav">
      <div class="tx-subnav-inner">
        <button class="tx-sublink active" data-page="tracker">Inicio</button>
        <button class="tx-sublink" data-pseason="s4">Estadísticas</button>
        <button class="tx-sublink js-scroll-ranking">Clasificación</button>
        <button class="tx-sublink" data-pseason="clips">Lineups & Clips</button>
        <button class="tx-sublink" data-pseason="integrations">Overlays</button>
        <button class="tx-sublink" data-pseason="overall">Agentes</button>
        <button class="tx-sublink" data-pseason="s4">Armas</button>
      </div>
    </div>

    <section class="tx-banner" style="background-image:url('${g.cover}')">
      <div class="tx-banner-inner">
        <div class="tx-left">
          <div class="tx-wordmark"><img src="${g.logo}" alt="${esc(g.title)}">${esc(g.title)}</div>
          <form class="tx-white-search" id="tracker-search">
            ${SVG.search}
            <input id="ts-input" type="text" placeholder="Buscar jugador en ${esc(g.title)}..." autocomplete="off">
            <button type="submit">Buscar</button>
          </form>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
            <button class="btn ${isRunning ? 'btn-ok' : 'btn-red'}" data-play-game="${g.id}">${isRunning ? '' : SVG.play} ${ctaTxt}</button>
            <button class="btn btn-outline js-open-match">+ Registrar partida</button>
            <button class="btn btn-outline js-open-clip">Subir clip</button>
          </div>
          <div class="tx-inline-stats">
            <span><b>${vt.totalRanked || mergedRank.length}</b> Con rango ValoTracker</span>
            <span><b>${vt.totalDiscord || state.discordMembers.length}</b> En Discord</span>
            <span><b>${gameMatches.length}</b> Partidas</span>
          </div>
        </div>

        <div class="podium-row">
          ${top3.length
            ? top3.map((r, i) => `
              <div class="pod-card p${i + 1}">
                <span class="pod-rank">#${r.pos}</span>
                <span class="pod-region">${esc(r.fuente === 'ValoTracker' ? `${r.team || 'LATAM'} · ValoTracker` : (r.team || 'Sin equipo'))}</span>
                <div class="pod-av" style="background:${r.color || '#ef233c'}">
                  ${r.avatar ? `<img src="${esc(r.avatar)}" alt="${esc(r.player)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : esc(r.player.charAt(0).toUpperCase())}
                </div>
                <b>${esc(r.player)}</b>
                <span class="pod-rr" style="display:inline-flex;align-items:center;gap:5px">
                  ${r.icon ? `<img src="${r.icon}" alt="${esc(r.tier)}" style="width:18px;height:18px;object-fit:contain">` : ''}
                  ${esc(r.fuente === 'ValoTracker' ? r.tier : `${r.rr} RR`)}
                </span>
                <button class="pod-foot" data-inspect-player="${esc(r.player)}">Ver perfil</button>
              </div>`).join('')
            : `<div class="empty-box" style="width:100%;max-width:420px;background:rgba(19,21,27,.86)">
                 <b>Clasificación vacía</b>
                 <p>Aún no hay jugadores registrados en la tabla Ranked. Agrega jugadores reales desde el Dashboard.</p>
                 <button class="btn btn-red btn-sm js-open-rank">+ Agregar al ranking</button>
               </div>`}
        </div>
      </div>
    </section>

    <div class="container">
      <section class="tx-section">
        <div class="two-col">
          <div class="matte-card">
            <h3>Estadísticas por Agente · ${esc(g.title)}</h3>
            <p class="matte-sub">Calculadas automáticamente a partir de tus partidas registradas en ${esc(g.title)}.</p>
            ${st.agents.length
              ? `<table class="stat-table">
                  <thead><tr><th>Agente</th><th>Win%</th><th>KD</th><th>Avg.Score</th></tr></thead>
                  <tbody>
                    ${st.agents.map((a) => `
                      <tr>
                        <td><div class="ag-cell"><span class="ag-badge" style="background:${a.color}">${esc(a.name.charAt(0).toUpperCase())}</span>${esc(a.name)}</div></td>
                        <td>${esc(a.win)}</td>
                        <td>${esc(a.kd)}</td>
                        <td>${a.score}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>`
              : `<div class="empty-box">
                   <b>Sin estadísticas aún</b>
                   <p>Registra tu primera partida en ${esc(g.title)} para calcular Win%, K/D y puntuación por agente.</p>
                   <button class="btn btn-outline btn-sm js-open-match">+ Registrar partida</button>
                 </div>`}
            <button class="card-foot-link" data-pseason="dashboard">Abrir Dashboard del perfil</button>
          </div>

          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
              <div>
                <h3>Rangos en Discord · ValoTracker</h3>
                <p class="matte-sub" style="margin-top:4px">${vt.totalRanked || 0} de ${vt.totalDiscord || state.discordMembers.length || 0} miembros en VANTS Creators · automático al entrar al Discord.</p>
              </div>
              <span class="vt-source-pill">Automático · En vivo</span>
            </div>
            ${vtDist.length
              ? `<div class="vt-dist-list">
                  ${vtDist.map((d) => `
                    <div class="vt-dist-row">
                      <div class="vt-dist-lbl"><img src="${d.icon}" alt="${esc(d.name)}"><span>${esc(d.name)}</span></div>
                      <div class="vt-dist-bar"><i style="width:${Math.max(8, Math.round((d.count / vtMax) * 100))}%;background:${d.color}"></i></div>
                      <span class="vt-dist-n">${d.count}</span>
                    </div>`).join('')}
                </div>`
              : `<div class="empty-box"><b>Sincronizando ValoTracker...</b><p>Los rangos reales de tu servidor de Discord se muestran aquí automáticamente.</p></div>`}
            <button class="card-foot-link ${state.auth.authenticated ? 'js-my-profile' : 'js-discord-login'}">${state.auth.authenticated ? 'Ver mi perfil verificado' : 'Iniciar sesión con Discord para reclamar tu perfil'}</button>
          </div>

          <div class="matte-card">
            <h3>Clips de ${esc(g.title)}</h3>
            <p class="matte-sub">Jugadas reales guardadas con VANTS Clipper.</p>
            ${gameClips.length
              ? `<div style="display:flex;flex-direction:column;gap:8px">
                  ${gameClips.map((c) => `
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
                </div>`
              : `<div class="empty-box">
                   <b>Sin clips de ${esc(g.title)}</b>
                   <p>Sube o registra tu primer clip para verlo aquí y en tu pestaña de Clips Destacados.</p>
                 </div>`}
            <button class="card-foot-link js-open-clip">Subir nuevo clip</button>
          </div>
        </div>
      </section>

      <!-- Live Automatic Discord + ValoTracker Roster & Leaderboard -->
      <section id="clasificacion-discord" style="padding-bottom:56px">
        <div class="matte-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
            <div>
              <h3>Clasificación Automática · VANTS Creators Discord</h3>
              <p class="matte-sub" style="margin-top:4px">Todo miembro que entra al Discord aparece aquí automáticamente con su perfil y rango de ValoTracker.</p>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <span class="vt-source-pill">${state.discordMembers.length || vt.totalDiscord || 0} miembros en vivo</span>
              ${state.auth.authenticated
                ? '<button class="btn btn-outline btn-sm js-my-profile">Mi perfil verificado</button>'
                : `<button class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Entrar con Discord</button>`}
            </div>
          </div>
          ${(() => {
            const roster = (state.discordMembers && state.discordMembers.length)
              ? state.discordMembers
              : (vt.jugadores || []).map((j) => ({
                  id: j.discord_id,
                  displayName: j.player,
                  username: j.username || '',
                  avatar: j.avatar,
                  role: j.role || 'Miembro',
                  online: j.online,
                  rank: { tier_id: j.tier_id, tier: j.tier, icon: j.icon, color: j.color, region: j.region, fuente: 'ValoTracker' },
                }));
            return roster.length
              ? `<div class="vt-roster-wrap">
                  <table class="stat-table">
                    <thead><tr><th>#</th><th>Jugador (Discord)</th><th>Rango VALORANT</th><th>Región</th><th>Estado</th><th></th></tr></thead>
                    <tbody>
                      ${roster.map((mb, idx) => {
                        const rk = mb.rank || { tier_id: 0, tier: 'Sin clasificar', icon: 'assets/ranks/0.png', region: 'LATAM' };
                        const isLinkedMe = state.user.discordId && String(state.user.discordId) === String(mb.id);
                        return `
                        <tr>
                          <td style="font-family:var(--f-mono);color:${idx < 3 && rk.tier_id > 0 ? 'var(--red)' : 'var(--tx-3)'};font-weight:700">#${idx + 1}</td>
                          <td>
                            <div style="display:flex;align-items:center;gap:10px">
                              <div class="srv-member-av" style="width:32px;height:32px;flex-shrink:0">
                                <img src="${esc(mb.avatar)}" alt="${esc(mb.displayName)}">
                                <span class="srv-member-dot ${mb.online ? 'on' : ''}"></span>
                              </div>
                              <div>
                                <b style="color:#fff;font-size:13.5px;display:block">${esc(mb.displayName)} ${isLinkedMe ? '<span class="prof-pill red" style="margin-left:4px;font-size:10px;padding:1px 6px">TÚ</span>' : ''}</b>
                                <small style="color:var(--tx-3);font-size:11.5px">${mb.username ? `@${esc(mb.username)}` : esc(mb.role || 'Discord')}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style="display:inline-flex;align-items:center;gap:7px;font-weight:600;color:${rk.tier_id > 0 ? '#fff' : 'var(--tx-3)'}">
                              <img src="${rk.icon}" alt="${esc(rk.tier)}" style="width:22px;height:22px;object-fit:contain">
                              ${esc(rk.tier)}
                            </span>
                          </td>
                          <td style="font-family:var(--f-mono);font-size:12px">${esc(rk.region || 'LATAM')}</td>
                          <td>
                            <span class="vt-status-pill ${mb.online ? 'on' : ''}">${mb.online ? (mb.activity ? esc(mb.activity) : 'En línea') : 'Discord'}</span>
                          </td>
                          <td style="text-align:right">
                            <button class="btn btn-outline btn-sm" data-inspect-discord="${esc(mb.id)}">Ver perfil</button>
                          </td>
                        </tr>`;
                      }).join('')}
                    </tbody>
                  </table>
                </div>`
              : `<div class="empty-box"><b>Sincronizando miembros de Discord...</b><p>Conectando con VANTS Creators en vivo.</p></div>`;
          })()}
        </div>
      </section>

      <!-- The Latest — 3 Tall Editorial Showcase Cards (Extracted Reference Artwork) -->
      <section style="padding-bottom:64px">
        <div class="latest-head"><b>Lo más reciente</b> Explora mapas, agentes y herramientas de VANTS TRACK.</div>
        <div class="latest-grid">
          <button class="latest-card" data-pseason="s4">
            <img src="assets/latest-1.jpg?v=hd" alt="Guía de mapas y rendimiento">
            <div class="latest-cap"><small>Estadísticas</small><b>Analiza tu rendimiento por mapa</b></div>
          </button>
          <button class="latest-card" data-pseason="integrations">
            <img src="assets/latest-2.jpg?v=hd" alt="Overlays e integraciones">
            <div class="latest-cap"><small>Integraciones</small><b>Overlays y adaptadores en vivo</b></div>
          </button>
          <button class="latest-card" data-pseason="clips">
            <img src="assets/latest-3.jpg?v=hd" alt="Clips y jugadas">
            <div class="latest-cap"><small>VANTS Clipper</small><b>Guarda y comparte tus mejores jugadas</b></div>
          </button>
        </div>
      </section>

      <section class="perf-wrap">
        <h2 class="perf-title">Rendimiento real en ${esc(g.title)}</h2>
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
                ${(() => {
                  const rm = getRankMeta(state.user.rankTier, state.user.rank);
                  return `<div class="rank-gem val-emblem" style="border-color:${rm.color}55;box-shadow:0 0 20px ${rm.color}28"><img src="${rm.icon}" alt="${esc(rm.name)}"></div>`;
                })()}
                <div>
                  <b style="font-size:17px;display:block">${esc(state.user.rank || 'Sin clasificar')}</b>
                  <span style="font-size:12px;color:var(--tx-3)">${st.wins}W · ${st.losses}L &nbsp; ${st.wr} WR</span>
                </div>
              </div>
              <div class="rank-kv">
                <div><span>Kills/Death</span><b>${st.kd}</b></div>
                <div><span>Headshot %</span><b>${st.hs}</b></div>
                <div><span>Combat Score</span><b>${st.acs}</b></div>
                <div><span>Partidas</span><b>${st.total}</b></div>
              </div>
            </div>

            <div class="shots-card">
              <small>PRECISIÓN DE DISPAROS · PARTIDAS REGISTRADAS</small>
              <div class="shots-row">
                <svg width="78" height="78" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#262933" stroke-width="6"/>
                  ${st.total ? `
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff" stroke-width="6"/>
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#ef233c" stroke-width="6" stroke-dasharray="${Math.round(legPct * 0.88)} 88" stroke-dashoffset="22"/>
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#2dd4bf" stroke-width="6" stroke-dasharray="${Math.round(headPct * 0.88)} 88" stroke-dashoffset="-8"/>
                  ` : ''}
                </svg>
                <div class="shots-leg">
                  <span><b style="color:#2dd4bf">${st.total ? `${headPct}%` : '—'}</b> Head hits</span>
                  <span><b style="color:#ffffff">${st.total ? `${bodyPct}%` : '—'}</b> Body hits</span>
                  <span><b style="color:#ef233c">${st.total ? `${legPct}%` : '—'}</b> Leg hits</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="match-summary">
              <div>
                <div class="ms-metrics">
                  <div><b>${st.wins}W ${st.losses}L</b><small>Registradas</small></div>
                  <div><b>${st.wr}</b><small>Winrate</small></div>
                  <div><b>${st.kd}</b><small>K/D</small></div>
                  <div><b>${st.acs}</b><small>Avg. Score</small></div>
                </div>
                <div class="ms-bar"><i style="width:${st.wrNum}%"></i></div>
              </div>
            </div>

            <div class="match-list">
              ${gameMatches.length
                ? gameMatches.map((m) => `
                  <div class="match-row">
                    <div class="m-av" style="background:${m.color}">${esc((m.agent || 'J').charAt(0).toUpperCase())}</div>
                    <div class="m-res ${m.res}"><b>${m.label}</b><small>${esc(m.map)} · ${esc(m.score)}</small></div>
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
                  </div>`).join('')
                : `<div class="empty-box" style="margin:12px 0">
                     <b>Sin partidas registradas en ${esc(g.title)}</b>
                     <p>Registra tus partidas reales para construir tu historial y métricas automáticamente.</p>
                     <button class="btn btn-red btn-sm js-open-match">+ Registrar partida</button>
                   </div>`}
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

  // ---------- Page: Perfil del Jugador (100% Datos Reales) ----------
  function renderProfilePage() {
    const vp = state.viewedPlayer;
    const isMe = !vp;
    const allMatches = state.matches || [];
    const st = computeMatchStats(allMatches);
    const lbEntry = state.leaderboard.find((r) => r.player === (isMe ? state.user.handle : vp.player));

    const p = isMe
      ? {
          handle: state.user.handle || 'Jugador',
          tag: state.user.tag || '#VANTS',
          rank: state.user.rank || 'Sin clasificar',
          rankTier: state.user.rankTier || 0,
          rankRr: state.user.rankRr || 0,
          peakRank: state.user.peakRank || 'Sin registro',
          team: state.user.team || 'Sin equipo',
          region: state.user.region || 'Sin definir',
          mainRole: state.user.mainRole || 'Sin rol',
          bio: state.user.bio || 'Completa tu perfil competitivo desde Editar perfil.',
          avatar: state.user.avatar,
          color: state.user.color || '#ef233c',
          wr: st.wr,
          kd: st.kd,
          hs: st.hs,
          acs: st.acs,
          rrPct: state.user.rankTier > 0
            ? (state.user.rankTier >= 24 ? Math.min(100, Math.round(((Number(state.user.rankRr) || 0) / 500) * 100)) : Math.min(100, Number(state.user.rankRr) || 0))
            : st.wrNum,
        }
      : {
          handle: vp.player,
          tag: vp.username ? `@${vp.username}` : '#DISCORD',
          rank: vp.tier || 'Sin clasificar',
          rankTier: Number(vp.tier_id) || getRankMeta(null, vp.tier).tier,
          rankRr: Number(vp.rr) || 0,
          peakRank: typeof vp.pos === 'number' ? `#${vp.pos} en VANTS Creators` : (vp.tier && vp.tier !== 'Sin clasificar' ? vp.tier : 'Miembro Discord'),
          team: vp.team || 'VANTS Creators',
          region: vp.region || 'LATAM',
          mainRole: vp.role || 'Miembro Discord',
          roles: vp.roles || [],
          joinedAt: vp.joinedAt || null,
          online: Boolean(vp.online),
          discordId: vp.discordId || vp.discord_id || '',
          bio: vp.bio || `Perfil sincronizado automáticamente desde VANTS Creators en Discord.`,
          avatar: vp.avatar || null,
          color: vp.color || '#5865f2',
          wr: vp.wr || '—',
          kd: '—',
          hs: '—',
          acs: '—',
          rrPct: (Number(vp.tier_id) || 0) > 0 ? Math.min(100, Math.round(((Number(vp.tier_id) || 0) / 27) * 100)) : 0,
        };
    const rankMeta = getRankMeta(p.rankTier, p.rank);

    const season = state.profileSeason || 's4';
    const filteredMatches = allMatches.filter((m) => state.profileMatchFilter === 'all' || m.res === state.profileMatchFilter);
    const totalHours = state.games.reduce((a, g) => a + Number(g.hours || 0), 0).toFixed(1);
    const lbPos = lbEntry ? `#${lbEntry.pos}` : '—';
    const totalPrize = state.tournaments.reduce((a, t) => {
      const m = String(t.prize || '').replace(/,/g, '').match(/(\d+)/);
      return a + (m ? Number(m[1]) : 0);
    }, 0);
    const totalTeams = state.tournaments.reduce((a, t) => a + (t.teams ? t.teams.length : 0), 0);

    let tabBody = '';

    if (season === 's4') {
      const headPct = st.total ? st.hsNum : 0;
      const bodyPct = st.total ? Math.max(0, Math.round((100 - headPct) * 0.72)) : 0;
      const legPct = st.total ? Math.max(0, 100 - headPct - bodyPct) : 0;

      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Winrate · Split 04</small><b>${esc(p.wr)}</b><span>${st.total ? `${st.wins}W · ${st.losses}L` : 'Sin partidas registradas'}</span></div>
        <div class="kpi-box"><small>K/D Ratio</small><b>${esc(p.kd)}</b><span>${st.total ? `${st.total} partidas` : 'Registra tu primera partida'}</span></div>
        <div class="kpi-box"><small>Headshot %</small><b>${esc(p.hs)}</b><span>${st.total ? 'Promedio registrado' : 'Sin datos aún'}</span></div>
        <div class="kpi-box"><small>Avg. Combat Score</small><b>${esc(p.acs)}</b><span>${st.total ? 'Impacto por partida' : 'Sin datos aún'}</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="rank-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span style="font-size:12px;font-weight:600;color:var(--tx-3);text-transform:uppercase;font-family:var(--f-mono)">Rango VALORANT</span>
              ${isMe
                ? (state.auth.authenticated
                    ? '<span class="vt-source-pill">Verificado · Discord</span>'
                    : `<button class="btn btn-discord btn-sm js-discord-login" style="height:26px;padding:0 10px;font-size:11.5px">${SVG.discord} Entrar con Discord</button>`)
                : '<span class="vt-source-pill">Automático · ValoTracker</span>'}
            </div>
            <div class="rank-hero">
              <div class="rank-gem val-emblem" style="border-color:${rankMeta.color}66;box-shadow:0 0 22px ${rankMeta.color}28">
                <img src="${rankMeta.icon}" alt="${esc(rankMeta.name)}">
              </div>
              <div>
                <b style="font-size:18px;display:block;color:${rankMeta.tier > 0 ? '#fff' : 'var(--tx-2)'}">${esc(p.rank)}</b>
                <span style="font-size:12px;color:var(--tx-3)">${!isMe
                  ? (rankMeta.tier > 0 ? 'Sincronizado automáticamente vía ValoTracker · Discord' : 'Miembro de VANTS Creators sin rol de rango aún')
                  : (state.auth.authenticated
                      ? `Automático · Discord ValoTracker${state.user.discordUsername ? ` (@${esc(state.user.discordUsername)})` : ''}`
                      : 'Inicia sesión con Discord para reclamar tu perfil y activar tu rango automático')}</span>
              </div>
            </div>
            <div class="rr-track"><div class="rr-fill" style="width:${p.rrPct}%;background:linear-gradient(90deg, ${rankMeta.color}, #2dd4bf)"></div></div>
            <div class="rank-kv">
              <div><span>Partidas</span><b>${st.total}</b></div>
              <div><span>Victorias</span><b>${st.wins}</b></div>
              <div><span>Derrotas</span><b>${st.losses}</b></div>
              <div><span>Ranking</span><b>${lbPos}</b></div>
            </div>
          </div>

          <div class="shots-card" style="margin-top:0">
            <small>PRECISIÓN DE DISPAROS · PARTIDAS REGISTRADAS</small>
            <div class="shots-row">
              <svg width="78" height="78" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#262933" stroke-width="6"/>
                ${st.total ? `
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#ffffff" stroke-width="6"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#ef233c" stroke-width="6" stroke-dasharray="${Math.round(legPct * 0.88)} 88" stroke-dashoffset="22"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#2dd4bf" stroke-width="6" stroke-dasharray="${Math.round(headPct * 0.88)} 88" stroke-dashoffset="-8"/>
                ` : ''}
              </svg>
              <div class="shots-leg">
                <span><b style="color:#2dd4bf">${st.total ? `${headPct}%` : '—'}</b> Head hits</span>
                <span><b style="color:#ffffff">${st.total ? `${bodyPct}%` : '—'}</b> Body hits</span>
                <span><b style="color:#ef233c">${st.total ? `${legPct}%` : '—'}</b> Leg hits</span>
              </div>
            </div>
          </div>

          <div class="matte-card">
            <h3>Armas Principales</h3>
            ${st.weapons.length
              ? `<div>
                  ${st.weapons.map((w) => `
                    <div class="weapon-row">
                      <div><b>${esc(w.name)}</b><small>${esc(w.type)}</small></div>
                      <div class="weapon-stats"><span>${esc(w.hs)}</span>${esc(w.kills)}</div>
                    </div>`).join('')}
                </div>`
              : `<div class="empty-box"><b>Sin armas registradas</b><p>Al registrar una partida podrás indicar tu arma principal para ver estadísticas reales aquí.</p></div>`}
          </div>

          <div class="matte-card">
            <h3>Resumen de Cuenta</h3>
            <div class="ach-grid">
              <div class="ach-item"><small>INTEGRACIONES</small><b>${state.installedInts.size} activas</b></div>
              <div class="ach-item"><small>PARTIDAS</small><b>${st.total} registradas</b></div>
              <div class="ach-item"><small>CLIPPER</small><b>${state.clips.length} clips</b></div>
              <div class="ach-item"><small>EQUIPO</small><b>${esc(p.team)}</b></div>
            </div>
          </div>
        </div>

        <div class="prof-col">
          <div class="matte-card">
            <div class="match-filter-bar">
              <div>
                <h3>Historial de Partidas · Temporada 4</h3>
                <p class="matte-sub" style="margin-top:4px">Solo partidas reales registradas en tu cuenta</p>
              </div>
              <div class="mf-pills">
                <button class="subtle-chip ${state.profileMatchFilter === 'all' ? 'active' : ''}" data-mfilter="all">Todas</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'win' ? 'active' : ''}" data-mfilter="win">Victorias</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'loss' ? 'active' : ''}" data-mfilter="loss">Derrotas</button>
                <button class="btn btn-red btn-sm js-open-match">+ Registrar</button>
              </div>
            </div>

            <div class="match-list" style="border:0;padding:0">
              ${filteredMatches.length
                ? filteredMatches.map((m) => `
                  <div class="match-row">
                    <div class="m-av" style="background:${m.color}">${esc((m.agent || 'J').charAt(0).toUpperCase())}</div>
                    <div class="m-res ${m.res}"><b>${m.label}</b><small>${esc(m.map)} · ${esc(m.score)}</small></div>
                    <div>
                      <div class="m-stats-top">
                        <div><b>${m.kills}</b><span>Kills</span></div>
                        <div><b>${m.hs}</b><span>HS</span></div>
                        <div><b>${m.kd}</b><span>KD</span></div>
                        <div><b>${m.avg}</b><span>ACS</span></div>
                        <div style="margin-left:auto"><b style="color:${m.res === 'win' ? 'var(--teal)' : '#ff6b7d'}">${esc(m.rr)}</b><span>Cambio</span></div>
                      </div>
                      <div class="m-thin-bar">
                        <div class="${m.res === 'win' ? 'pos' : 'neg'}" style="width:${m.pct}%"></div>
                      </div>
                    </div>
                  </div>`).join('')
                : `<div class="empty-box">
                     <b>Aún no hay partidas registradas</b>
                     <p>Registra una partida real para comenzar a calcular tu Winrate, K/D, Headshot %, ACS y agentes.</p>
                     <button class="btn btn-red btn-sm js-open-match">+ Registrar primera partida</button>
                   </div>`}
            </div>
          </div>

          <div class="matte-card">
            <h3>Agentes Más Jugados</h3>
            ${st.agents.length
              ? `<table class="stat-table">
                  <thead><tr><th>Agente</th><th>Win%</th><th>KD</th><th>ACS</th></tr></thead>
                  <tbody>
                    ${st.agents.map((a) => `
                      <tr>
                        <td><div class="ag-cell"><span class="ag-badge" style="background:${a.color}">${esc(a.name.charAt(0).toUpperCase())}</span>${esc(a.name)}</div></td>
                        <td>${esc(a.win)}</td>
                        <td>${esc(a.kd)}</td>
                        <td>${a.score}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>`
              : `<div class="empty-box"><b>Sin datos de agentes</b><p>Tus agentes aparecerán aquí automáticamente al registrar partidas.</p></div>`}
          </div>
        </div>
      </div>`;
    } else if (season === 'overall') {
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Partidas Totales</small><b>${st.total}</b><span>${st.total ? 'Historial acumulado' : 'Sin partidas registradas'}</span></div>
        <div class="kpi-box"><small>Winrate Global</small><b>${st.wr}</b><span>${st.wins} victorias · ${st.losses} derrotas</span></div>
        <div class="kpi-box"><small>K/D de Carrera</small><b>${st.kd}</b><span>Promedio real multi-juego</span></div>
        <div class="kpi-box"><small>Horas Registradas</small><b>${totalHours} h</b><span>Desde el Launcher</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3>Trayectoria por Temporada</h3>
              <span class="prof-pill">GLOBAL</span>
            </div>
            ${st.total
              ? `<div class="season-row">
                   <div>
                     <b>Temporada 4 · Split Actual</b>
                     <small>${esc(p.rank)} · ${st.wins}W - ${st.losses}L</small>
                   </div>
                   <div class="weapon-stats">
                     <span>${st.wr} WR</span>
                     KD ${st.kd} · ACS ${st.acs}
                   </div>
                 </div>`
              : `<div class="empty-box"><b>Sin temporadas registradas</b><p>Tu historial por temporada se completará conforme registres partidas reales.</p></div>`}
          </div>

          <div class="matte-card">
            <h3>Actividad por Juego</h3>
            <div>
              ${state.games.map((g) => `
                <div class="game-hist-row">
                  <div>
                    <b>${esc(g.title)}</b>
                    <small>${g.hours || 0} h · ${g.status === 'installed' ? 'Conectado' : 'Disponible'}</small>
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
                <p class="matte-sub" style="margin-top:4px">Registro consolidado de tus partidas en todos los juegos</p>
              </div>
              <div class="mf-pills">
                <button class="subtle-chip ${state.profileMatchFilter === 'all' ? 'active' : ''}" data-mfilter="all">Todas</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'win' ? 'active' : ''}" data-mfilter="win">Victorias</button>
                <button class="subtle-chip ${state.profileMatchFilter === 'loss' ? 'active' : ''}" data-mfilter="loss">Derrotas</button>
                <button class="btn btn-red btn-sm js-open-match">+ Registrar</button>
              </div>
            </div>

            <div class="match-list" style="border:0;padding:0">
              ${filteredMatches.length
                ? filteredMatches.map((m) => `
                  <div class="match-row">
                    <div class="m-av" style="background:${m.color}">${esc((m.agent || 'J').charAt(0).toUpperCase())}</div>
                    <div class="m-res ${m.res}"><b>${m.label}</b><small>${esc(m.game)} · ${esc(m.map)} (${esc(m.score)})</small></div>
                    <div>
                      <div class="m-stats-top">
                        <div><b>${m.kills}</b><span>Kills</span></div>
                        <div><b>${m.hs}</b><span>HS</span></div>
                        <div><b>${m.kd}</b><span>KD</span></div>
                        <div><b>${m.avg}</b><span>ACS</span></div>
                        <div style="margin-left:auto"><b style="color:${m.res === 'win' ? 'var(--teal)' : '#ff6b7d'}">${esc(m.rr)}</b><span>Cambio</span></div>
                      </div>
                      <div class="m-thin-bar">
                        <div class="${m.res === 'win' ? 'pos' : 'neg'}" style="width:${m.pct}%"></div>
                      </div>
                    </div>
                  </div>`).join('')
                : `<div class="empty-box">
                     <b>Historial general vacío</b>
                     <p>Todavía no tienes partidas guardadas. Agrega tu primera partida real para verla aquí.</p>
                     <button class="btn btn-red btn-sm js-open-match">+ Registrar partida</button>
                   </div>`}
            </div>
          </div>
        </div>
      </div>`;
    } else if (season === 'comp') {
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Torneos Abiertos</small><b>${state.tournaments.length}</b><span>Creados en plataforma</span></div>
        <div class="kpi-box"><small>Equipos Inscritos</small><b>${totalTeams}</b><span>En torneos activos</span></div>
        <div class="kpi-box"><small>Bolsa en Juego</small><b>$${totalPrize.toLocaleString('en-US')}</b><span>Suma de torneos activos</span></div>
        <div class="kpi-box"><small>Posición Ranking</small><b>${lbPos}</b><span>Tabla Ranked actual</span></div>
      </div>

      <div class="prof-grid">
        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3>Escuadra del Jugador</h3>
              <span class="prof-pill">${esc(p.team)}</span>
            </div>
            <div class="rank-kv" style="margin-top:4px">
              <div><span>Equipo</span><b>${esc(p.team)}</b></div>
              <div><span>Rol</span><b>${esc(p.mainRole)}</b></div>
              <div><span>Rango</span><b>${esc(p.rank)}</b></div>
              <div><span>Región</span><b>${esc(p.region)}</b></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
              <button class="btn btn-outline btn-sm js-go-tourney-chat">Sala #torneos-activos</button>
              <button class="btn btn-outline btn-sm" data-pseason="dashboard">Dashboard HQ</button>
            </div>
          </div>

          <div class="matte-card">
            <h3>Palmarés</h3>
            <div class="empty-box">
              <b>Sin torneos finalizados</b>
              <p>Los resultados oficiales de los torneos en los que participes aparecerán registrados aquí.</p>
            </div>
          </div>
        </div>

        <div class="prof-col">
          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div>
                <h3>Torneos VANTS Abiertos</h3>
                <p class="matte-sub" style="margin-top:4px">Torneos creados y activos en tu instancia</p>
              </div>
              <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
            </div>

            ${state.tournaments.length
              ? `<div style="display:flex;flex-direction:column;gap:12px">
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
                </div>`
              : `<div class="empty-box">
                   <b>No hay torneos abiertos todavía</b>
                   <p>Crea el primer torneo real para abrir inscripciones y gestionar brackets.</p>
                   <button class="btn btn-red btn-sm js-open-create-t">+ Crear primer torneo</button>
                 </div>`}
          </div>

          <div class="matte-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
              <h3>Tabla Ranked · ValoTracker & Circuito</h3>
              <button class="btn btn-outline btn-sm js-open-rank">+ Agregar jugador</button>
            </div>
            ${(() => {
              const rk = getMergedRanking();
              return rk.length
                ? `<table class="stat-table">
                    <thead><tr><th>#</th><th>Jugador</th><th>Rango / Equipo</th><th>Fuente</th><th></th></tr></thead>
                    <tbody>
                      ${rk.map((r) => `
                        <tr>
                          <td style="font-family:var(--f-mono);color:var(--red);font-weight:700">#${r.pos}</td>
                          <td style="color:#fff;font-weight:500">${esc(r.player)}</td>
                          <td><span style="display:inline-flex;align-items:center;gap:6px">${r.icon ? `<img src="${r.icon}" alt="${esc(r.tier)}" style="width:18px;height:18px;object-fit:contain">` : ''}${esc(r.tier || r.team)}</span></td>
                          <td><span class="vt-source-pill">${esc(r.fuente || `${r.rr} RR`)}</span></td>
                          <td style="text-align:right"><button class="btn btn-outline btn-sm" data-inspect-player="${esc(r.player)}">Ver perfil</button></td>
                        </tr>`).join('')}
                    </tbody>
                  </table>`
                : `<div class="empty-box"><b>Tabla Ranked vacía</b><p>Aún no hay jugadores registrados en la clasificación.</p></div>`;
            })()}
          </div>
        </div>
      </div>`;
    } else if (season === 'integrations') {
      const categories = ['Adaptadores', 'Overlays', 'Clipper', 'Anti-Cheat', 'Comunidad', 'Audio & Voz'];
      const q = state.intQuery.trim().toLowerCase();
      const list = INTEGRATIONS.filter((it) => {
        const catOk = state.intCats.size === 0 || state.intCats.has(it.cat);
        const qOk = !q || it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q);
        return catOk && qOk;
      });
      const firstInstalled = INTEGRATIONS.find((it) => state.installedInts.has(it.id));
      tabBody = `
      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Integraciones Activas</small><b>${state.installedInts.size}</b><span>Activadas en tu perfil</span></div>
        <div class="kpi-box"><small>Catálogo Disponible</small><b>${INTEGRATIONS.length}</b><span>Adaptadores y overlays</span></div>
        <div class="kpi-box"><small>Integración Principal</small><b>${firstInstalled ? esc(firstInstalled.cat) : 'Ninguna'}</b><span>${firstInstalled ? esc(firstInstalled.name) : 'Activa una abajo'}</span></div>
        <div class="kpi-box"><small>Anti-Cheat</small><b>${state.installedInts.has('i_anticheat') ? 'ACTIVO' : 'INACTIVO'}</b><span>@vants/kernel-guard</span></div>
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
                  <span>${esc(it.cat)}</span>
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
      const voiceUsers = Object.values(state.voiceRooms).reduce((a, b) => a + b.length, 0);
      tabBody = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:20px">Dashboard Operativo · ${esc(p.handle)}</h2>
          <p style="font-size:13px;color:var(--tx-3);margin-top:4px">Control real de tus torneos, tabla Ranked y anuncios desde tu perfil.</p>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-open-rank">+ Agregar al Ranking</button>
          <button class="btn btn-red btn-sm js-open-create-t">+ Crear Torneo</button>
        </div>
      </div>

      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Mensajes</small><b>${totalMsgs}</b><span>${state.staticMode ? 'Guardado local' : 'Sincronizado por SSE'}</span></div>
        <div class="kpi-box"><small>Equipos inscritos</small><b>${totalTeams}</b><span>En ${state.tournaments.length} torneos</span></div>
        <div class="kpi-box"><small>Jugadores en voz</small><b>${voiceUsers}</b><span>Salas activas</span></div>
        <div class="kpi-box"><small>Bolsa de premios</small><b>$${totalPrize.toLocaleString('en-US')}</b><span>Total de torneos activos</span></div>
      </div>

      <div class="two-col">
        <div class="matte-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>Torneos Abiertos</h3>
            <button class="btn btn-outline btn-sm js-open-create-t">+ Nuevo</button>
          </div>
          ${state.tournaments.length
            ? `<div style="display:flex;flex-direction:column;gap:12px">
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
              </div>`
            : `<div class="empty-box"><b>Sin torneos creados</b><p>Crea un torneo real para administrarlo desde tu Dashboard.</p></div>`}
        </div>

        <div class="matte-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>Tabla Ranked · ValoTracker</h3>
            <button class="btn btn-outline btn-sm js-open-rank">+ Agregar</button>
          </div>
          ${(() => {
            const rk = getMergedRanking();
            return rk.length
              ? `<table class="stat-table">
                  <thead><tr><th>#</th><th>Jugador</th><th>Rango</th><th>Fuente</th><th></th></tr></thead>
                  <tbody>
                    ${rk.map((r) => `
                      <tr>
                        <td style="font-family:var(--f-mono);color:var(--red);font-weight:700">#${r.pos}</td>
                        <td style="color:#fff;font-weight:500">${esc(r.player)}</td>
                        <td><span style="display:inline-flex;align-items:center;gap:6px">${r.icon ? `<img src="${r.icon}" alt="${esc(r.tier)}" style="width:18px;height:18px;object-fit:contain">` : ''}${esc(r.tier || r.team)}</span></td>
                        <td><span class="vt-source-pill">${esc(r.fuente || `${r.rr} RR`)}</span></td>
                        <td style="text-align:right"><button class="btn btn-outline btn-sm" data-inspect-player="${esc(r.player)}">Perfil</button></td>
                      </tr>`).join('')}
                  </tbody>
                </table>`
              : `<div class="empty-box"><b>Sin jugadores en el ranking</b><p>Agrega jugadores reales para construir la tabla Ranked.</p></div>`;
          })()}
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
          <input id="ann-text" required placeholder="Escribe un anuncio oficial para publicar en Comunidad..." style="height:40px;border-radius:6px;border:1px solid var(--line);background:var(--bg);padding:0 14px;color:#fff;outline:none">
          <button type="submit" class="btn btn-red">Publicar</button>
        </form>
      </div>`;
    } else if (season === 'clips') {
      const totalLikes = state.clips.reduce((a, c) => a + Number(c.likes || 0), 0);
      tabBody = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:20px">Clips Destacados · VANTS Clipper</h2>
          <p style="font-size:13px;color:var(--tx-3);margin-top:4px">Tus jugadas reales capturadas y compartidas desde tu perfil.</p>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-outline btn-sm js-go-clips-chat">Canal #clips-jugadas</button>
          <button class="btn btn-red btn-sm js-open-clip">+ Subir clip</button>
        </div>
      </div>

      <div class="kpi-row" style="margin-bottom:0">
        <div class="kpi-box"><small>Clips Publicados</small><b>${state.clips.length}</b><span>Galería del perfil</span></div>
        <div class="kpi-box"><small>Me Gusta Totales</small><b>${totalLikes}</b><span>Reacciones recibidas</span></div>
        <div class="kpi-box"><small>Calidad Clipper</small><b>1080p60</b><span>Captura configurada</span></div>
        <div class="kpi-box"><small>Canal Vinculado</small><b>#clips</b><span>Comunidad VANTS</span></div>
      </div>

      ${state.clips.length
        ? `<div class="clips-grid">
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
          </div>`
        : `<div class="empty-box" style="padding:44px 20px">
             <b>Aún no has publicado clips</b>
             <p>Cuando captures o subas una jugada con VANTS Clipper aparecerá aquí en tu galería.</p>
             <button class="btn btn-red btn-sm js-open-clip">+ Subir primer clip</button>
           </div>`}`;
    } else if (season === 'cuentas') {
      const targetDiscordId = isMe ? state.user.discordId : p.discordId;
      const acctMap = (targetDiscordId && state.accountsByDiscordId[targetDiscordId]) || {};
      const connectedCount = (targetDiscordId && (!isMe || state.auth.authenticated) ? 1 : 0) + Object.keys(acctMap).length;
      const canEdit = isMe && state.auth.authenticated;
      const gamingPlats = CONNECTED_PLATFORMS.filter((x) => x.group === 'Juegos & Competitivo');
      const creatorPlats = CONNECTED_PLATFORMS.filter((x) => x.group === 'Streaming & Redes');

      const renderAcctCard = (pl) => {
        const linked = acctMap[pl.id] || null;
        return `
        <article class="acct-card ${linked ? 'linked' : ''}">
          <div class="acct-head">
            <span class="acct-badge" style="border-color:${pl.color}66;color:${pl.color};background:${pl.color}16">${esc(pl.badge)}</span>
            <div style="min-width:0;flex:1">
              <b>${esc(pl.name)}</b>
              <small>${linked ? (linked.verified ? 'Verificada OAuth · vants.cc' : 'Conectada en VANTS TRACK') : 'Sin conectar'}</small>
            </div>
            <span class="acct-pill ${linked ? (linked.verified ? 'ok' : 'on') : ''}">${linked ? (linked.verified ? 'VERIFICADA' : 'CONECTADA') : 'PENDIENTE'}</span>
          </div>
          ${linked
            ? `<div class="acct-linked-row">
                 <a href="${esc(linked.profileUrl || '#')}" target="_blank" rel="noopener" class="acct-handle-link">${esc(linked.handle)} ↗</a>
               </div>`
            : `<p class="acct-desc">${esc(pl.placeholder)}</p>`}
          <div class="acct-foot">
            ${canEdit
              ? `${state.linkerStatus[pl.id]?.ready
                   ? `<a href="/api/link/${pl.id}/start" class="btn btn-red btn-sm" style="text-decoration:none">${linked?.verified ? 'Re-verificar OAuth' : 'Conectar OAuth'}</a>
                      <button type="button" class="btn btn-outline btn-sm" data-link-acct="${pl.id}">${linked ? 'Editar' : 'Manual'}</button>`
                   : `<button type="button" class="btn ${linked ? 'btn-outline' : 'btn-red'} btn-sm" data-link-acct="${pl.id}">${linked ? 'Editar' : 'Conectar'}</button>`}
                 ${linked ? `<button type="button" class="btn btn-outline btn-sm" data-unlink-acct="${pl.id}">Quitar</button>` : ''}
                 ${!state.linkerStatus[pl.id]?.ready && pl.oauthUrl ? `<a href="${esc(pl.oauthUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="margin-left:auto;text-decoration:none">OAuth vants.cc ↗</a>` : ''}`
              : (isMe
                  ? `<button type="button" class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Entra con Discord</button>`
                  : (linked && linked.profileUrl ? `<a href="${esc(linked.profileUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none">Abrir perfil ↗</a>` : `<span style="font-size:12px;color:var(--tx-3)">No vinculada</span>`))}
          </div>
        </article>`;
      };

      tabBody = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:20px">Cuentas Conectadas · ${esc(p.handle)}</h2>
          <p style="font-size:13px;color:var(--tx-3);margin-top:4px">Conecta tus cuentas de juegos, streaming y redes sociales verificadas con tu sesión de Discord (${connectedCount}/12 activas).</p>
        </div>
        ${isMe && !state.auth.authenticated
          ? `<button class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Iniciar sesión con Discord</button>`
          : `<span class="vt-source-pill">${connectedCount} de 12 conectadas</span>`}
      </div>

      ${isMe && !state.auth.authenticated ? `
      <div class="vt-sync-box" style="border-color:rgba(88,101,242,.45);background:rgba(88,101,242,.08);flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap">
        <div>
          <b style="color:#fff;font-size:14px;display:block">Inicia sesión con Discord para conectar tus cuentas</b>
          <span style="font-size:12.5px;color:var(--tx-2)">Así garantizamos que solo el dueño real del perfil pueda vincular Epic Games, FACEIT, Steam, Riot, YouTube, Twitch, Kick, Gosh Live, X, Instagram y TikTok.</span>
        </div>
        <button class="btn btn-discord js-discord-login">${SVG.discord} Entrar con Discord</button>
      </div>` : ''}

      <div class="matte-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <h3>Identidad Principal & Juegos Competitivos</h3>
          <span style="font-size:12px;color:var(--tx-3)">Discord · Epic Games · FACEIT · Steam · Riot Games</span>
        </div>
        <div class="acct-grid">
          <article class="acct-card ${(!isMe || state.auth.authenticated) && targetDiscordId ? 'linked' : ''}">
            <div class="acct-head">
              <span class="acct-badge" style="border-color:#5865f266;color:#7983f5;background:#5865f21a">${SVG.discord}</span>
              <div style="min-width:0;flex:1">
                <b>Discord</b>
                <small>${(!isMe || state.auth.authenticated) && targetDiscordId ? 'OAuth2 + ValoTracker automático' : 'Requerido para reclamar perfil'}</small>
              </div>
              <span class="acct-pill ${(!isMe || state.auth.authenticated) && targetDiscordId ? 'ok' : ''}">${(!isMe || state.auth.authenticated) && targetDiscordId ? 'VERIFICADA' : 'DESCONECTADA'}</span>
            </div>
            <p class="acct-desc">${(!isMe || state.auth.authenticated) && targetDiscordId ? `${esc(p.handle)} (${esc(p.tag)}) · Rango: ${esc(p.rank)}` : 'Inicia sesión con Discord para activar tu rango automático y vincular el resto de plataformas.'}</p>
            <div class="acct-foot">
              ${isMe
                ? (state.auth.authenticated
                    ? `<button type="button" class="btn btn-outline btn-sm js-discord-logout">${SVG.logout} Cerrar sesión</button>`
                    : `<button type="button" class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Conectar Discord</button>`)
                : `<span class="vt-source-pill">VANTS Creators</span>`}
            </div>
          </article>
          ${gamingPlats.map(renderAcctCard).join('')}
        </div>
      </div>

      <div class="matte-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <h3>Streaming & Redes de Creador</h3>
          <span style="font-size:12px;color:var(--tx-3)">YouTube · Twitch · Kick · Gosh Live · Twitter / X · Instagram · TikTok</span>
        </div>
        <div class="acct-grid">
          ${creatorPlats.map(renderAcctCard).join('')}
        </div>
      </div>`;
    }

    const headerDiscordId = isMe ? (state.auth.authenticated ? state.user.discordId : '') : p.discordId;
    const headerAccounts = (headerDiscordId && state.accountsByDiscordId[headerDiscordId]) || {};
    const headerAccountChips = CONNECTED_PLATFORMS.filter((pl) => headerAccounts[pl.id]);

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
                <span>Rango: <b>${esc(p.rank)}</b></span>
                ${!isMe && p.joinedAt
                  ? `<span>En Discord desde: <b>${esc(new Date(p.joinedAt).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }))}</b></span>`
                  : `<span>Horas registradas: <b>${totalHours} h</b></span>`}
                <span>Torneos activos: <b>${state.tournaments.length}</b></span>
              </div>
              ${(isMe ? (state.user.discordRoles || []) : (p.roles || [])).length ? `
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                  ${(isMe ? state.user.discordRoles : p.roles).map((rl) => `
                    <span class="discord-role-chip" style="border-color:${esc(rl.color)}55;color:${esc(rl.color)}"><i style="background:${esc(rl.color)}"></i>${esc(rl.name)}</span>`).join('')}
                </div>` : ''}
              ${headerAccountChips.length ? `
                <div class="prof-social-row">
                  ${headerAccountChips.map((pl) => {
                    const ac = headerAccounts[pl.id];
                    return `<a href="${esc(ac.profileUrl || '#')}" target="_blank" rel="noopener" class="prof-social-pill" style="border-color:${pl.color}44"><b style="color:${pl.color}">${esc(pl.badge)}</b><span>${esc(ac.handle)}</span></a>`;
                  }).join('')}
                </div>` : ''}
            </div>
          </div>

          <div class="prof-actions">
            ${isMe
              ? `${state.auth.authenticated
                   ? `<button class="btn btn-outline btn-sm js-discord-logout">${SVG.logout} Cerrar sesión</button>`
                   : `<button class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Entrar con Discord</button>`}
                 <button class="btn btn-red btn-sm js-open-auth">Editar perfil</button>
                 <button class="btn btn-outline btn-sm js-share-profile">Compartir</button>`
              : `${!state.auth.authenticated ? `<button class="btn btn-discord btn-sm js-discord-login">${SVG.discord} ¿Es tu perfil? Inicia sesión</button>` : ''}
                 <button class="btn btn-red btn-sm js-my-profile">Volver a mi perfil</button>
                 <button class="btn btn-outline btn-sm js-share-profile">Copiar ID</button>`}
          </div>
        </div>
      </div>
    </section>

    <div class="prof-tabs-bar">
      <div class="prof-tabs-inner">
        <nav class="prof-tabs" aria-label="Secciones del perfil">
          <a href="#perfil/temporada-4" class="prof-tab ${season === 's4' ? 'active' : ''}" data-pseason="s4">Temporada 4 · Split Actual</a>
          <a href="#perfil/cuentas" class="prof-tab ${season === 'cuentas' ? 'active' : ''}" data-pseason="cuentas">Cuentas</a>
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

  // ---------- Page 5: Comunidad (Discord Server Profile + Real-Time Chat) ----------
  function renderCommunityPage() {
    const channels = [
      { id: 'sala-general', name: 'sala-general', topic: 'Chat principal de la comunidad' },
      { id: 'torneos-activos', name: 'torneos-activos', topic: 'Brackets, inscripciones y avisos de torneos' },
      { id: 'anuncios-circuito', name: 'anuncios-circuito', topic: 'Comunicados oficiales del servidor' },
      { id: 'clips-jugadas', name: 'clips-jugadas', topic: 'Highlights compartidos desde VANTS Clipper' },
      { id: 'buscar-equipo-lfg', name: 'buscar-equipo-lfg', topic: 'Encuentra escuadra 5v5 y scrims' },
    ];
    const activeCh = channels.find((c) => c.id === state.channelId) || channels[0];
    const msgs = state.messagesByKey[`vants:${activeCh.id}`] || [];
    const srv = state.discordServer;
    const wg = state.discordWidget;
    const gl = state.discordGuildLive;
    const srvName = gl?.name || wg?.name || srv.name || 'VANTS Creators';
    const srvIcon = (srv.icon && srv.icon !== 'assets/672d9.svg') ? srv.icon : (gl?.icon || 'assets/672d9.svg');
    const srvBanner = gl?.banner || srv.banner || 'assets/hero-arena.jpg';
    const inviteLink = srv.inviteUrl || gl?.invite || wg?.instant_invite || '';
    const voiceTotal = Object.values(state.voiceRooms).reduce((a, b) => a + b.length, 0);
    const isCustomIco = srvIcon !== 'assets/672d9.svg';
    const myRank = getRankMeta(state.user.rankTier, state.user.rank);
    const members = state.discordMembers || [];
    const onlineCount = gl?.onlineCount ?? wg?.presence_count ?? members.filter((m) => m.online).length;
    const totalMembers = gl?.memberCount || members.length;

    return `
    <div class="comm-layout">
      <aside class="comm-side">
        <div class="srv-card">
          <div class="srv-banner" style="background-image:url('${esc(srvBanner)}')"></div>
          <div class="srv-body">
            <div class="srv-top-row">
              <div class="srv-ico ${isCustomIco ? 'full-img' : ''}" style="background:${esc(srv.iconBg || '#5865f2')}">
                <img src="${srvIcon}" alt="${esc(srvName)}">
              </div>
              <div class="srv-title">
                <b>${esc(srvName)} ${SVG.verified}</b>
                <small>${esc(srv.tag || 'Servidor oficial')}</small>
              </div>
            </div>
            <div class="srv-stats">
              <span><i></i>${onlineCount} en línea</span>
              <span><i class="blurple"></i>${totalMembers || voiceTotal} ${totalMembers ? 'miembros' : 'en voz'}</span>
            </div>
            <div class="srv-actions">
              <button class="btn btn-outline btn-sm js-open-discord-srv" style="height:30px;font-size:12px">Perfil servidor</button>
              ${inviteLink
                ? `<a href="${esc(inviteLink)}" target="_blank" rel="noopener" class="btn btn-discord btn-sm" style="height:30px;font-size:12px;text-decoration:none">Unirse</a>`
                : `<button class="btn btn-discord btn-sm js-open-discord-srv" style="height:30px;font-size:12px">Conectar</button>`}
            </div>
          </div>
        </div>

        <div class="comm-side-scroll">
          <div>
            <div class="comm-group-ttl">Canales de texto</div>
            ${channels.map((c) => `<button class="comm-btn ${c.id === activeCh.id ? 'active' : ''}" data-ch="${c.id}">${SVG.hash} ${esc(c.name)}</button>`).join('')}
          </div>
          <div>
            <div class="comm-group-ttl">Salas de voz</div>
            ${Object.entries(state.voiceRooms).map(([room, users]) => `
              <button class="comm-btn" data-vc="${esc(room)}">${SVG.mic} ${esc(room)} <span style="margin-left:auto;font-family:var(--f-mono);font-size:11px;color:var(--teal)">${users.length}</span></button>`).join('')}
          </div>
        </div>

        <div class="comm-user-dock">
          <div class="comm-user-av" style="background:${state.user.color || '#ef233c'}">
            ${state.user.avatar ? `<img src="${state.user.avatar}" alt="${esc(state.user.handle)}">` : esc((state.user.handle || 'J').charAt(0).toUpperCase())}
          </div>
          <div class="comm-user-meta">
            <b>${esc(state.user.handle)}</b>
            <span><img src="${myRank.icon}" alt="${esc(myRank.name)}">${esc(state.user.rank || 'Sin clasificar')}</span>
          </div>
          <button class="btn btn-outline btn-sm js-my-profile" style="height:28px;padding:0 9px;font-size:11.5px">Perfil</button>
        </div>
      </aside>

      <main class="comm-chat">
        <div class="comm-chat-head">
          <div><b># ${esc(activeCh.name)}</b><span>${esc(activeCh.topic)}</span></div>
          <button class="btn btn-outline btn-sm" data-pseason="dashboard">Ir al Dashboard</button>
        </div>
        <div class="comm-msgs" id="comm-scroll">
          ${msgs.length
            ? msgs.map((m) => `
              <div class="c-msg">
                <div class="c-av" style="background:${m.color || '#ef233c'}">
                  ${m.avatar ? `<img src="${m.avatar}" alt="${esc(m.author)}">` : esc((m.author || 'V').charAt(0).toUpperCase())}
                </div>
                <div>
                  <div class="c-msg-head"><b>${esc(m.author)}</b><small>${esc(m.time)}</small></div>
                  <div class="c-msg-body">${(m.lines || []).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
                </div>
              </div>`).join('')
            : `<div class="empty-box" style="margin:auto"><b>#${esc(activeCh.name)}</b><p>Aún no hay mensajes en este canal. Escribe el primero abajo.</p></div>`}
        </div>
        <div class="comm-composer">
          <form id="chat-form">
            <input id="chat-input" type="text" placeholder="Enviar mensaje a #${esc(activeCh.name)} como ${esc(state.user.handle)}..." autocomplete="off">
            <button type="submit" class="btn btn-red btn-sm">Enviar</button>
          </form>
        </div>
      </main>

      <aside class="comm-side right">
        <div class="srv-info-box">
          <div class="comm-group-ttl" style="padding:0">Perfil del Servidor</div>
          <p>${esc(srv.desc || 'Configura el perfil de tu servidor de Discord.')}</p>
          ${inviteLink
            ? `<a href="${esc(inviteLink)}" target="_blank" rel="noopener" class="btn btn-discord btn-sm" style="text-decoration:none;width:100%">Abrir invitación de Discord</a>`
            : `<button class="btn btn-outline btn-sm js-open-discord-srv" style="width:100%">Configurar servidor Discord</button>`}
        </div>

        ${members.length ? `
        <div>
          <div class="comm-group-ttl">Miembros de Discord (${members.length})</div>
          ${members.map((mb) => {
            const rk = mb.rank || { tier_id: 0, tier: '', icon: '' };
            return `
            <button class="srv-member-row" data-inspect-discord="${esc(mb.id)}">
              <div class="srv-member-av">
                <img src="${esc(mb.avatar)}" alt="${esc(mb.displayName)}">
                <span class="srv-member-dot ${mb.online ? 'on' : ''}"></span>
              </div>
              <div class="srv-member-info">
                <b>${esc(mb.displayName)}</b>
                <small style="color:${mb.online ? 'var(--teal)' : 'var(--tx-3)'}">${esc(mb.activity || (rk.tier_id > 0 ? rk.tier : mb.role) || 'Miembro')}</small>
              </div>
              ${rk.tier_id > 0 ? `<img src="${rk.icon}" alt="${esc(rk.tier)}" title="${esc(rk.tier)} · ValoTracker" class="srv-member-rank-ico">` : ''}
            </button>`;
          }).join('')}
        </div>` : ''}

        <div>
          <div class="comm-group-ttl">Tabla Ranked · ValoTracker</div>
          ${(() => {
            const rk = getMergedRanking();
            return rk.length
              ? rk.slice(0, 6).map((r) => `
                <button class="comm-btn" data-inspect-player="${esc(r.player)}">
                  ${r.icon ? `<img src="${r.icon}" alt="${esc(r.tier)}" style="width:16px;height:16px;object-fit:contain">` : '<span style="width:8px;height:8px;border-radius:50%;background:var(--teal)"></span>'}
                  <span style="color:#fff">${esc(r.player)}</span>
                  <span style="margin-left:auto;font-family:var(--f-mono);font-size:11px;color:var(--teal)">${esc(r.fuente === 'ValoTracker' ? r.tier : r.rr)}</span>
                </button>`).join('')
              : `<p style="font-size:12px;color:var(--tx-3);padding:8px 10px">Sin jugadores en el ranking.</p>`;
          })()}
        </div>
      </aside>
    </div>`;
  }

  // ---------- Modals ----------
  function renderModals() {
    const root = $('#modal-root');
    if (!state.modal) { root.innerHTML = ''; return; }
    let html = '';

    if (state.modal === 'discord-srv') {
      const ds = state.discordDraft || { ...state.discordServer };
      const isCustom = ds.icon && ds.icon !== 'assets/672d9.svg';
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="discord-srv-form" style="width:min(480px,100%)">
          <h3>Perfil del Servidor de Discord</h3>
          <p>Personaliza tu servidor o conecta tu Server ID real (con Widget activado en Discord) para mostrar miembros en línea en vivo.</p>
          <div class="av-modal-preview">
            <div class="srv-ico ${isCustom ? 'full-img' : ''}" style="width:58px;height:58px;border:2px solid var(--line-hi);background:${esc(ds.iconBg || '#5865f2')}">
              <img src="${ds.icon || 'assets/672d9.svg'}" alt="Ícono del servidor">
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;flex:1">
              <label class="btn btn-discord btn-sm" style="width:fit-content;cursor:pointer">
                ${SVG.camera} Subir logo del servidor
                <input id="srv-icon-input" type="file" accept="image/*" style="display:none">
              </label>
              <span style="font-size:11.5px;color:var(--tx-3)">PNG, JPG o WebP · Se ajusta a 192×192</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1.3fr 0.7fr;gap:10px">
            <div class="f-grp"><label>Nombre del servidor</label><input id="ds-name" required maxlength="36" value="${esc(ds.name || '')}" placeholder="Ej. VANTS Discord"></div>
            <div class="f-grp"><label>Subtítulo / Tag</label><input id="ds-tag" maxlength="24" value="${esc(ds.tag || '')}" placeholder="Ej. Comunidad Oficial"></div>
          </div>
          <div class="f-grp"><label>Enlace de invitación de Discord</label><input id="ds-invite" maxlength="120" value="${esc(ds.inviteUrl || '')}" placeholder="https://discord.gg/tu-servidor"></div>
          <div class="f-grp"><label>ID del Servidor de Discord (opcional · Widget en vivo)</label><input id="ds-guild" maxlength="24" value="${esc(ds.guildId || '')}" placeholder="Ej. 123456789012345678"></div>
          <div class="f-grp"><label>Descripción del servidor</label><textarea id="ds-desc" rows="2" maxlength="180">${esc(ds.desc || '')}</textarea></div>
          <div class="modal-foot">
            <button type="button" class="btn btn-outline js-close-modal">Cancelar</button>
            <button type="submit" class="btn btn-discord">Guardar servidor</button>
          </div>
        </form>
      </div>`;
    } else if (state.modal === 'rank-picker') {
      html = `
      <div class="modal-bg js-close-modal">
        <div class="modal-box" style="width:min(520px,100%)">
          <h3>Reclamar perfil con Discord</h3>
          <p>Para reclamar tu perfil de jugador en <b>VANTS TRACK</b> y activar tu rango automático de <b>VALORANT (ValoTracker)</b>, debes iniciar sesión con tu cuenta real de Discord. Nadie puede reclamar el perfil de otro jugador.</p>
          <div class="vt-sync-box" style="border-color:rgba(88,101,242,.45);background:rgba(88,101,242,.08)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <b style="font-size:13px;color:#fff">Verificación oficial · Discord OAuth2</b>
              <span class="vt-source-pill">${state.auth.oauthConfigured ? 'OAuth2 Activo' : 'Pendiente Client Secret'}</span>
            </div>
            ${state.auth.authenticated
              ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
                   <span style="font-size:12.5px;color:var(--teal)">Sesión verificada como <b>${esc(state.user.handle)}</b> (${esc(state.user.rank)})</span>
                   <button type="button" class="btn btn-outline btn-sm js-discord-logout">${SVG.logout} Cerrar sesión</button>
                 </div>`
              : `<button type="button" class="btn btn-discord js-discord-login" style="width:100%;justify-content:center">${SVG.discord} Iniciar sesión con Discord</button>
                 ${!state.auth.oauthConfigured ? `<small style="font-size:11.5px;color:var(--tx-3);line-height:1.5">Solo falta que el admin agregue <code>DISCORD_CLIENT_SECRET</code> en Cloudflare y la Redirect URI <code>${esc(state.auth.redirectUri)}</code> en Discord Developer Portal.</small>` : ''}`}
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-outline js-close-modal">Cerrar</button>
          </div>
        </div>
      </div>`;
    } else if (state.modal === 'photo') {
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
            <div class="f-grp"><label>Equipo</label><input id="a-team" maxlength="32" value="${esc(state.user.team || '')}" placeholder="Ej. Mi Equipo"></div>
            <div class="f-grp"><label>Rol principal</label><input id="a-role" maxlength="28" value="${esc(state.user.mainRole || '')}" placeholder="Ej. Duelista / IGL"></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid rgba(88,101,242,.35);border-radius:8px;background:rgba(88,101,242,.08)">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${getRankMeta(state.user.rankTier, state.user.rank).icon}" alt="Rango" style="width:32px;height:32px;object-fit:contain">
              <div>
                <b style="font-size:13px;display:block;color:#fff">${esc(state.user.rank || 'Sin clasificar')}</b>
                <span style="font-size:11.5px;color:var(--tx-3)">Rango automático vía Discord · ValoTracker</span>
              </div>
            </div>
            <button type="button" class="btn btn-discord btn-sm js-open-rank-picker">Vincular Discord</button>
          </div>
          <div class="f-grp"><label>Región</label><input id="a-region" maxlength="32" value="${esc(state.user.region || '')}" placeholder="Ej. LATAM"></div>
          <div class="f-grp"><label>Biografía</label><textarea id="a-bio" rows="2" maxlength="180">${esc(state.user.bio || '')}</textarea></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar perfil</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'new-match') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="match-form">
          <h3>Registrar partida real</h3>
          <p>Tus métricas de perfil (Winrate, K/D, HS%, ACS, agentes y armas) se calculan automáticamente.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="f-grp"><label>Juego</label><select id="m-game">${state.games.map((g) => `<option ${g.id === state.selectedGameId ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></div>
            <div class="f-grp"><label>Resultado</label><select id="m-res"><option value="win">Victoria</option><option value="loss">Derrota</option></select></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="f-grp"><label>Mapa</label><input id="m-map" required maxlength="28" placeholder="Ej. Ascent"></div>
            <div class="f-grp"><label>Marcador</label><input id="m-score" required maxlength="16" placeholder="Ej. 13 - 9"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="f-grp"><label>Agente / Personaje</label><input id="m-agent" required maxlength="24" placeholder="Ej. Jett"></div>
            <div class="f-grp"><label>Arma principal</label><input id="m-weapon" maxlength="24" placeholder="Ej. Vandal"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
            <div class="f-grp"><label>Kills</label><input id="m-kills" type="number" min="0" required value="0"></div>
            <div class="f-grp"><label>Muertes</label><input id="m-deaths" type="number" min="0" required value="0"></div>
            <div class="f-grp"><label>HS %</label><input id="m-hs" type="number" min="0" max="100" value="0"></div>
            <div class="f-grp"><label>ACS</label><input id="m-acs" type="number" min="0" value="0"></div>
          </div>
          <div class="f-grp"><label>Cambio de RR</label><input id="m-rr" type="number" value="0"></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar partida</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'new-clip') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="clip-form">
          <h3>Capturar clip · VANTS Clipper</h3>
          <p>Guarda tu jugada a 60 FPS y compártela automáticamente en #clips-jugadas.</p>
          <div class="f-grp"><label>Título</label><input id="cl-title" required maxlength="64" placeholder="Título de tu jugada"></div>
          <div class="f-grp"><label>Juego</label><select id="cl-game">${state.games.map((g) => `<option ${g.id === state.selectedGameId ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Guardar clip</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'create-tourney') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="ct-form">
          <h3>Crear nuevo torneo</h3>
          <div class="f-grp"><label>Nombre</label><input id="ct-title" required maxlength="60" placeholder="Nombre del torneo"></div>
          <div class="f-grp"><label>Juego</label><input id="ct-game" required placeholder="Ej. VALORANT"></div>
          <div class="f-grp"><label>Premio</label><input id="ct-prize" placeholder="Ej. $500 USD"></div>
          <div class="modal-foot"><button type="button" class="btn btn-outline js-close-modal">Cancelar</button><button type="submit" class="btn btn-red">Crear torneo</button></div>
        </form>
      </div>`;
    } else if (state.modal === 'add-rank') {
      html = `
      <div class="modal-bg js-close-modal">
        <form class="modal-box" id="rk-form">
          <h3>Actualizar Tabla Ranked</h3>
          <div class="f-grp"><label>Jugador</label><input id="rk-player" required value="${esc(state.user.handle)}"></div>
          <div class="f-grp"><label>Equipo</label><input id="rk-team" value="${esc(state.user.team || '')}" placeholder="Nombre del equipo"></div>
          <div class="f-grp"><label>Puntos RR</label><input id="rk-rr" type="number" min="0" required placeholder="0"></div>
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
    } else if (state.modal.type === 'link-account') {
      const pl = CONNECTED_PLATFORMS.find((x) => x.id === state.modal.platform);
      if (pl) {
        const cur = (state.user.discordId && state.accountsByDiscordId[state.user.discordId]?.[pl.id]) || null;
        html = `
        <div class="modal-bg js-close-modal">
          <form class="modal-box" id="link-account-form" style="width:min(460px,100%)">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="acct-badge" style="border-color:${pl.color}66;color:${pl.color};background:${pl.color}16">${esc(pl.badge)}</span>
              <h3 style="margin:0">Conectar ${esc(pl.name)}</h3>
            </div>
            <p>Tu cuenta de <b>${esc(pl.name)}</b> quedará guardada en tu perfil verificado de Discord y visible en VANTS TRACK.</p>
            <div class="f-grp">
              <label>Usuario, ID o URL de ${esc(pl.name)}</label>
              <input id="la-handle" required maxlength="120" value="${esc(cur?.handle || '')}" placeholder="${esc(pl.placeholder)}" autocomplete="off">
            </div>
            ${pl.oauthUrl ? `<p style="font-size:12px;color:var(--tx-3);margin:0">¿Quieres verificación OAuth oficial? También puedes vincularla desde <a href="${esc(pl.oauthUrl)}" target="_blank" rel="noopener" style="color:var(--teal)">vants.cc/perfil/cuentas ↗</a> y se sincronizará aquí automáticamente.</p>` : ''}
            <div class="modal-foot">
              <button type="button" class="btn btn-outline js-close-modal">Cancelar</button>
              <button type="submit" class="btn btn-red">Guardar cuenta</button>
            </div>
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
    } else if (state.modal.type === 'yt-play') {
      const v = state.yt.videos.find((x) => x.id === state.modal.id);
      if (v) {
        html = `
        <div class="modal-bg js-close-modal">
          <div class="modal-box yt-modal-box">
            <div class="yt-modal-head">
              <div>
                <span class="yt-badge ${v.isShort ? 'short' : ''}">${v.isShort ? 'SHORT' : 'VIDEO'}</span>
                <h3>${esc(v.title)}</h3>
              </div>
              <button type="button" class="btn btn-outline btn-sm js-close-modal">Cerrar</button>
            </div>
            <div class="yt-player-frame">
              <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0" title="${esc(v.title)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
            </div>
            <div class="yt-modal-stats">
              <span>${SVG.eye} <b>${fmtCompact(v.views)}</b> vistas</span>
              <span>${SVG.thumb} <b>${fmtCompact(v.likes)}</b> me gusta</span>
              <span><b>${fmtCompact(v.comments)}</b> comentarios</span>
              <span>Publicado ${esc(fmtRelDate(v.publishedAt))}</span>
            </div>
            ${v.description ? `<p class="yt-modal-desc">${esc(v.description)}</p>` : ''}
            <div class="modal-foot">
              <a class="btn btn-outline" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${SVG.ext} Abrir en YouTube</a>
              <button type="button" class="btn btn-red js-close-modal">Cerrar</button>
            </div>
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

    $('#srv-icon-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 192;
          const cv = document.createElement('canvas');
          cv.width = size; cv.height = size;
          const ctx = cv.getContext('2d');
          const side = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          const dataUrl = cv.toDataURL('image/jpeg', 0.88);
          state.discordDraft = { ...(state.discordDraft || state.discordServer), icon: dataUrl };
          renderModals();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    $('#discord-srv-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const draft = state.discordDraft || state.discordServer;
      const guildId = $('#ds-guild').value.trim();
      const inviteRaw = $('#ds-invite').value.trim();
      const inviteUrl = inviteRaw && !/^https?:\/\//i.test(inviteRaw) ? 'https://' + inviteRaw : inviteRaw;
      saveDiscordServer({
        name: $('#ds-name').value.trim() || 'VANTS Discord',
        tag: $('#ds-tag').value.trim() || 'Servidor Discord',
        desc: $('#ds-desc').value.trim(),
        inviteUrl,
        guildId,
        icon: draft.icon || 'assets/672d9.svg',
      });
      state.discordDraft = null;
      state.modal = null;
      if (guildId) {
        const wg = await syncDiscordWidget(guildId);
        toast(wg ? `Servidor sincronizado en vivo: ${wg.name}` : 'Perfil guardado (activa el Widget en ajustes de Discord para ver miembros en vivo)');
      } else {
        state.discordWidget = null;
        toast('Perfil del servidor de Discord guardado');
      }
      render();
    });

    $('#vt-member-search')?.addEventListener('input', (e) => {
      state.discordLinkQuery = e.target.value;
      renderModals();
      const inp = $('#vt-member-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    $('#photo-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const draft = state.photoDraft || { avatar: state.user.avatar, color: state.user.color || '#ef233c' };
      try {
        const d = await api('/api/profile/update', { avatar: draft.avatar, color: draft.color });
        state.user = d.user;
        saveUserLocally(d.user);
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
          region: $('#a-region').value,
          bio: $('#a-bio').value,
        });
        state.user = d.user;
        saveUserLocally(d.user);
        state.viewedPlayer = null;
        state.modal = null;
        toast(`Perfil actualizado: ${d.user.handle}`);
        render();
      } catch { toast('Error al actualizar perfil'); }
    });
    $('#match-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const d = await api('/api/matches/add', {
          game: $('#m-game').value,
          res: $('#m-res').value,
          map: $('#m-map').value,
          score: $('#m-score').value,
          agent: $('#m-agent').value,
          weapon: $('#m-weapon').value,
          kills: Number($('#m-kills').value),
          deaths: Number($('#m-deaths').value),
          hs: Number($('#m-hs').value),
          acs: Number($('#m-acs').value),
          rrDelta: Number($('#m-rr').value),
        });
        state.matches = d.matches;
        state.modal = null;
        toast('Partida registrada');
        render();
      } catch { toast('Error al registrar partida'); }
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
    $('#link-account-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const platform = state.modal?.platform;
      const handle = ($('#la-handle')?.value || '').trim();
      if (!platform || !handle) return;
      try {
        const res = await fetch('/api/accounts/link', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform, handle }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          toast(data.error || 'No se pudo conectar la cuenta');
          return;
        }
        if (data.discordId) state.accountsByDiscordId[data.discordId] = data.accounts || {};
        state.modal = null;
        const plName = CONNECTED_PLATFORMS.find((x) => x.id === platform)?.name || platform;
        toast(`${plName} conectada correctamente`);
        render();
      } catch { toast('Error al guardar la cuenta conectada'); }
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

  // ---------- YouTube Hub (#youtube — Auto-Upload Clips + Real Channel Data, NO Shorts grid) ----------
  function renderYouTubePage() {
    const yt = state.yt;
    const ch = yt.channel;
    const auto = yt.auto || {};
    const videos = (yt.videos || []).filter((v) => !v.isShort);
    const titleQ = String(yt.titleFilter || '').trim().toLowerCase();

    let visible = videos;
    if (titleQ) {
      visible = visible.filter((v) => `${v.title} ${v.description}`.toLowerCase().includes(titleQ));
    }
    if (yt.sort === 'views') {
      visible = [...visible].sort((a, b) => (b.views || 0) - (a.views || 0));
    }

    const activeHandle = (ch?.handle || yt.query || '@feispla').toLowerCase();
    const lastVideoDate = yt.lastPublishedAt ? fmtRelDate(yt.lastPublishedAt) : '—';
    const isSubbed = ch && yt.subscribedIds.has(ch.id);
    const shortsUrl = ch ? `${ch.url.replace(/\/$/, '')}/shorts` : 'https://www.youtube.com/@feispla/shorts';
    const canApiUpload = state.auth.authenticated && auto.connected && auto.canUpload;

    return `
    <main class="wrap yt-page">
      <section class="yt-topbar">
        <div class="yt-topbar-copy">
          <span class="yt-eyebrow">${SVG.youtube} YOUTUBE DATA API v3 · SUBIDA AUTOMÁTICA DE CLIPS</span>
          <h1>YouTube · Clips & Canal</h1>
          <p>Conecta tu canal para subir clips automáticamente al capturarlos en VANTS TRACK, suscribirte desde la web y consultar métricas reales del canal.</p>
        </div>
        <form id="yt-search-form" class="yt-lookup-form">
          <div class="yt-input-wrap">
            ${SVG.search}
            <input id="yt-channel-input" type="text" value="${esc(yt.query || '@feispla')}" placeholder="Buscar canal (@handle, nombre o URL)" autocomplete="off">
          </div>
          <button type="submit" class="btn btn-red btn-sm" ${yt.loading ? 'disabled' : ''}>${yt.loading ? 'Cargando...' : 'Cargar canal'}</button>
          <button type="button" class="btn btn-outline btn-sm js-yt-refresh" title="Actualizar datos desde YouTube" ${yt.loading ? 'disabled' : ''}>${SVG.refresh}</button>
        </form>
      </section>

      <div class="yt-channel-pills">
        ${(yt.communityChannels || []).map((c) => {
          const isAct = c.handle.toLowerCase() === activeHandle;
          return `<button type="button" class="yt-ch-pill ${isAct ? 'active' : ''}" data-yt-channel="${esc(c.handle)}">
            ${SVG.youtube} <span>${esc(c.label)}</span>
          </button>`;
        }).join('')}
        <button type="button" class="yt-ch-pill add js-go-link-yt">+ Gestionar cuentas conectadas</button>
      </div>

      ${yt.error ? `
        <div class="yt-alert">
          <b>No se pudo cargar el canal</b>
          <p>${esc(yt.error)}</p>
        </div>` : ''}

      ${yt.loading && !ch ? `
        <div class="yt-loading-card">
          <div class="yt-spinner"></div>
          <span>Consultando YouTube Data API v3...</span>
        </div>` : ''}

      ${ch ? `
        <section class="yt-hero-card">
          ${ch.banner ? `<div class="yt-hero-banner" style="background-image:url('${esc(ch.banner)}')"></div>` : '<div class="yt-hero-banner fallback"></div>'}
          <div class="yt-hero-body">
            <div class="yt-hero-id">
              <img class="yt-hero-avatar" src="${esc(ch.avatar)}" alt="${esc(ch.title)}">
              <div class="yt-hero-meta">
                <div class="yt-hero-title-row">
                  <h2>${esc(ch.title)}</h2>
                  <span class="yt-handle-chip">${esc(ch.handle)}</span>
                  ${ch.country ? `<span class="yt-country-chip">${esc(ch.country)}</span>` : ''}
                </div>
                ${ch.description ? `<p class="yt-hero-desc">${esc(ch.description)}</p>` : ''}
              </div>
            </div>
            <div class="yt-hero-actions">
              ${auto.canSubscribe && state.auth.authenticated
                ? `<button type="button" class="btn ${isSubbed ? 'btn-outline' : 'btn-red'} btn-sm js-yt-api-sub" data-channel-id="${esc(ch.id)}" ${isSubbed ? 'disabled' : ''}>${SVG.youtube} ${isSubbed ? 'Suscrito' : 'Suscribirse desde la web'}</button>`
                : `<a class="btn btn-red btn-sm" href="${esc(ch.url)}?sub_confirmation=1" target="_blank" rel="noopener noreferrer">${SVG.youtube} Suscribirse</a>`}
              <a class="btn btn-outline btn-sm" href="${esc(shortsUrl)}" target="_blank" rel="noopener noreferrer">${SVG.ext} Ver Shorts en YouTube</a>
              <a class="btn btn-outline btn-sm" href="${esc(ch.url)}" target="_blank" rel="noopener noreferrer">${SVG.ext} Abrir canal</a>
            </div>
          </div>
          <div class="yt-kpi-grid">
            <div class="yt-kpi">
              <small>Suscriptores</small>
              <strong>${ch.hiddenSubscribers ? 'Ocultos' : fmtCompact(ch.subscribers)}</strong>
            </div>
            <div class="yt-kpi">
              <small>Vistas totales</small>
              <strong>${fmtCompact(ch.views)}</strong>
            </div>
            <div class="yt-kpi">
              <small>Publicaciones totales</small>
              <strong>${fmtCompact(ch.videoCount)}</strong>
            </div>
            <div class="yt-kpi">
              <small>Última publicación</small>
              <strong>${esc(lastVideoDate)}</strong>
            </div>
          </div>
        </section>
      ` : ''}

      <section class="yt-auto-grid">
        <div class="yt-panel">
          <div class="yt-panel-head">
            <div>
              <span class="yt-panel-kicker">PUBLICACIÓN AUTOMÁTICA</span>
              <h3>Subida automática al capturar clip</h3>
            </div>
            <span class="acct-pill ${canApiUpload ? 'ok' : auto.oauthConfigured ? 'on' : ''}">
              ${canApiUpload ? `Conectado · ${esc(auto.channelHandle || 'YouTube')}` : auto.oauthConfigured ? 'OAuth listo · Conectar canal' : 'Requiere OAuth Client Secret'}
            </span>
          </div>
          <p class="yt-panel-desc">Configura cómo se publican tus jugadas automáticamente en YouTube al capturar un clip desde VANTS TRACK o VANTS Clipper.</p>

          <form id="yt-auto-form" class="yt-auto-form">
            <label class="yt-toggle-row">
              <input id="yt-auto-enabled" type="checkbox" ${auto.autoUpload ? 'checked' : ''}>
              <span>
                <b>Subir automáticamente al capturar clip</b>
                <small>Envía el clip directo a tu canal conectado usando YouTube Data API v3 (<code>youtube.upload</code>).</small>
              </span>
            </label>
            <div class="yt-form-row">
              <div class="f-grp">
                <label for="yt-auto-format">Formato predeterminado</label>
                <select id="yt-auto-format">
                  <option value="short" ${auto.format === 'short' ? 'selected' : ''}>Short vertical (#Shorts)</option>
                  <option value="long" ${auto.format === 'long' ? 'selected' : ''}>Video estándar (16:9)</option>
                </select>
              </div>
              <div class="f-grp">
                <label for="yt-auto-privacy">Privacidad inicial</label>
                <select id="yt-auto-privacy">
                  <option value="unlisted" ${auto.privacy === 'unlisted' ? 'selected' : ''}>Oculto (recomendado para revisar)</option>
                  <option value="private" ${auto.privacy === 'private' ? 'selected' : ''}>Privado</option>
                  <option value="public" ${auto.privacy === 'public' ? 'selected' : ''}>Público al instante</option>
                </select>
              </div>
            </div>
            <div class="yt-panel-actions">
              ${!state.auth.authenticated
                ? `<button type="button" class="btn btn-discord btn-sm js-discord-login">${SVG.discord} Entrar con Discord</button>`
                : canApiUpload
                  ? `<button type="submit" class="btn btn-red btn-sm">Guardar regla automática</button>`
                  : auto.oauthConfigured
                    ? `<a class="btn btn-red btn-sm" href="/api/link/youtube/start">${SVG.youtube} Conectar canal de YouTube (OAuth)</a>
                       <button type="submit" class="btn btn-outline btn-sm">Guardar preferencias</button>`
                    : `<button type="submit" class="btn btn-outline btn-sm">Guardar preferencias</button>
                       <a class="btn btn-red btn-sm" href="https://vants.cc/perfil/creditos" target="_blank" rel="noopener noreferrer">${SVG.ext} Publicar desde vants.cc</a>`}
            </div>
            ${!auto.oauthConfigured ? `<p class="yt-oauth-note">Tu API Key ya lee canales y estadísticas en vivo. Para activar la <b>subida automática de videos</b> y <b>suscripción directa por API</b> aquí en <code>track.vants.cc</code>, solo falta agregar el <code>GOOGLE_CLIENT_SECRET</code> (<code>GOCSPX-...</code>) de tu cliente OAuth 2.0 en Google Cloud.</p>` : ''}
          </form>
        </div>

        <div class="yt-panel">
          <div class="yt-panel-head">
            <div>
              <span class="yt-panel-kicker">SUBIDA DIRECTA</span>
              <h3>Subir un clip a YouTube ahora</h3>
            </div>
            <span class="acct-pill">${yt.uploading ? 'Subiendo...' : 'MP4 / WebM · Máx 80 MB'}</span>
          </div>
          <form id="yt-upload-form" class="yt-auto-form">
            <div class="f-grp">
              <label for="yt-up-file">Archivo del clip</label>
              <input id="yt-up-file" type="file" accept="video/mp4,video/webm,video/quicktime" required>
            </div>
            <div class="yt-form-row">
              <div class="f-grp">
                <label for="yt-up-title">Título del video</label>
                <input id="yt-up-title" type="text" maxlength="95" placeholder="Ej. 4K VALORANT Clutch en Ascent" required>
              </div>
              <div class="f-grp">
                <label for="yt-up-game">Juego</label>
                <select id="yt-up-game">
                  <option value="VALORANT">VALORANT</option>
                  <option value="Fortnite">Fortnite</option>
                  <option value="Counter-Strike 2">Counter-Strike 2</option>
                  <option value="GTA VI">GTA VI</option>
                  <option value="League of Legends">League of Legends</option>
                  <option value="Apex Legends">Apex Legends</option>
                </select>
              </div>
            </div>
            <div class="yt-panel-actions">
              <button type="submit" class="btn btn-red btn-sm" ${!canApiUpload || yt.uploading ? 'disabled' : ''}>${SVG.youtube} ${yt.uploading ? 'Publicando en YouTube...' : 'Publicar clip en YouTube'}</button>
              ${yt.lastUploadedUrl ? `<a class="btn btn-outline btn-sm" href="${esc(yt.lastUploadedUrl)}" target="_blank" rel="noopener noreferrer">${SVG.ext} Ver video publicado</a>` : ''}
            </div>
          </form>
        </div>
      </section>

      ${ch ? `
        <section class="yt-controls">
          <div class="yt-section-heading">
            <h3>Videos del canal</h3>
            <span class="yt-handle-chip">${videos.length} video${videos.length === 1 ? '' : 's'}</span>
          </div>
          ${videos.length ? `
          <div class="yt-controls-right">
            <input id="yt-title-filter" class="yt-filter-input" type="search" value="${esc(yt.titleFilter || '')}" placeholder="Filtrar videos por título...">
            <div class="yt-sort-group">
              <button type="button" class="yt-sort-btn ${yt.sort === 'recent' ? 'active' : ''}" data-yt-sort="recent">Recientes</button>
              <button type="button" class="yt-sort-btn ${yt.sort === 'views' ? 'active' : ''}" data-yt-sort="views">Más vistos</button>
            </div>
          </div>` : ''}
        </section>

        ${visible.length ? `
          <section class="yt-grid">
            ${visible.map((v) => `
              <article class="yt-card" data-yt-play="${esc(v.id)}" role="button" tabindex="0">
                <div class="yt-thumb-wrap">
                  <img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">
                  <span class="yt-badge">VIDEO</span>
                  ${v.duration ? `<span class="yt-duration">${esc(v.duration)}</span>` : ''}
                  <div class="yt-play-overlay">${SVG.play}</div>
                </div>
                <div class="yt-card-body">
                  <h3>${esc(v.title)}</h3>
                  <div class="yt-card-meta">
                    <span>${SVG.eye} ${fmtCompact(v.views)}</span>
                    <span>${SVG.thumb} ${fmtCompact(v.likes)}</span>
                    <span>${esc(fmtRelDate(v.publishedAt))}</span>
                  </div>
                </div>
              </article>
            `).join('')}
          </section>
        ` : `
          <div class="yt-shorts-redirect">
            <div>
              <h4>Los Shorts de ${esc(ch.title)} se ven directo en YouTube</h4>
              <p>${yt.shortsCount > 0 ? `Este canal tiene ${yt.shortsCount} Shorts recientes publicados. Para verlos sin salir de la experiencia oficial y suscribirte al canal, abre YouTube directamente.` : 'Aún no hay videos largos publicados en este canal.'}</p>
            </div>
            <div class="yt-hero-actions">
              <a class="btn btn-red btn-sm" href="${esc(shortsUrl)}" target="_blank" rel="noopener noreferrer">${SVG.youtube} Abrir Shorts en YouTube</a>
              <a class="btn btn-outline btn-sm" href="${esc(ch.url)}?sub_confirmation=1" target="_blank" rel="noopener noreferrer">${SVG.ext} Suscribirse</a>
            </div>
          </div>`}
      ` : ''}
    </main>
    ${renderFooter()}`;
  }

  // ---------- Main Render ----------
  function render() {
    const body =
      state.page === 'games' ? renderGamesPage() :
      state.page === 'tracker' ? renderTrackerPage() :
      state.page === 'profile' ? renderProfilePage() :
      state.page === 'youtube' ? renderYouTubePage() :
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

    $('#yt-search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#yt-channel-input')?.value.trim();
      if (!q) return;
      loadYouTubeChannel(q);
    });

    $('#yt-title-filter')?.addEventListener('input', (e) => {
      state.yt.titleFilter = e.target.value;
      render();
      const inp = $('#yt-title-filter'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    $('#yt-auto-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const autoUpload = Boolean($('#yt-auto-enabled')?.checked);
      const format = $('#yt-auto-format')?.value || 'short';
      const privacy = $('#yt-auto-privacy')?.value || 'unlisted';
      try {
        const r = await fetch('/api/youtube/auto-config', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ autoUpload, format, privacy }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || 'Inicia sesión con Discord para guardar.');
        state.yt.auto = { ...state.yt.auto, autoUpload: d.autoUpload, format: d.format, privacy: d.privacy };
        toast('Regla de subida automática a YouTube guardada');
        render();
      } catch (err) {
        toast(String(err?.message || err));
      }
    });

    $('#yt-upload-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = $('#yt-up-file')?.files?.[0];
      if (!file) { toast('Selecciona un clip de video primero.'); return; }
      const title = $('#yt-up-title')?.value?.trim() || 'Clip VANTS';
      const game = $('#yt-up-game')?.value || 'VALORANT';
      const fd = new FormData();
      fd.append('video', file);
      fd.append('title', title);
      fd.append('game', game);
      fd.append('format', state.yt.auto.format || 'short');
      fd.append('privacy', state.yt.auto.privacy || 'unlisted');
      state.yt.uploading = true;
      render();
      try {
        const r = await fetch('/api/youtube/upload', { method: 'POST', credentials: 'same-origin', body: fd });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || 'No se pudo subir el clip a YouTube.');
        state.yt.lastUploadedUrl = d.url;
        toast('Clip publicado en YouTube correctamente');
      } catch (err) {
        toast(String(err?.message || err));
      } finally {
        state.yt.uploading = false;
        render();
      }
    });

    $('#tracker-search')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#ts-input').value.trim();
      if (!q) return;
      const nq = normMatch(q);
      const mb = (state.discordMembers || []).find((m) =>
        normMatch(m.displayName).includes(nq) || normMatch(m.username).includes(nq)
      );
      if (mb) {
        state.viewedPlayer = buildDiscordProfile(mb);
        state.page = 'profile';
        state.profileSeason = 's4';
        syncHash();
        window.scrollTo(0, 0);
        render();
        return;
      }
      toast(`No se encontró "${q}" en los miembros de Discord`);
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
    if (t.classList.contains('modal-bg') || t.closest('button.js-close-modal')) { state.modal = null; state.photoDraft = null; state.rankDraft = null; state.discordDraft = null; renderModals(); return; }
    if (t.closest('.js-open-auth')) { state.modal = 'auth'; renderModals(); return; }
    if (t.closest('.js-open-discord-srv')) {
      state.discordDraft = { ...state.discordServer };
      state.modal = 'discord-srv';
      renderModals();
      return;
    }
    if (t.closest('.js-open-rank-picker')) {
      state.rankDraft = { tier: getRankMeta(state.user.rankTier, state.user.rank).tier, rr: state.user.rankRr || 0 };
      state.modal = 'rank-picker';
      renderModals();
      return;
    }
    const pr = t.closest('[data-pick-rank]');
    if (pr) {
      const rrInput = $('#rp-rr');
      state.rankDraft = { tier: Number(pr.dataset.pickRank) || 0, rr: rrInput ? Number(rrInput.value) || 0 : (state.rankDraft?.rr || 0) };
      renderModals();
      return;
    }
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
    if (t.closest('.js-discord-login')) {
      if (state.auth.oauthConfigured) {
        window.location.href = '/api/auth/discord/login';
      } else {
        state.modal = 'rank-picker';
        renderModals();
        toast('Inicia sesión con Discord apenas esté configurado DISCORD_CLIENT_SECRET');
      }
      return;
    }
    if (t.closest('.js-discord-logout')) {
      try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); } catch {}
      state.auth.authenticated = false;
      state.user = {
        ...state.user,
        discordId: '',
        discordUsername: '',
        discordRoles: [],
        discordAuthed: false,
        rankTier: 0,
        rankRr: 0,
        rank: 'Sin clasificar',
        rankSource: '',
      };
      saveUserLocally(state.user);
      state.modal = null;
      toast('Sesión de Discord cerrada');
      render();
      return;
    }
    if (t.closest('.js-scroll-ranking')) {
      const el = $('#clasificacion-discord');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else { state.page = 'tracker'; syncHash(); render(); setTimeout(() => $('#clasificacion-discord')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
      return;
    }
    const la = t.closest('[data-link-acct]');
    if (la) {
      if (!state.auth.authenticated) {
        if (state.auth.oauthConfigured) window.location.href = '/api/auth/discord/login';
        else { state.modal = 'rank-picker'; renderModals(); }
        return;
      }
      state.modal = { type: 'link-account', platform: la.dataset.linkAcct };
      renderModals();
      return;
    }
    const ua = t.closest('[data-unlink-acct]');
    if (ua) {
      if (!state.auth.authenticated) return;
      const platform = ua.dataset.unlinkAcct;
      try {
        const res = await fetch('/api/accounts/unlink', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform }),
        });
        const data = await res.json();
        if (res.ok && data.ok && data.discordId) {
          state.accountsByDiscordId[data.discordId] = data.accounts || {};
          toast('Cuenta desconectada');
          render();
        }
      } catch { toast('Error al desconectar cuenta'); }
      return;
    }
    const ip = t.closest('[data-inspect-player]');
    if (ip) {
      const found = getMergedRanking().find((x) => x.player === ip.dataset.inspectPlayer);
      if (state.auth.authenticated && found?.discord_id && String(found.discord_id) === String(state.user.discordId)) {
        state.viewedPlayer = null;
      } else {
        const mb = found?.discord_id ? (state.discordMembers || []).find((m) => String(m.id) === String(found.discord_id)) : null;
        state.viewedPlayer = mb ? buildDiscordProfile(mb, found?.pos) : (found ? buildDiscordProfile(found, found.pos) : null);
        if (state.viewedPlayer?.discordId) fetchAccountsFor(state.viewedPlayer.discordId);
      }
      state.page = 'profile';
      state.profileSeason = 's4';
      syncHash();
      window.scrollTo(0, 0);
      render();
      return;
    }
    const idm = t.closest('[data-inspect-discord]');
    if (idm) {
      if (state.auth.authenticated && String(idm.dataset.inspectDiscord) === String(state.user.discordId)) {
        state.viewedPlayer = null;
        state.page = 'profile';
        state.profileSeason = 's4';
        syncHash();
        window.scrollTo(0, 0);
        render();
        return;
      }
      const mb = (state.discordMembers || []).find((x) => String(x.id) === idm.dataset.inspectDiscord);
      if (mb) {
        state.viewedPlayer = buildDiscordProfile(mb);
        fetchAccountsFor(mb.id);
        state.page = 'profile';
        state.profileSeason = 's4';
        syncHash();
        window.scrollTo(0, 0);
        render();
      }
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
    if (t.closest('.js-open-match')) { state.modal = 'new-match'; renderModals(); return; }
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
    if (pg) {
      state.page = pg.dataset.page;
      syncHash();
      window.scrollTo(0, 0);
      if (state.page === 'youtube' && !state.yt.loaded && !state.yt.loading) {
        loadYouTubeChannel(state.yt.query);
      } else {
        render();
      }
      return;
    }

    const ytCh = t.closest('[data-yt-channel]');
    if (ytCh) { loadYouTubeChannel(ytCh.dataset.ytChannel); return; }

    const ytF = t.closest('[data-yt-filter]');
    if (ytF) { state.yt.filter = ytF.dataset.ytFilter; render(); return; }

    const ytS = t.closest('[data-yt-sort]');
    if (ytS) { state.yt.sort = ytS.dataset.ytSort; render(); return; }

    const ytSub = t.closest('.js-yt-api-sub');
    if (ytSub) {
      const channelId = ytSub.dataset.channelId;
      if (!channelId) return;
      try {
        const r = await fetch('/api/youtube/subscribe', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channelId }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || 'No se pudo suscribir por API.');
        state.yt.subscribedIds.add(channelId);
        toast(d.already ? 'Ya estabas suscrito a este canal' : 'Suscrito al canal desde VANTS TRACK');
        render();
      } catch (err) {
        toast(String(err?.message || err));
      }
      return;
    }

    const ytPlay = t.closest('[data-yt-play]');
    if (ytPlay) { state.modal = { type: 'yt-play', id: ytPlay.dataset.ytPlay }; renderModals(); return; }

    if (t.closest('.js-yt-refresh')) { loadYouTubeChannel(state.yt.query, true); return; }

    if (t.closest('.js-go-link-yt')) {
      state.page = 'profile';
      state.profileSeason = 'cuentas';
      state.viewedPlayer = null;
      syncHash();
      window.scrollTo(0, 0);
      render();
      return;
    }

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
      else { state.installedInts.add(id); toast('Integración activada en tu perfil'); }
      try { localStorage.setItem('vants.track.ints.v1', JSON.stringify([...state.installedInts])); } catch {}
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
