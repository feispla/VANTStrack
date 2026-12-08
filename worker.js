// VANTS TRACK — Cloudflare Worker (Static Assets + Live Automatic Discord & ValoTracker Sync)
const TIER_NAMES = {
  3: 'Hierro 1', 4: 'Hierro 2', 5: 'Hierro 3',
  6: 'Bronce 1', 7: 'Bronce 2', 8: 'Bronce 3',
  9: 'Plata 1', 10: 'Plata 2', 11: 'Plata 3',
  12: 'Oro 1', 13: 'Oro 2', 14: 'Oro 3',
  15: 'Platino 1', 16: 'Platino 2', 17: 'Platino 3',
  18: 'Diamante 1', 19: 'Diamante 2', 20: 'Diamante 3',
  21: 'Ascendente 1', 22: 'Ascendente 2', 23: 'Ascendente 3',
  24: 'Inmortal 1', 25: 'Inmortal 2', 26: 'Inmortal 3',
  27: 'Radiante',
};

const DIVISION_BASE = [
  { tier: 27, name: 'Radiante', color: '#ffffaa', aliases: ['radiante', 'radiant'] },
  { tier: 24, name: 'Inmortal', color: '#bb3d65', aliases: ['inmortal', 'immortal'] },
  { tier: 21, name: 'Ascendente', color: '#6ae2af', aliases: ['ascendente', 'ascendant'] },
  { tier: 18, name: 'Diamante', color: '#b489c4', aliases: ['diamante', 'diamond'] },
  { tier: 15, name: 'Platino', color: '#59a9b6', aliases: ['platino', 'platinum'] },
  { tier: 12, name: 'Oro', color: '#eccf56', aliases: ['oro', 'gold'] },
  { tier: 9,  name: 'Plata', color: '#bbc2c2', aliases: ['plata', 'silver'] },
  { tier: 6,  name: 'Bronce', color: '#a5855d', aliases: ['bronce', 'bronze'] },
  { tier: 3,  name: 'Hierro', color: '#868986', aliases: ['hierro', 'iron'] },
];

const REGION_ROLES = ['latam', 'las', 'lan', 'na', 'eu', 'br', 'ap', 'kr'];

function normText(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function parseValorantRole(roleName) {
  const n = normText(roleName);
  if (!n) return null;
  for (const div of DIVISION_BASE) {
    for (const alias of div.aliases) {
      const re = new RegExp(`(?:^|[^a-z])${alias}(?:\\s*(iii|ii|i|[123]))?(?:$|[^a-z0-9])`, 'i');
      const m = n.match(re);
      if (m) {
        if (div.tier === 27) {
          return { tier_id: 27, division: null, tier: 'Radiante', base: div };
        }
        const subRaw = (m[1] || '').toLowerCase();
        const sub = subRaw === '3' || subRaw === 'iii' ? 3 : subRaw === '2' || subRaw === 'ii' ? 2 : subRaw === '1' || subRaw === 'i' ? 1 : null;
        const tid = sub ? div.tier + (sub - 1) : div.tier;
        return {
          tier_id: tid,
          division: sub,
          tier: sub ? TIER_NAMES[tid] : div.name,
          base: div,
        };
      }
    }
  }
  return null;
}

function parseRegionFromRoles(roleObjects) {
  for (const r of roleObjects) {
    const n = normText(r.name);
    if (REGION_ROLES.includes(n)) return n.toUpperCase();
  }
  return 'LATAM';
}

function getDivByTier(tierId) {
  const t = Number(tierId) || 0;
  return DIVISION_BASE.find((d) => (d.tier === 27 ? t === 27 : t >= d.tier && t < d.tier + 3)) || null;
}

function buildTierLabel(tierId, division) {
  const tid = Number(tierId) || 0;
  if (!tid) return 'Sin clasificar';
  const div = getDivByTier(tid);
  if (tid === 27) return 'Radiante';
  return division ? (TIER_NAMES[tid] || div?.name || 'Sin clasificar') : (div?.name || TIER_NAMES[tid] || 'Sin clasificar');
}

async function fetchGuildSnapshot(env, guildId) {
  // Always fetch public widget (online presence + instant invite)
  let widget = null;
  try {
    const wRes = await fetch(`https://discord.com/api/guilds/${guildId}/widget.json`, {
      cf: { cacheTtl: 25, cacheEverything: true },
    });
    if (wRes.ok) widget = await wRes.json();
  } catch {}

  const onlineByName = new Map();
  if (widget?.members) {
    for (const wm of widget.members) {
      const k = normText(wm.username);
      if (k) onlineByName.set(k, wm);
    }
  }

  // Pull D1 ValoTracker cache + vants_links in parallel so both sources reinforce each other
  const vtByDiscordId = new Map();
  const vantsLinkByDiscordId = new Map();
  let ultima = null;

  if (env.DB) {
    const [vtRows, linkRows, stateRow] = await Promise.all([
      env.DB.prepare(
        'SELECT discord_id, tier_id, division, region, visto FROM integ_valotracker WHERE fuera = 0'
      ).all().catch(() => ({ results: [] })),
      env.DB.prepare(
        `SELECT l.platform_user_id AS discord_id, l.handle, l.avatar_url,
                COALESCE(pf.nickname, pl.display_name, l.handle) AS nick
         FROM vants_links l
         LEFT JOIN perfiles_publicos pf ON pf.auth0_sub = l.auth0_sub
         LEFT JOIN players pl ON pl.id = l.player_id
         WHERE l.platform = 'discord'`
      ).all().catch(() => ({ results: [] })),
      env.DB.prepare(
        "SELECT valor FROM integ_estado WHERE clave = 'valotracker_sync' LIMIT 1"
      ).first().catch(() => null),
    ]);
    for (const r of (vtRows.results || [])) vtByDiscordId.set(String(r.discord_id), r);
    for (const l of (linkRows.results || [])) vantsLinkByDiscordId.set(String(l.discord_id), l);
    if (stateRow?.valor) {
      try { ultima = JSON.parse(stateRow.valor); } catch {}
    }
  }

  // Live Discord Bot API fetch (every member who joins Discord appears automatically!)
  if (env.DISCORD_BOT_TOKEN) {
    const headers = {
      Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`,
      'User-Agent': 'VANTS-TRACK (https://track.vants.cc, 1.0)',
    };
    try {
      const [gRes, mRes, rRes] = await Promise.all([
        fetch(`https://discord.com/api/v10/guilds/${guildId}?with_counts=true`, { headers }),
        fetch(`https://discord.com/api/v10/guilds/${guildId}/members?limit=1000`, { headers }),
        fetch(`https://discord.com/api/v10/guilds/${guildId}/roles`, { headers }),
      ]);

      if (mRes.ok) {
        const guild = gRes.ok ? await gRes.json() : null;
        const rawMembers = await mRes.json();
        const rawRoles = rRes.ok ? await rRes.json() : [];

        const roleMap = new Map();
        for (const r of rawRoles) roleMap.set(r.id, r);

        const members = rawMembers
          .filter((m) => m.user && !m.user.bot)
          .map((m) => {
            const u = m.user;
            const uid = String(u.id);
            const displayName = m.nick || u.global_name || u.username;
            const live = onlineByName.get(normText(displayName)) || onlineByName.get(normText(u.username)) || onlineByName.get(normText(u.global_name));

            const avatarUrl = m.avatar
              ? `https://cdn.discordapp.com/guilds/${guildId}/users/${uid}/avatars/${m.avatar}.png?size=256`
              : u.avatar
                ? `https://cdn.discordapp.com/avatars/${uid}/${u.avatar}.png?size=256`
                : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(uid) >> 22n) % 6}.png`;

            const memberRoles = (m.roles || [])
              .map((rid) => roleMap.get(rid))
              .filter(Boolean)
              .sort((a, b) => (b.position || 0) - (a.position || 0));

            // 1. Live rank directly from Discord ValoTracker role (instant, zero delay!)
            let bestRank = null;
            const nonRankRoles = [];
            for (const r of memberRoles) {
              const parsed = parseValorantRole(r.name);
              if (parsed) {
                if (!bestRank || parsed.tier_id > bestRank.tier_id) bestRank = parsed;
              } else if (r.name && r.name !== '@everyone') {
                nonRankRoles.push({
                  name: r.name,
                  color: r.color ? '#' + r.color.toString(16).padStart(6, '0') : '#5865f2',
                });
              }
            }

            // 2. Fallback / enrichment from D1 integ_valotracker
            const d1 = vtByDiscordId.get(uid);
            const vlink = vantsLinkByDiscordId.get(uid);

            let tierId = bestRank?.tier_id || 0;
            let division = bestRank?.division ?? null;
            let tierName = bestRank?.tier || 'Sin clasificar';
            let region = parseRegionFromRoles(memberRoles);
            let visto = new Date().toISOString();

            if (!tierId && d1?.tier_id != null) {
              tierId = Number(d1.tier_id) || 0;
              division = d1.division ?? null;
              tierName = buildTierLabel(tierId, division);
            } else if (tierId && d1?.tier_id != null && d1.division && !division) {
              const d1Base = getDivByTier(d1.tier_id);
              const liveBase = getDivByTier(tierId);
              if (d1Base && liveBase && d1Base.tier === liveBase.tier) {
                tierId = Number(d1.tier_id);
                division = d1.division;
                tierName = buildTierLabel(tierId, division);
              }
            }
            if (d1?.region && region === 'LATAM') region = String(d1.region).toUpperCase();
            if (d1?.visto) visto = d1.visto;

            const divMeta = getDivByTier(tierId);
            const topRole = nonRankRoles[0] || memberRoles[0];
            const roleColor = topRole?.color
              ? (typeof topRole.color === 'string' ? topRole.color : '#' + topRole.color.toString(16).padStart(6, '0'))
              : '#5865f2';

            return {
              id: uid,
              username: u.username,
              displayName,
              vantsNick: vlink?.nick || null,
              vantsLinked: Boolean(vlink),
              avatar: avatarUrl,
              role: topRole?.name || 'Miembro',
              roleColor,
              roles: memberRoles.filter((r) => r.name && r.name !== '@everyone').slice(0, 6).map((r) => ({
                name: r.name,
                color: r.color ? '#' + r.color.toString(16).padStart(6, '0') : '#8b93a7',
              })),
              joinedAt: m.joined_at || null,
              status: live?.status || 'offline',
              online: Boolean(live),
              activity: live?.game?.name || '',
              rank: {
                tier_id: tierId,
                division,
                tier: tierName,
                color: divMeta?.color || '#8b93a7',
                icon: `assets/ranks/${tierId}.png`,
                region,
                visto,
                fuente: tierId > 0 ? 'ValoTracker' : 'Discord',
              },
            };
          })
          .sort((a, b) => (b.rank.tier_id - a.rank.tier_id) || (b.online - a.online) || a.displayName.localeCompare(b.displayName, 'es'));

        const guildIcon = guild?.icon
          ? `https://cdn.discordapp.com/icons/${guildId}/${guild.icon}.png?size=128`
          : null;
        const guildBanner = guild?.banner
          ? `https://cdn.discordapp.com/banners/${guildId}/${guild.banner}.png?size=512`
          : null;

        return {
          source: 'bot_api',
          needsToken: false,
          botError: null,
          ultima,
          guild: {
            id: guildId,
            name: guild?.name || widget?.name || 'VANTS Creators',
            description: guild?.description || '',
            icon: guildIcon,
            banner: guildBanner,
            invite: widget?.instant_invite || '',
            memberCount: members.length,
            approximateMembers: guild?.approximate_member_count || members.length,
            onlineCount: guild?.approximate_presence_count || widget?.presence_count || members.filter((x) => x.online).length,
          },
          members,
        };
      }
    } catch (err) {
      return {
        source: 'widget_fallback',
        needsToken: false,
        botError: String(err?.message || err),
        ultima,
        guild: widget ? { id: guildId, name: widget.name, invite: widget.instant_invite || '', onlineCount: widget.presence_count || 0, memberCount: widget.members?.length || 0 } : null,
        members: (widget?.members || []).map(mapWidgetMember),
      };
    }
  }

  return {
    source: 'widget_only',
    needsToken: true,
    botError: null,
    ultima,
    guild: widget ? { id: guildId, name: widget.name, invite: widget.instant_invite || '', onlineCount: widget.presence_count || 0, memberCount: widget.members?.length || 0 } : null,
    members: (widget?.members || []).map(mapWidgetMember),
  };
}

// ---------- Discord OAuth2 + HMAC-SHA256 Signed Session Cookies ----------
const SESSION_COOKIE = 'vt_session';
const STATE_COOKIE = 'vt_oauth_state';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
  }
  return out;
}

function b64uEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function randomHex(nBytes = 16) {
  const buf = new Uint8Array(nBytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function getHmacKey(env) {
  const secret = env.SESSION_SECRET || env.DISCORD_CLIENT_SECRET || env.DISCORD_BOT_TOKEN || 'vants-track-fallback';
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signSession(payload, env) {
  const key = await getHmacKey(env);
  const data = b64uEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return `${data}.${b64uEncode(new Uint8Array(sigBuf))}`;
}

async function verifySession(token, env) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  try {
    const key = await getHmacKey(env);
    const ok = await crypto.subtle.verify('HMAC', key, b64uDecode(sig), new TextEncoder().encode(data));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(b64uDecode(data)));
    if (!payload?.id || (payload.exp && Date.now() > payload.exp)) return null;
    return payload;
  } catch {
    return null;
  }
}

function cookieStr(name, value, maxAgeSec, host = '') {
  const domainAttr = host === 'vants.cc' || host.endsWith('.vants.cc') ? '; Domain=.vants.cc' : '';
  return `${name}=${encodeURIComponent(value)}; Path=/${domainAttr}; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function jsonNoStore(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const defaultGuildId = env.DISCORD_GUILD_ID || '1546641331927908472';
    const clientId = env.DISCORD_CLIENT_ID || '1564805627979632730';
    const redirectUri = `${url.origin}/api/auth/discord/callback`;
    const oauthConfigured = Boolean(clientId && env.DISCORD_CLIENT_SECRET);

    // 0A. Discord OAuth2 Login Redirect
    if (url.pathname === '/api/auth/discord/login' && request.method === 'GET') {
      if (!oauthConfigured) {
        return Response.redirect(`${url.origin}/?auth_setup=1#perfil`, 302);
      }
      const oauthState = randomHex(16);
      const authUrl = new URL('https://discord.com/oauth2/authorize');
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('scope', 'identify');
      authUrl.searchParams.set('state', oauthState);
      return new Response(null, {
        status: 302,
        headers: {
          Location: authUrl.toString(),
          'Set-Cookie': cookieStr(STATE_COOKIE, oauthState, 600),
          'Cache-Control': 'no-store',
        },
      });
    }

    // 0B. Discord OAuth2 Callback
    if (url.pathname === '/api/auth/discord/callback' && request.method === 'GET') {
      if (!oauthConfigured) {
        return Response.redirect(`${url.origin}/?auth_setup=1#perfil`, 302);
      }
      const errParam = url.searchParams.get('error');
      if (errParam) {
        return Response.redirect(`${url.origin}/?discord_error=${encodeURIComponent(errParam)}#perfil`, 302);
      }
      const code = url.searchParams.get('code');
      const returnedState = url.searchParams.get('state');
      const cookies = parseCookies(request.headers.get('Cookie') || '');
      if (!code || !returnedState || !cookies[STATE_COOKIE] || cookies[STATE_COOKIE] !== returnedState) {
        return Response.redirect(`${url.origin}/?discord_error=invalid_state#perfil`, 302);
      }

      try {
        const body = new URLSearchParams({
          client_id: clientId,
          client_secret: env.DISCORD_CLIENT_SECRET,
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        });
        const tokRes = await fetch('https://discord.com/api/v10/oauth2/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        if (!tokRes.ok) {
          return Response.redirect(`${url.origin}/?discord_error=token_exchange_failed#perfil`, 302);
        }
        const tok = await tokRes.json();
        const meRes = await fetch('https://discord.com/api/v10/users/@me', {
          headers: { Authorization: `Bearer ${tok.access_token}` },
        });
        if (!meRes.ok) {
          return Response.redirect(`${url.origin}/?discord_error=user_fetch_failed#perfil`, 302);
        }
        const me = await meRes.json();
        const uid = String(me.id);
        const avatarUrl = me.avatar
          ? `https://cdn.discordapp.com/avatars/${uid}/${me.avatar}.png?size=256`
          : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(uid) >> 22n) % 6}.png`;

        const sessionToken = await signSession({
          id: uid,
          username: me.username,
          displayName: me.global_name || me.username,
          avatar: avatarUrl,
          exp: Date.now() + SESSION_TTL_SEC * 1000,
        }, env);

        const headers = new Headers({
          Location: `${url.origin}/?discord_login=ok#perfil/temporada-4`,
          'Cache-Control': 'no-store',
        });
        headers.append('Set-Cookie', cookieStr(SESSION_COOKIE, sessionToken, SESSION_TTL_SEC, url.hostname));
        headers.append('Set-Cookie', cookieStr(STATE_COOKIE, '', 0));
        return new Response(null, { status: 302, headers });
      } catch {
        return Response.redirect(`${url.origin}/?discord_error=oauth_exception#perfil`, 302);
      }
    }

    // 0C. Current Authenticated Discord User + Automatic Live ValoTracker Rank
    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      const cookies = parseCookies(request.headers.get('Cookie') || '');
      const sess = await verifySession(cookies[SESSION_COOKIE], env);
      if (!sess) {
        return jsonNoStore({
          authenticated: false,
          oauthConfigured,
          clientId,
          redirectUri,
          user: null,
        });
      }

      const snap = await fetchGuildSnapshot(env, defaultGuildId);
      const member = (snap.members || []).find((m) => String(m.id) === String(sess.id));
      let rank = member?.rank || {
        tier_id: 0,
        division: null,
        tier: 'Sin clasificar',
        color: '#8b93a7',
        icon: 'assets/ranks/0.png',
        region: 'LATAM',
        visto: null,
        fuente: 'Discord',
      };

      if (!member && env.DB) {
        const row = await env.DB.prepare(
          'SELECT tier_id, division, region, visto FROM integ_valotracker WHERE discord_id = ? AND fuera = 0 LIMIT 1'
        ).bind(sess.id).first().catch(() => null);
        if (row?.tier_id != null) {
          const tid = Number(row.tier_id) || 0;
          const div = getDivByTier(tid);
          rank = {
            tier_id: tid,
            division: row.division ?? null,
            tier: buildTierLabel(tid, row.division),
            color: div?.color || '#8b93a7',
            icon: `assets/ranks/${tid}.png`,
            region: row.region ? String(row.region).toUpperCase() : 'LATAM',
            visto: row.visto || null,
            fuente: 'ValoTracker',
          };
        }
      }

      return jsonNoStore({
        authenticated: true,
        oauthConfigured,
        clientId,
        redirectUri,
        user: {
          discordId: sess.id,
          username: member?.username || sess.username,
          displayName: member?.displayName || sess.displayName || sess.username,
          avatar: member?.avatar || sess.avatar,
          inGuild: Boolean(member),
          guildName: snap.guild?.name || 'VANTS Creators',
          role: member?.role || 'Miembro',
          roles: member?.roles || [],
          joinedAt: member?.joinedAt || null,
          online: Boolean(member?.online),
          rank,
        },
      });
    }

    // 0D. Logout (clears signed session cookie across *.vants.cc)
    if (url.pathname === '/api/auth/logout' && (request.method === 'POST' || request.method === 'GET')) {
      const headers = new Headers({ 'Cache-Control': 'no-store' });
      headers.append('Set-Cookie', cookieStr(SESSION_COOKIE, '', 0, url.hostname));
      headers.append('Set-Cookie', cookieStr(SESSION_COOKIE, '', 0));
      if (request.method === 'GET') {
        headers.set('Location', `${url.origin}/#tracker`);
        return new Response(null, { status: 302, headers });
      }
      headers.set('Content-Type', 'application/json; charset=utf-8');
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
    }

    // 0E. Connected Gaming & Creator Accounts (Epic, FACEIT, Steam, Riot, YouTube, Twitch, Kick, Gosh Live, Twitter/X, Instagram, TikTok)
    if (url.pathname === '/api/accounts' && request.method === 'GET') {
      const cookies = parseCookies(request.headers.get('Cookie') || '');
      const sess = await verifySession(cookies[SESSION_COOKIE], env);
      const targetId = String(url.searchParams.get('discordId') || sess?.id || '').trim();
      if (!/^\d{15,22}$/.test(targetId)) {
        return jsonNoStore({ ok: true, discordId: null, accounts: {} });
      }
      const accounts = await loadUserAccounts(env, targetId);
      return jsonNoStore({ ok: true, discordId: targetId, accounts });
    }

    if (url.pathname === '/api/accounts/link' && request.method === 'POST') {
      const cookies = parseCookies(request.headers.get('Cookie') || '');
      const sess = await verifySession(cookies[SESSION_COOKIE], env);
      if (!sess) {
        return jsonNoStore({ ok: false, error: 'Inicia sesión con Discord primero para vincular tus cuentas.' }, 401);
      }
      if (!env.DB) return jsonNoStore({ ok: false, error: 'Base D1 no disponible' }, 500);
      const body = await request.json().catch(() => ({}));
      const platform = String(body.platform || '').trim().toLowerCase();
      const rawHandle = String(body.handle || '').trim().slice(0, 120);
      const cfg = SOCIAL_PLATFORMS[platform];
      if (!cfg) return jsonNoStore({ ok: false, error: 'Plataforma no soportada' }, 400);
      if (!rawHandle) return jsonNoStore({ ok: false, error: 'Ingresa tu usuario o enlace de cuenta.' }, 400);

      const { handle, profileUrl } = normalizeSocialHandle(platform, rawHandle);
      if (!handle) return jsonNoStore({ ok: false, error: 'Formato de usuario inválido.' }, 400);

      await ensureSocialTable(env.DB);
      await env.DB.prepare(
        `INSERT INTO track_social_links (discord_id, platform, handle, profile_url, verified, source, updated_at)
         VALUES (?, ?, ?, ?, 0, 'discord_auth', datetime('now'))
         ON CONFLICT(discord_id, platform) DO UPDATE SET
           handle = excluded.handle,
           profile_url = excluded.profile_url,
           updated_at = datetime('now')`
      ).bind(String(sess.id), platform, handle, profileUrl).run();

      const accounts = await loadUserAccounts(env, String(sess.id));
      return jsonNoStore({ ok: true, discordId: String(sess.id), accounts });
    }

    if (url.pathname === '/api/accounts/unlink' && request.method === 'POST') {
      const cookies = parseCookies(request.headers.get('Cookie') || '');
      const sess = await verifySession(cookies[SESSION_COOKIE], env);
      if (!sess) {
        return jsonNoStore({ ok: false, error: 'Inicia sesión con Discord primero.' }, 401);
      }
      if (!env.DB) return jsonNoStore({ ok: false, error: 'Base D1 no disponible' }, 500);
      const body = await request.json().catch(() => ({}));
      const platform = String(body.platform || '').trim().toLowerCase();
      if (!SOCIAL_PLATFORMS[platform]) return jsonNoStore({ ok: false, error: 'Plataforma no soportada' }, 400);

      await ensureSocialTable(env.DB);
      await env.DB.prepare(
        'DELETE FROM track_social_links WHERE discord_id = ? AND platform = ?'
      ).bind(String(sess.id), platform).run();

      const accounts = await loadUserAccounts(env, String(sess.id));
      return jsonNoStore({ ok: true, discordId: String(sess.id), accounts });
    }

    // 0F. Native OAuth2 / OpenID Linkers & Callbacks (Steam OpenID, Kick OAuth 2.1 PKCE, Epic, FACEIT, Twitch, YouTube)
    if (url.pathname === '/api/link/status' && request.method === 'GET') {
      return jsonNoStore({
        ok: true,
        providers: buildLinkerStatus(env, url.origin),
      });
    }

    const linkMatch = url.pathname.match(/^\/api\/link\/(steam|kick|epic|faceit|twitch|youtube)\/(start|callback|continue)$/);
    if (linkMatch && (request.method === 'GET' || (linkMatch[1] === 'epic' && linkMatch[2] === 'continue' && request.method === 'POST'))) {
      const [, provider, action] = linkMatch;
      return handleNativeLinker(request, env, url, provider, action);
    }

    // 1. Live Automatic ValoTracker + Discord Ranking & Distribution (ALL Discord members)
    if (url.pathname === '/api/valotracker' && request.method === 'GET') {
      try {
        const snap = await fetchGuildSnapshot(env, defaultGuildId);
        const members = snap.members || [];
        const byBase = new Map();
        let totalRanked = 0;

        for (const mb of members) {
          const tid = mb.rank?.tier_id || 0;
          if (tid > 0) {
            totalRanked += 1;
            const div = getDivByTier(tid);
            if (div) byBase.set(div.tier, (byBase.get(div.tier) || 0) + 1);
          }
        }

        const distribution = DIVISION_BASE
          .filter((d) => (byBase.get(d.tier) || 0) > 0)
          .map((d) => ({
            tier_id: d.tier,
            name: d.name,
            color: d.color,
            icon: `assets/ranks/${d.tier}.png`,
            count: byBase.get(d.tier) || 0,
          }));

        const jugadores = members
          .filter((mb) => (mb.rank?.tier_id || 0) > 0)
          .map((mb, idx) => ({
            pos: idx + 1,
            discord_id: mb.id,
            username: mb.username,
            player: mb.displayName,
            vantsNick: mb.vantsNick,
            vantsLinked: mb.vantsLinked,
            avatar: mb.avatar,
            role: mb.role,
            roles: mb.roles,
            online: mb.online,
            status: mb.status,
            activity: mb.activity,
            joinedAt: mb.joinedAt,
            tier_id: mb.rank.tier_id,
            tier: mb.rank.tier,
            color: mb.rank.color,
            icon: mb.rank.icon,
            region: mb.rank.region || 'LATAM',
            actualizado: mb.rank.visto || null,
            fuente: 'ValoTracker',
          }));

        return json({
          ok: true,
          source: snap.source,
          fuente: 'valotracker',
          totalDiscord: members.length,
          totalRanked,
          ultima: snap.ultima,
          distribution,
          jugadores,
        }, 200);
      } catch (err) {
        return json({ ok: false, error: String(err?.message || err) }, 500);
      }
    }

    // 2. Live Lookup by Discord ID or Username (instant Discord Bot + D1 fallback)
    if (url.pathname === '/api/valotracker/lookup' && request.method === 'GET') {
      const discordId = String(url.searchParams.get('discordId') || '').trim();
      const query = normText(url.searchParams.get('q') || '');

      if (!discordId && !query) {
        return json({ ok: false, error: 'Indica un Discord ID o nombre de usuario de Discord.' }, 400);
      }

      try {
        const snap = await fetchGuildSnapshot(env, defaultGuildId);
        let found = null;
        if (discordId && /^\d{15,22}$/.test(discordId)) {
          found = (snap.members || []).find((m) => String(m.id) === discordId);
        } else if (query) {
          found = (snap.members || []).find(
            (m) => normText(m.username) === query || normText(m.displayName) === query || normText(m.vantsNick) === query
          );
        }

        if (found) {
          return json({
            ok: true,
            found: true,
            discord_id: found.id,
            username: found.username,
            displayName: found.displayName,
            avatar: found.avatar,
            role: found.role,
            roles: found.roles,
            joinedAt: found.joinedAt,
            online: found.online,
            tier_id: found.rank.tier_id,
            division: found.rank.division,
            tier: found.rank.tier,
            icon: found.rank.icon,
            region: found.rank.region,
            visto: found.rank.visto,
            fuente: 'ValoTracker',
          }, 200);
        }

        // Secondary fallback directly in D1 if lookup was by numeric Discord ID
        if (env.DB && /^\d{15,22}$/.test(discordId)) {
          const row = await env.DB.prepare(
            'SELECT discord_id, tier_id, division, region, fuera, visto FROM integ_valotracker WHERE discord_id = ? LIMIT 1'
          ).bind(discordId).first().catch(() => null);
          if (row && !row.fuera) {
            const tid = Number(row.tier_id) || 0;
            return json({
              ok: true,
              found: true,
              discord_id: row.discord_id,
              tier_id: tid,
              division: row.division,
              tier: buildTierLabel(tid, row.division),
              icon: `assets/ranks/${tid}.png`,
              region: row.region ? String(row.region).toUpperCase() : 'LATAM',
              visto: row.visto,
              fuente: 'ValoTracker',
            }, 200);
          }
        }

        return json({
          ok: false,
          found: false,
          error: 'No se encontró ese jugador en VANTS Creators Discord. Asegúrate de estar dentro del servidor y tener tu rango con /link.',
        }, 404);
      } catch (err) {
        return json({ ok: false, error: String(err?.message || err) }, 500);
      }
    }

    // 3. Full Live Discord Server Members with Automatic ValoTracker Ranks
    if (url.pathname === '/api/discord/members' && request.method === 'GET') {
      const guildId = url.searchParams.get('guildId') || defaultGuildId;
      if (!/^\d{15,22}$/.test(guildId)) {
        return json({ error: 'Guild ID inválido' }, 400);
      }
      const snap = await fetchGuildSnapshot(env, guildId);
      return json(snap, 200);
    }

    // 4. Live YouTube Data API v3 Channel & Videos Hub (key stays strictly server-side in env.YOUTUBE_API_KEY)
    if (url.pathname === '/api/youtube/channel' && request.method === 'GET') {
      return handleYouTubeChannel(env, url);
    }
    if (url.pathname === '/api/youtube/auto-config' && (request.method === 'GET' || request.method === 'POST')) {
      return handleYouTubeAutoConfig(request, env);
    }
    if (url.pathname === '/api/youtube/subscribe' && request.method === 'POST') {
      return handleYouTubeSubscribe(request, env);
    }
    if (url.pathname === '/api/youtube/upload' && request.method === 'POST') {
      return handleYouTubeUpload(request, env);
    }

    // Serve static web assets for all other routes
    return env.ASSETS.fetch(request);
  },
};

function mapWidgetMember(m) {
  return {
    id: String(m.id),
    username: m.username,
    displayName: m.username,
    avatar: m.avatar_url,
    role: 'En línea · Discord',
    roleColor: '#5865f2',
    roles: [],
    joinedAt: null,
    status: m.status || 'online',
    online: true,
    activity: m.game?.name || '',
    rank: {
      tier_id: 0,
      division: null,
      tier: 'Sin clasificar',
      color: '#8b93a7',
      icon: 'assets/ranks/0.png',
      region: 'LATAM',
      visto: null,
      fuente: 'Discord',
    },
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=20',
    },
  });
}


// ---------- Connected Accounts Helpers (D1 track_social_links + vants_links + integ_epic) ----------
const SOCIAL_PLATFORMS = {
  epic:      { label: 'Epic Games',  url: (h) => `https://store.epicgames.com/u/${encodeURIComponent(h)}` },
  faceit:    { label: 'FACEIT',      url: (h) => `https://www.faceit.com/es/players/${encodeURIComponent(h)}` },
  steam:     { label: 'Steam',       url: (h) => (/^\d{17}$/.test(h) ? `https://steamcommunity.com/profiles/${h}` : `https://steamcommunity.com/id/${encodeURIComponent(h)}`) },
  riot:      { label: 'Riot Games',  url: (h) => `https://tracker.gg/valorant/profile/riot/${encodeURIComponent(h)}/overview` },
  youtube:   { label: 'YouTube',     url: (h) => `https://www.youtube.com/@${encodeURIComponent(h.replace(/^@/, ''))}` },
  twitch:    { label: 'Twitch',      url: (h) => `https://www.twitch.tv/${encodeURIComponent(h.replace(/^@/, ''))}` },
  kick:      { label: 'Kick',        url: (h) => `https://kick.com/${encodeURIComponent(h.replace(/^@/, ''))}` },
  gosh:      { label: 'Gosh Live',   url: (h) => `https://gosh.live/${encodeURIComponent(h.replace(/^@/, ''))}` },
  twitter:   { label: 'Twitter / X', url: (h) => `https://x.com/${encodeURIComponent(h.replace(/^@/, ''))}` },
  instagram: { label: 'Instagram',   url: (h) => `https://www.instagram.com/${encodeURIComponent(h.replace(/^@/, ''))}/` },
  tiktok:    { label: 'TikTok',      url: (h) => `https://www.tiktok.com/@${encodeURIComponent(h.replace(/^@/, ''))}` },
};

function normalizeSocialHandle(platform, raw) {
  let clean = String(raw || '').trim().replace(/[\r\n\t]/g, '');
  let customUrl = null;
  if (/^https?:\/\//i.test(clean)) {
    try {
      const u = new URL(clean);
      customUrl = u.toString();
      const segs = u.pathname.split('/').filter(Boolean);
      clean = segs[segs.length - 1] || u.hostname;
    } catch {}
  }
  const handle = clean.slice(0, 64).trim();
  const cfg = SOCIAL_PLATFORMS[platform];
  const profileUrl = customUrl || (cfg ? cfg.url(handle) : null);
  return { handle, profileUrl };
}

async function ensureSocialTable(db) {
  if (!db) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS track_social_links (
      discord_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      handle TEXT NOT NULL,
      profile_url TEXT,
      verified INTEGER DEFAULT 0,
      source TEXT DEFAULT 'discord_auth',
      updated_at TEXT DEFAULT (datetime('now')),
      PRIMARY KEY (discord_id, platform)
    )`
  ).run().catch(() => {});
}

async function loadUserAccounts(env, discordId) {
  const accounts = {};
  if (!env.DB || !discordId) return accounts;

  await ensureSocialTable(env.DB);
  const [customRes, subRow] = await Promise.all([
    env.DB.prepare(
      'SELECT platform, handle, profile_url, verified, source, updated_at FROM track_social_links WHERE discord_id = ?'
    ).bind(discordId).all().catch(() => ({ results: [] })),
    env.DB.prepare(
      "SELECT auth0_sub FROM vants_links WHERE platform = 'discord' AND platform_user_id = ? LIMIT 1"
    ).bind(discordId).first().catch(() => null),
  ]);

  for (const row of (customRes.results || [])) {
    accounts[row.platform] = {
      platform: row.platform,
      handle: row.handle,
      profileUrl: row.profile_url || SOCIAL_PLATFORMS[row.platform]?.url(row.handle) || null,
      verified: Boolean(row.verified),
      source: row.source || 'discord_auth',
      updatedAt: row.updated_at || null,
    };
  }

  // Merge official OAuth-verified links from vants.cc (vants_links + integ_epic) if Discord is linked there too
  if (subRow?.auth0_sub) {
    const [oauthLinks, epicRow] = await Promise.all([
      env.DB.prepare(
        'SELECT platform, handle, platform_user_id FROM vants_links WHERE auth0_sub = ?'
      ).bind(subRow.auth0_sub).all().catch(() => ({ results: [] })),
      env.DB.prepare(
        'SELECT account_id, display_name FROM integ_epic WHERE auth0_sub = ? LIMIT 1'
      ).bind(subRow.auth0_sub).first().catch(() => null),
    ]);
    for (const r of (oauthLinks.results || [])) {
      const pKey = r.platform === 'x' ? 'twitter' : r.platform;
      if (SOCIAL_PLATFORMS[pKey] && r.handle) {
        accounts[pKey] = {
          platform: pKey,
          handle: r.handle,
          profileUrl: SOCIAL_PLATFORMS[pKey].url(r.handle),
          verified: true,
          source: 'vants_oauth',
          updatedAt: null,
        };
      }
    }
    if (epicRow?.account_id) {
      const epicName = epicRow.display_name || epicRow.account_id;
      accounts.epic = {
        platform: 'epic',
        handle: epicName,
        profileUrl: SOCIAL_PLATFORMS.epic.url(epicName),
        verified: true,
        source: 'epic_oauth',
        updatedAt: null,
      };
    }
  }

  return accounts;
}


// ---------- Native OAuth2 / OpenID Linker Engine (Steam, Kick PKCE, Epic, FACEIT, Twitch, YouTube) ----------
const LINK_STATE_COOKIE = 'vt_link_state';

const NATIVE_OAUTH_PROVIDERS = {
  steam: {
    type: 'openid',
    ready: () => true,
  },
  kick: {
    type: 'oauth2',
    authorize: 'https://id.kick.com/oauth/authorize',
    token: 'https://id.kick.com/oauth/token',
    scope: 'user:read channel:read',
    pkce: true,
    basicAuth: false,
    clientId: (env) => env.KICK_CLIENT_ID || '01M4W9NBXSXR43BP4T2KD8KCX1',
    clientSecret: (env) => env.KICK_CLIENT_SECRET || '',
    profile: async (accessToken) => {
      const r = await fetch('https://api.kick.com/public/v1/users', {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
      });
      const d = await r.json().catch(() => ({}));
      const u = Array.isArray(d?.data) ? d.data[0] : (d?.data || d);
      const name = u?.name || u?.username || u?.slug || (u?.user_id ? `kick_${u.user_id}` : '');
      if (!name) throw new Error('perfil_kick');
      return { handle: String(name), profileUrl: `https://kick.com/${encodeURIComponent(String(name))}` };
    },
  },
  epic: {
    type: 'oauth2',
    authorize: 'https://www.epicgames.com/id/authorize',
    token: 'https://api.epicgames.dev/epic/oauth/v2/token',
    scope: 'basic_profile country',
    sendScopeInToken: true,
    pkce: false,
    basicAuth: true,
    clientId: (env) => env.EPIC_CLIENT_ID || 'xyza7891IVaFY1FBOCy1KYDvlzki0VZt',
    clientSecret: (env) => env.EPIC_CLIENT_SECRET || '',
    profile: async (accessToken, tokenJson) => {
      const accountId = tokenJson?.account_id;
      let displayName = accountId || '';
      if (accountId) {
        try {
          const r = await fetch(`https://api.epicgames.dev/epic/id/v2/accounts?accountId=${encodeURIComponent(accountId)}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const arr = await r.json().catch(() => []);
          if (Array.isArray(arr) && arr[0]?.displayName) displayName = arr[0].displayName;
        } catch {}
      }
      if (!displayName) throw new Error('perfil_epic');
      return { handle: String(displayName), profileUrl: `https://store.epicgames.com/u/${encodeURIComponent(String(displayName))}` };
    },
  },
  faceit: {
    type: 'oauth2',
    authorize: 'https://accounts.faceit.com',
    token: 'https://api.faceit.com/auth/v1/oauth/token',
    scope: 'openid email profile',
    pkce: true,
    basicAuth: true,
    extras: { redirect_popup: 'true' },
    clientId: (env) => env.FACEIT_CLIENT_ID || '',
    clientSecret: (env) => env.FACEIT_CLIENT_SECRET || '',
    profile: async (accessToken) => {
      const r = await fetch('https://api.faceit.com/auth/v1/resources/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const d = await r.json().catch(() => ({}));
      const nick = d?.nickname || d?.preferred_username || d?.name || d?.guid || d?.sub;
      if (!nick) throw new Error('perfil_faceit');
      return { handle: String(nick), profileUrl: `https://www.faceit.com/es/players/${encodeURIComponent(String(nick))}` };
    },
  },
  twitch: {
    type: 'oauth2',
    authorize: 'https://id.twitch.tv/oauth2/authorize',
    token: 'https://id.twitch.tv/oauth2/token',
    scope: 'user:read:email',
    pkce: false,
    basicAuth: false,
    clientId: (env) => env.TWITCH_CLIENT_ID || 'x6zeqc8b632zlqz21dm88cw5tna8mj',
    clientSecret: (env) => env.TWITCH_CLIENT_SECRET || '',
    profile: async (accessToken, _tok, env) => {
      const r = await fetch('https://api.twitch.tv/helix/users', {
        headers: { Authorization: `Bearer ${accessToken}`, 'Client-Id': env.TWITCH_CLIENT_ID || 'x6zeqc8b632zlqz21dm88cw5tna8mj' },
      });
      const d = await r.json().catch(() => ({}));
      const u = d?.data?.[0];
      if (!u?.login) throw new Error('perfil_twitch');
      return { handle: String(u.login), profileUrl: `https://www.twitch.tv/${encodeURIComponent(String(u.login))}` };
    },
  },
  youtube: {
    type: 'oauth2',
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.force-ssl',
    pkce: true,
    basicAuth: false,
    extras: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' },
    clientId: (env) => env.GOOGLE_CLIENT_ID || '238603325169-k1kv9sd18gj09skun2570etpdnnkqj5b.apps.googleusercontent.com',
    clientSecret: (env) => env.GOOGLE_CLIENT_SECRET || '',
    profile: async (accessToken) => {
      const r = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const d = await r.json().catch(() => ({}));
      const ch = d?.items?.[0];
      const handle = ch?.snippet?.customUrl || ch?.snippet?.title || ch?.id;
      if (!handle) throw new Error('perfil_youtube');
      const clean = String(handle).replace(/^@/, '');
      return { handle: `@${clean}`, profileUrl: `https://www.youtube.com/@${encodeURIComponent(clean)}`, channelId: ch?.id || null };
    },
  },
};

function hasYouTubeBridge(env) {
  return Boolean(env.INT_SERVICE && env.TRACK_INT_BRIDGE_SECRET);
}

async function exchangeYouTubeTokenViaBridge(env, payload) {
  const r = await env.INT_SERVICE.fetch('https://int.vants.cc/youtube/internal/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-vants-bridge': env.TRACK_INT_BRIDGE_SECRET,
    },
    body: JSON.stringify(payload),
  });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data: d };
}

function buildLinkerStatus(env, origin) {
  const out = {
    discord: {
      ready: Boolean((env.DISCORD_CLIENT_ID || '1564805627979632730') && env.DISCORD_CLIENT_SECRET),
      redirectUri: `${origin}/api/auth/discord/callback`,
    },
  };
  for (const [k, cfg] of Object.entries(NATIVE_OAUTH_PROVIDERS)) {
    const useYtBridge = k === 'youtube' && !cfg.clientSecret(env) && hasYouTubeBridge(env);
    const ready = cfg.type === 'openid'
      ? true
      : Boolean(cfg.clientId(env) && (cfg.clientSecret(env) || useYtBridge));
    out[k] = {
      ready,
      type: cfg.type,
      clientId: cfg.type === 'oauth2' ? (cfg.clientId(env) || null) : null,
      redirectUri: useYtBridge ? 'https://int.vants.cc/youtube/callback' : `${origin}/api/link/${k}/callback`,
      via: useYtBridge ? 'vants-integraciones' : undefined,
    };
  }
  return out;
}

async function pkceChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return b64uEncode(new Uint8Array(digest));
}

async function saveVerifiedAccount(env, discordId, platform, handle, profileUrl, source) {
  if (!env.DB) return;
  await ensureSocialTable(env.DB);
  await env.DB.prepare(
    `INSERT INTO track_social_links (discord_id, platform, handle, profile_url, verified, source, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, datetime('now'))
     ON CONFLICT(discord_id, platform) DO UPDATE SET
       handle = excluded.handle,
       profile_url = excluded.profile_url,
       verified = 1,
       source = excluded.source,
       updated_at = datetime('now')`
  ).bind(String(discordId), platform, handle, profileUrl, source).run();
}

function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderEpicContinuationPage({ continuationUrl, signedToken, origin, actionLabel, notice }) {
  const act = escHtml(actionLabel || 'SCOPE_CONSENT');
  const noticeHtml = notice ? `<div class="aviso">${escHtml(notice)}</div>` : '';
  const step2 = signedToken
    ? `<form method="POST" action="/api/link/epic/continue" style="margin:0">
        <input type="hidden" name="token" value="${escHtml(signedToken)}">
        <button type="submit" class="btn btn-primary">2. Ya acepté en Epic · Completar vinculación</button>
      </form>`
    : `<a class="btn btn-primary" href="${escHtml(origin)}/api/link/epic/start">2. Ya acepté en Epic · Reintentar vinculación</a>`;
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Confirmar vinculación con Epic Games · VANTS TRACK</title>
<style>
  :root{color-scheme:dark}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0b0e;color:#f3f4f6;font-family:Inter,system-ui,-apple-system,sans-serif;padding:24px}
  .card{width:100%;max-width:460px;background:#12141a;border:1px solid #242834;border-radius:16px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
  .tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#a5b4fc;background:rgba(99,102,241,.14);border:1px solid rgba(99,102,241,.3);padding:4px 10px;border-radius:999px;margin-bottom:14px}
  h1{margin:0 0 10px;font-size:21px;line-height:1.25}
  p{margin:0 0 18px;font-size:14px;line-height:1.55;color:#9ca3af}
  .steps{display:grid;gap:10px;margin:18px 0}
  .btn{display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;font:600 14px/1.2 inherit;padding:13px 16px;border-radius:10px;border:1px solid transparent;cursor:pointer}
  .btn:hover{opacity:.92}
  .btn-epic{background:#1f232e;color:#fff;border-color:#343a4c}
  .btn-primary{background:#5865f2;color:#fff}
  .aviso{background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);color:#fcd34d;border-radius:10px;padding:12px 14px;font-size:13px;line-height:1.45;margin-bottom:16px}
  .foot{margin-top:16px;text-align:center}
  .foot a{color:#9ca3af;font-size:13px;text-decoration:none}
  .foot a:hover{color:#fff}
</style>
</head>
<body>
  <main class="card">
    <div class="tag">Epic Games · ${act}</div>
    <h1>Confirma los permisos en Epic Games</h1>
    <p>Epic solicita una confirmación adicional antes de entregar tu cuenta a VANTS TRACK. Como la página de Epic termina en <strong>activate/complete</strong> sin redirigir de vuelta, mantén esta pestaña abierta:</p>
    ${noticeHtml}
    <div class="steps">
      <a class="btn btn-epic" href="${escHtml(continuationUrl)}" target="_blank" rel="noopener noreferrer">1. Abrir confirmación en Epic Games ↗</a>
      ${step2}
    </div>
    <div class="foot"><a href="${escHtml(origin)}/#perfil/cuentas">Cancelar y volver a VANTS TRACK</a></div>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleNativeLinker(request, env, url, provider, action) {
  const cfg = NATIVE_OAUTH_PROVIDERS[provider];
  if (!cfg) return Response.redirect(`${url.origin}/?link_err=unsupported#perfil/cuentas`, 302);
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const sess = await verifySession(cookies[SESSION_COOKIE], env);
  const redirectUri = `${url.origin}/api/link/${provider}/callback`;
  const effectiveScope = provider === 'epic' ? (env.EPIC_SCOPE || cfg.scope).trim() : cfg.scope;

  // EPIC CONTINUATION_TOKEN BRIDGE (POST /api/link/epic/continue)
  if (provider === 'epic' && action === 'continue') {
    if (request.method !== 'POST') {
      return Response.redirect(`${url.origin}/#perfil/cuentas`, 302);
    }
    const fd = await request.formData().catch(() => null);
    const rawTok = fd ? fd.get('token') : null;
    const cont = await verifySession(typeof rawTok === 'string' ? rawTok : '', env);
    if (!cont || cont.provider !== 'epic_cont' || !cont.id || !cont.c) {
      return Response.redirect(`${url.origin}/?link_err=epic_state#perfil/cuentas`, 302);
    }
    const cid = cfg.clientId(env);
    const csec = cfg.clientSecret(env);
    if (!cid || !csec) {
      return Response.redirect(`${url.origin}/?link_setup=epic#perfil/cuentas`, 302);
    }
    const body = new URLSearchParams({
      grant_type: 'continuation_token',
      continuation_token: cont.c,
      scope: effectiveScope,
    });
    const tokRes = await fetch(cfg.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
        Authorization: 'Basic ' + btoa(`${cid}:${csec}`),
      },
      body: body.toString(),
    });
    const tok = await tokRes.json().catch(() => ({}));
    if (tokRes.ok && tok.access_token) {
      const prof = await cfg.profile(tok.access_token, tok, env);
      await saveVerifiedAccount(env, cont.id, 'epic', prof.handle, prof.profileUrl, 'epic_oauth');
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${url.origin}/?linked=epic#perfil/cuentas`,
          'Set-Cookie': cookieStr(LINK_STATE_COOKIE, '', 0),
          'Cache-Control': 'no-store',
        },
      });
    }
    console.warn(JSON.stringify({
      tipo: 'epic_continuation_retry',
      status: tokRes.status,
      error: tok.errorCode || tok.error || null,
      correctiveAction: tok.correctiveAction || null,
      hasContinuation: Boolean(tok.continuation),
      hasContinuationUrl: Boolean(tok.continuationUrl),
      desc: tok.errorDescription || tok.errorMessage || null,
      scope: effectiveScope,
    }));
    const nextUrl = (typeof tok.continuationUrl === 'string' && /^https:\/\/(www\.)?epicgames\.com\//i.test(tok.continuationUrl))
      ? tok.continuationUrl
      : cont.u;
    const nextCont = tok.continuation || cont.c;
    const nextAct = tok.correctiveAction || cont.a || 'SCOPE_CONSENT';
    if (typeof nextUrl === 'string' && /^https:\/\/(www\.)?epicgames\.com\//i.test(nextUrl)) {
      const signedToken = await signSession({
        id: cont.id,
        provider: 'epic_cont',
        c: nextCont,
        u: nextUrl,
        a: nextAct,
        exp: Date.now() + 600_000,
      }, env);
      const detail = tok.errorDescription || tok.errorMessage || tok.correctiveAction || 'Aún falta confirmar los permisos en Epic.';
      return renderEpicContinuationPage({
        continuationUrl: nextUrl,
        signedToken,
        origin: url.origin,
        actionLabel: nextAct,
        notice: `Epic aún no confirmó el acceso (${detail}). Abre el Paso 1, acepta los permisos hasta ver la confirmación de Epic y vuelve a pulsar el Paso 2.`,
      });
    }
    const codeErr = String(tok.errorCode || tok.error || tokRes.status).split('.').pop();
    return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent('epic_' + codeErr)}#perfil/cuentas`, 302);
  }

  if (action === 'start') {
    if (!sess) {
      return Response.redirect(`${url.origin}/api/auth/discord/login`, 302);
    }

    // Steam OpenID 2.0 (works 100% natively with ZERO client secret!)
    if (provider === 'steam') {
      const nonce = randomHex(16);
      const stateCookieVal = await signSession({ id: sess.id, provider: 'steam', nonce, exp: Date.now() + 600_000 }, env);
      const steamUrl = new URL('https://steamcommunity.com/openid/login');
      steamUrl.searchParams.set('openid.ns', 'http://specs.openid.net/auth/2.0');
      steamUrl.searchParams.set('openid.mode', 'checkid_setup');
      steamUrl.searchParams.set('openid.return_to', `${redirectUri}?nonce=${encodeURIComponent(nonce)}`);
      steamUrl.searchParams.set('openid.realm', url.origin);
      steamUrl.searchParams.set('openid.identity', 'http://specs.openid.net/auth/2.0/identifier_select');
      steamUrl.searchParams.set('openid.claimed_id', 'http://specs.openid.net/auth/2.0/identifier_select');
      return new Response(null, {
        status: 302,
        headers: {
          Location: steamUrl.toString(),
          'Set-Cookie': cookieStr(LINK_STATE_COOKIE, stateCookieVal, 600),
          'Cache-Control': 'no-store',
        },
      });
    }

    const cid = cfg.clientId(env);
    const csec = cfg.clientSecret(env);
    const useYtBridge = provider === 'youtube' && !csec && hasYouTubeBridge(env);
    if (!cid || (!csec && !useYtBridge)) {
      return Response.redirect(`${url.origin}/?link_setup=${encodeURIComponent(provider)}#perfil/cuentas`, 302);
    }

    const nonce = useYtBridge ? `vt_${randomHex(16)}` : randomHex(16);
    const effectiveRedirect = useYtBridge ? 'https://int.vants.cc/youtube/callback' : redirectUri;
    const verifier = cfg.pkce ? randomHex(32) : null;
    const stateCookieVal = await signSession({ id: sess.id, provider, nonce, verifier, redirectUri: effectiveRedirect, exp: Date.now() + 600_000 }, env);

    const authUrl = new URL(cfg.authorize);
    authUrl.searchParams.set('client_id', cid);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('redirect_uri', effectiveRedirect);
    authUrl.searchParams.set('scope', effectiveScope);
    authUrl.searchParams.set('state', nonce);
    if (verifier) {
      authUrl.searchParams.set('code_challenge', await pkceChallenge(verifier));
      authUrl.searchParams.set('code_challenge_method', 'S256');
    }
    if (cfg.extras) {
      for (const [ek, ev] of Object.entries(cfg.extras)) authUrl.searchParams.set(ek, ev);
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: authUrl.toString(),
        'Set-Cookie': cookieStr(LINK_STATE_COOKIE, stateCookieVal, 600),
        'Cache-Control': 'no-store',
      },
    });
  }

  // CALLBACK
  const st = await verifySession(cookies[LINK_STATE_COOKIE], env);
  if (!sess || !st || st.id !== sess.id || st.provider !== provider) {
    return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent(provider + '_state')}#perfil/cuentas`, 302);
  }

  // Steam OpenID 2.0 Verification
  if (provider === 'steam') {
    if (url.searchParams.get('nonce') !== st.nonce) {
      return Response.redirect(`${url.origin}/?link_err=steam_nonce#perfil/cuentas`, 302);
    }
    const verifyParams = new URLSearchParams();
    for (const [k, v] of url.searchParams.entries()) {
      if (k.startsWith('openid.')) verifyParams.set(k, v);
    }
    verifyParams.set('openid.mode', 'check_authentication');
    const vRes = await fetch('https://steamcommunity.com/openid/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verifyParams.toString(),
    });
    const vTxt = await vRes.text();
    const claimed = url.searchParams.get('openid.claimed_id') || '';
    const m = claimed.match(/\/openid\/id\/(\d{17})$/);
    if (!vTxt.includes('is_valid:true') || !m) {
      return Response.redirect(`${url.origin}/?link_err=steam_invalid#perfil/cuentas`, 302);
    }
    const steamId = m[1];
    await saveVerifiedAccount(env, sess.id, 'steam', steamId, `https://steamcommunity.com/profiles/${steamId}`, 'steam_openid');
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${url.origin}/?linked=steam#perfil/cuentas`,
        'Set-Cookie': cookieStr(LINK_STATE_COOKIE, '', 0),
        'Cache-Control': 'no-store',
      },
    });
  }

  // Standard OAuth2 / OAuth 2.1 PKCE Callback
  const errParam = url.searchParams.get('error');
  if (errParam) {
    return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent(provider + '_' + errParam)}#perfil/cuentas`, 302);
  }
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  if (!code || !returnedState || returnedState !== st.nonce) {
    return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent(provider + '_state')}#perfil/cuentas`, 302);
  }

  const cid = cfg.clientId(env);
  const csec = cfg.clientSecret(env);
  const useYtBridge = provider === 'youtube' && !csec && hasYouTubeBridge(env);
  if (!cid || (!csec && !useYtBridge)) {
    return Response.redirect(`${url.origin}/?link_setup=${encodeURIComponent(provider)}#perfil/cuentas`, 302);
  }

  try {
    let tokResOk = false;
    let tokStatus = 500;
    let tok = {};

    if (useYtBridge) {
      const br = await exchangeYouTubeTokenViaBridge(env, {
        grant_type: 'authorization_code',
        code,
        redirect_uri: st.redirectUri || 'https://int.vants.cc/youtube/callback',
        code_verifier: st.verifier || undefined,
      });
      tokResOk = br.ok;
      tokStatus = br.status;
      tok = br.data || {};
    } else {
      const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: st.redirectUri || redirectUri,
      });
      if (cfg.sendScopeInToken && effectiveScope) {
        body.set('scope', effectiveScope);
      }
      const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      };
      if (cfg.basicAuth) {
        // RFC 6749 §2.3: use HTTP Basic ONLY (never duplicate client_id/client_secret in body)
        headers.Authorization = 'Basic ' + btoa(`${cid}:${csec}`);
      } else {
        body.set('client_id', cid);
        body.set('client_secret', csec);
      }
      if (st.verifier) body.set('code_verifier', st.verifier);

      const tokRes = await fetch(cfg.token, { method: 'POST', headers, body: body.toString() });
      tokResOk = tokRes.ok;
      tokStatus = tokRes.status;
      tok = await tokRes.json().catch(() => ({}));
    }

    if (!tokResOk || !tok.access_token) {
      console.error(JSON.stringify({
        tipo: 'oauth_token_err',
        provider,
        status: tokStatus,
        error: tok.errorCode || tok.error || null,
        correctiveAction: tok.correctiveAction || null,
        hasContinuation: Boolean(tok.continuation),
        hasContinuationUrl: Boolean(tok.continuationUrl),
        scope: effectiveScope,
        desc: tok.errorDescription || tok.errorMessage || null,
      }));
      if (provider === 'epic' && typeof tok.continuationUrl === 'string' && /^https:\/\/(www\.)?epicgames\.com\//i.test(tok.continuationUrl)) {
        const signedToken = tok.continuation
          ? await signSession({
              id: sess.id,
              provider: 'epic_cont',
              c: tok.continuation,
              u: tok.continuationUrl,
              a: tok.correctiveAction || 'SCOPE_CONSENT',
              exp: Date.now() + 600_000,
            }, env)
          : null;
        return renderEpicContinuationPage({
          continuationUrl: tok.continuationUrl,
          signedToken,
          origin: url.origin,
          actionLabel: tok.correctiveAction,
        });
      }
      const codeErr = String(tok.errorCode || tok.error || tokStatus).split('.').pop();
      return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent(provider + '_' + codeErr)}#perfil/cuentas`, 302);
    }

    const prof = await cfg.profile(tok.access_token, tok, env);
    await saveVerifiedAccount(env, sess.id, provider, prof.handle, prof.profileUrl, `${provider}_oauth`);
    if (provider === 'youtube' && tok.refresh_token) {
      await saveYouTubeOAuth(env, sess.id, {
        channelId: prof.channelId || '',
        channelHandle: prof.handle || '',
        refreshToken: tok.refresh_token,
        scope: tok.scope || '',
      }).catch(() => {});
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: `${url.origin}/?linked=${encodeURIComponent(provider)}#${provider === 'youtube' ? 'youtube' : 'perfil/cuentas'}`,
        'Set-Cookie': cookieStr(LINK_STATE_COOKIE, '', 0),
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    return Response.redirect(`${url.origin}/?link_err=${encodeURIComponent(provider + '_error')}#perfil/cuentas`, 302);
  }
}


// ---------- Live YouTube Data API v3 Hub (Server-Side Proxy + Edge Cache) ----------
const YT_CACHE = new Map();
const YT_CACHE_TTL_MS = 5 * 60_000;
const YT_DEFAULT_HANDLE = 'feispla';

function parseIsoDuration(iso) {
  const m = String(iso || '').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!m) return { sec: 0, label: '' };
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const s = Number(m[3] || 0);
  const sec = h * 3600 + min * 60 + s;
  const pad = (n) => String(n).padStart(2, '0');
  const label = h > 0 ? `${h}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
  return { sec, label };
}

function normalizeYouTubeQuery(raw) {
  let clean = String(raw || '').trim();
  if (!clean) return { type: 'handle', value: YT_DEFAULT_HANDLE };
  // Accept full YouTube URLs like https://www.youtube.com/@feispla or /channel/UC...
  if (/^https?:\/\//i.test(clean)) {
    try {
      const u = new URL(clean);
      const parts = u.pathname.split('/').filter(Boolean);
      const chIdx = parts.indexOf('channel');
      if (chIdx >= 0 && parts[chIdx + 1]) clean = parts[chIdx + 1];
      else if (parts[0] && parts[0].startsWith('@')) clean = parts[0];
      else if (parts[0]) clean = parts[0];
    } catch {}
  }
  if (/^UC[\w-]{20,30}$/.test(clean)) return { type: 'id', value: clean };
  const handle = clean.replace(/^@+/, '').trim();
  if (/^[a-zA-Z0-9._-]{2,40}$/.test(handle)) return { type: 'handle', value: handle };
  return { type: 'search', value: clean.slice(0, 80) };
}

async function loadCommunityYouTubeChannels(env) {
  const list = [{ handle: '@feispla', label: 'FEIS VI · Oficial', official: true }];
  const seen = new Set(['feispla']);
  if (!env.DB) return list;
  try {
    await ensureSocialTable(env.DB);
    const [r1, r2] = await Promise.all([
      env.DB.prepare("SELECT handle FROM track_social_links WHERE platform = 'youtube' ORDER BY updated_at DESC LIMIT 12").all().catch(() => ({ results: [] })),
      env.DB.prepare("SELECT handle FROM vants_links WHERE platform = 'youtube' LIMIT 12").all().catch(() => ({ results: [] })),
    ]);
    for (const row of [...(r1.results || []), ...(r2.results || [])]) {
      const raw = String(row.handle || '').trim();
      const norm = raw.replace(/^@+/, '').toLowerCase();
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      list.push({ handle: raw.startsWith('@') ? raw : `@${raw}`, label: raw.startsWith('@') ? raw : `@${raw}`, official: false });
    }
  } catch {}
  return list;
}

async function handleYouTubeChannel(env, url) {
  const apiKey = env.YOUTUBE_API_KEY || '';
  if (!apiKey) {
    return json({ ok: false, error: 'YOUTUBE_API_KEY no configurada en el servidor.' }, 503);
  }
  const rawInput = url.searchParams.get('id') || url.searchParams.get('handle') || url.searchParams.get('q') || YT_DEFAULT_HANDLE;
  const query = normalizeYouTubeQuery(rawInput);
  const cacheKey = `${query.type}:${query.value.toLowerCase()}`;
  const force = url.searchParams.get('fresh') === '1';

  const cached = !force ? YT_CACHE.get(cacheKey) : null;
  if (cached && (Date.now() - cached.at) < YT_CACHE_TTL_MS) {
    return new Response(JSON.stringify(cached.payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=180' },
    });
  }

  try {
    const YT_BASE = 'https://www.googleapis.com/youtube/v3';
    let chItem = null;

    if (query.type === 'id') {
      const r = await fetch(`${YT_BASE}/channels?part=snippet,statistics,contentDetails,brandingSettings&id=${encodeURIComponent(query.value)}&key=${encodeURIComponent(apiKey)}`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error?.message || `youtube_${r.status}`);
      chItem = d.items?.[0] || null;
    } else if (query.type === 'handle') {
      const r = await fetch(`${YT_BASE}/channels?part=snippet,statistics,contentDetails,brandingSettings&forHandle=${encodeURIComponent(query.value)}&key=${encodeURIComponent(apiKey)}`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error?.message || `youtube_${r.status}`);
      chItem = d.items?.[0] || null;
    }

    // Fallback to channel search if handle wasn't an exact match
    if (!chItem) {
      const sRes = await fetch(`${YT_BASE}/search?part=snippet&type=channel&maxResults=1&q=${encodeURIComponent(query.value)}&key=${encodeURIComponent(apiKey)}`);
      const sData = await sRes.json().catch(() => ({}));
      if (!sRes.ok) throw new Error(sData?.error?.message || `youtube_search_${sRes.status}`);
      const foundId = sData.items?.[0]?.id?.channelId || sData.items?.[0]?.snippet?.channelId;
      if (foundId) {
        const cRes = await fetch(`${YT_BASE}/channels?part=snippet,statistics,contentDetails,brandingSettings&id=${encodeURIComponent(foundId)}&key=${encodeURIComponent(apiKey)}`);
        const cData = await cRes.json().catch(() => ({}));
        if (cRes.ok) chItem = cData.items?.[0] || null;
      }
    }

    const communityChannels = await loadCommunityYouTubeChannels(env);

    if (!chItem) {
      return json({
        ok: false,
        error: `No se encontró el canal "${rawInput}" en YouTube.`,
        communityChannels,
      }, 404);
    }

    const sn = chItem.snippet || {};
    const st = chItem.statistics || {};
    const uploadsId = chItem.contentDetails?.relatedPlaylists?.uploads || '';
    const bannerRaw = chItem.brandingSettings?.image?.bannerExternalUrl || '';
    const channel = {
      id: chItem.id,
      title: sn.title || query.value,
      handle: sn.customUrl || `@${query.value}`,
      description: sn.description || '',
      country: sn.country || '',
      publishedAt: sn.publishedAt || null,
      avatar: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || sn.thumbnails?.default?.url || '',
      banner: bannerRaw ? `${bannerRaw}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj` : '',
      url: sn.customUrl ? `https://www.youtube.com/${sn.customUrl}` : `https://www.youtube.com/channel/${chItem.id}`,
      subscribers: Number(st.subscriberCount || 0),
      hiddenSubscribers: Boolean(st.hiddenSubscriberCount),
      views: Number(st.viewCount || 0),
      videoCount: Number(st.videoCount || 0),
    };

    let videos = [];
    if (uploadsId) {
      const pRes = await fetch(`${YT_BASE}/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=18&key=${encodeURIComponent(apiKey)}`);
      const pData = await pRes.json().catch(() => ({}));
      const items = Array.isArray(pData.items) ? pData.items : [];
      const ids = items.map((it) => it.contentDetails?.videoId || it.snippet?.resourceId?.videoId).filter(Boolean);

      const detailsById = new Map();
      if (ids.length) {
        const vRes = await fetch(`${YT_BASE}/videos?part=statistics,contentDetails,snippet&id=${encodeURIComponent(ids.join(','))}&key=${encodeURIComponent(apiKey)}`);
        const vData = await vRes.json().catch(() => ({}));
        for (const v of (vData.items || [])) detailsById.set(v.id, v);
      }

      videos = items.map((it) => {
        const vid = it.contentDetails?.videoId || it.snippet?.resourceId?.videoId;
        if (!vid) return null;
        const det = detailsById.get(vid);
        const vsn = det?.snippet || it.snippet || {};
        const vst = det?.statistics || {};
        const dur = parseIsoDuration(det?.contentDetails?.duration);
        const title = vsn.title || 'Sin título';
        const desc = vsn.description || '';
        const isShort = (dur.sec > 0 && dur.sec <= 62) || /#shorts?\b/i.test(`${title} ${desc}`);
        const thumbs = vsn.thumbnails || it.snippet?.thumbnails || {};
        return {
          id: vid,
          title,
          description: desc.slice(0, 600),
          publishedAt: it.contentDetails?.videoPublishedAt || vsn.publishedAt || null,
          thumb: thumbs.maxres?.url || thumbs.standard?.url || thumbs.high?.url || thumbs.medium?.url || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          duration: dur.label,
          durationSec: dur.sec,
          isShort,
          views: Number(vst.viewCount || 0),
          likes: Number(vst.likeCount || 0),
          comments: Number(vst.commentCount || 0),
          url: isShort ? `https://www.youtube.com/shorts/${vid}` : `https://www.youtube.com/watch?v=${vid}`,
        };
      }).filter(Boolean);
    }

    const allFetched = videos;
    const longVideos = allFetched.filter((v) => !v.isShort);
    const shortsCount = allFetched.length - longVideos.length;
    const lastPublishedAt = allFetched[0]?.publishedAt || null;

    const payload = {
      ok: true,
      fetchedAt: new Date().toISOString(),
      channel,
      videos: longVideos,
      shortsCount,
      lastPublishedAt,
      communityChannels,
    };

    if (YT_CACHE.size > 60) YT_CACHE.clear();
    YT_CACHE.set(cacheKey, { at: Date.now(), payload });

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=180' },
    });
  } catch (err) {
    return json({ ok: false, error: String(err?.message || err) }, 502);
  }
}

// ---------- YouTube OAuth Encrypted Token Store + Auto-Upload & Subscribe APIs ----------
async function ytAesKey(env) {
  const seed = String(env.SESSION_SECRET || env.GOOGLE_CLIENT_SECRET || '');
  if (!seed) throw new Error('sin_clave_cifrado');
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vt-yt-aes:' + seed));
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function ytEncrypt(env, plain) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ytAesKey(env), new TextEncoder().encode(plain)));
  return `${b64uEncode(iv)}.${b64uEncode(ct)}`;
}

async function ytDecrypt(env, cipher) {
  const [ivS, ctS] = String(cipher || '').split('.');
  if (!ivS || !ctS) throw new Error('token_invalido');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64uDecode(ivS) }, await ytAesKey(env), b64uDecode(ctS));
  return new TextDecoder().decode(pt);
}

async function ensureYouTubeOAuthTable(db) {
  if (!db) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS track_youtube_oauth (
      discord_id TEXT PRIMARY KEY,
      channel_id TEXT,
      channel_handle TEXT,
      refresh_enc TEXT,
      scope TEXT,
      auto_upload INTEGER DEFAULT 1,
      default_privacy TEXT DEFAULT 'unlisted',
      default_format TEXT DEFAULT 'short',
      updated_at TEXT DEFAULT (datetime('now'))
    )`
  ).run().catch(() => {});
}

async function saveYouTubeOAuth(env, discordId, { channelId, channelHandle, refreshToken, scope }) {
  if (!env.DB) return;
  await ensureYouTubeOAuthTable(env.DB);
  const encTok = await ytEncrypt(env, refreshToken);
  await env.DB.prepare(
    `INSERT INTO track_youtube_oauth (discord_id, channel_id, channel_handle, refresh_enc, scope, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(discord_id) DO UPDATE SET
       channel_id = excluded.channel_id,
       channel_handle = excluded.channel_handle,
       refresh_enc = excluded.refresh_enc,
       scope = excluded.scope,
       updated_at = datetime('now')`
  ).bind(String(discordId), channelId, channelHandle, encTok, scope).run();
}

async function getYouTubeAccessToken(env, discordId) {
  const cid = env.GOOGLE_CLIENT_ID || '238603325169-k1kv9sd18gj09skun2570etpdnnkqj5b.apps.googleusercontent.com';
  const csec = env.GOOGLE_CLIENT_SECRET || '';
  const useBridge = !csec && hasYouTubeBridge(env);
  if (!cid || (!csec && !useBridge)) throw new Error('falta_google_client_secret');
  if (!env.DB) throw new Error('db_no_disponible');
  await ensureYouTubeOAuthTable(env.DB);
  const row = await env.DB.prepare('SELECT refresh_enc, scope FROM track_youtube_oauth WHERE discord_id = ?').bind(String(discordId)).first();
  if (!row?.refresh_enc) throw new Error('youtube_no_conectado');
  const rt = await ytDecrypt(env, row.refresh_enc);
  let ok = false;
  let status = 500;
  let d = {};
  if (useBridge) {
    const br = await exchangeYouTubeTokenViaBridge(env, { grant_type: 'refresh_token', refresh_token: rt });
    ok = br.ok;
    status = br.status;
    d = br.data || {};
  } else {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: cid,
        client_secret: csec,
        grant_type: 'refresh_token',
        refresh_token: rt,
      }).toString(),
    });
    ok = r.ok;
    status = r.status;
    d = await r.json().catch(() => ({}));
  }
  if (!ok || !d.access_token) throw new Error(d.error === 'invalid_grant' ? 'youtube_reconectar' : `google_token_${status}`);
  return { accessToken: d.access_token, scope: row.scope || '' };
}

async function handleYouTubeAutoConfig(request, env) {
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const sess = await verifySession(cookies[SESSION_COOKIE], env);
  const oauthConfigured = Boolean(
    (env.GOOGLE_CLIENT_ID || '238603325169-k1kv9sd18gj09skun2570etpdnnkqj5b.apps.googleusercontent.com') &&
    (env.GOOGLE_CLIENT_SECRET || hasYouTubeBridge(env))
  );

  if (request.method === 'GET') {
    if (!sess || !env.DB) {
      return jsonNoStore({
        ok: true,
        authenticated: Boolean(sess),
        oauthConfigured,
        connected: false,
        autoUpload: true,
        privacy: 'unlisted',
        format: 'short',
        channelHandle: null,
      });
    }
    await ensureYouTubeOAuthTable(env.DB);
    const row = await env.DB.prepare(
      'SELECT channel_id, channel_handle, refresh_enc, scope, auto_upload, default_privacy, default_format FROM track_youtube_oauth WHERE discord_id = ?'
    ).bind(String(sess.id)).first().catch(() => null);
    return jsonNoStore({
      ok: true,
      authenticated: true,
      oauthConfigured,
      connected: Boolean(row?.refresh_enc),
      canUpload: Boolean(row?.refresh_enc && String(row?.scope || '').includes('youtube.upload')),
      canSubscribe: Boolean(row?.refresh_enc && String(row?.scope || '').includes('youtube.force-ssl')),
      channelId: row?.channel_id || null,
      channelHandle: row?.channel_handle || null,
      autoUpload: row ? Boolean(row.auto_upload) : true,
      privacy: row?.default_privacy || 'unlisted',
      format: row?.default_format || 'short',
    });
  }

  if (!sess) return jsonNoStore({ ok: false, error: 'Inicia sesión con Discord primero.' }, 401);
  if (!env.DB) return jsonNoStore({ ok: false, error: 'Base D1 no disponible.' }, 500);
  const body = await request.json().catch(() => ({}));
  const autoUpload = body.autoUpload === false ? 0 : 1;
  const privacy = ['public', 'unlisted', 'private'].includes(body.privacy) ? body.privacy : 'unlisted';
  const format = ['short', 'long'].includes(body.format) ? body.format : 'short';
  await ensureYouTubeOAuthTable(env.DB);
  await env.DB.prepare(
    `INSERT INTO track_youtube_oauth (discord_id, auto_upload, default_privacy, default_format, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(discord_id) DO UPDATE SET
       auto_upload = excluded.auto_upload,
       default_privacy = excluded.default_privacy,
       default_format = excluded.default_format,
       updated_at = datetime('now')`
  ).bind(String(sess.id), autoUpload, privacy, format).run();
  return jsonNoStore({ ok: true, autoUpload: Boolean(autoUpload), privacy, format });
}

async function handleYouTubeSubscribe(request, env) {
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const sess = await verifySession(cookies[SESSION_COOKIE], env);
  if (!sess) return jsonNoStore({ ok: false, error: 'Inicia sesión con Discord y conecta tu YouTube para suscribirte desde la web.' }, 401);
  const body = await request.json().catch(() => ({}));
  const channelId = String(body.channelId || '').trim();
  if (!/^UC[\w-]{20,30}$/.test(channelId)) return jsonNoStore({ ok: false, error: 'Canal de YouTube inválido.' }, 400);
  try {
    const { accessToken } = await getYouTubeAccessToken(env, sess.id);
    const r = await fetch('https://www.googleapis.com/youtube/v3/subscriptions?part=snippet', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        snippet: {
          resourceId: { kind: 'youtube#channel', channelId },
        },
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) return jsonNoStore({ ok: true, subscribed: true, already: false });
    const reason = d?.error?.errors?.[0]?.reason || '';
    if (reason === 'subscriptionDuplicate') return jsonNoStore({ ok: true, subscribed: true, already: true });
    return jsonNoStore({ ok: false, error: d?.error?.message || `youtube_sub_${r.status}` }, r.status);
  } catch (err) {
    return jsonNoStore({ ok: false, error: String(err?.message || err) }, 400);
  }
}

async function handleYouTubeUpload(request, env) {
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const sess = await verifySession(cookies[SESSION_COOKIE], env);
  if (!sess) return jsonNoStore({ ok: false, error: 'Inicia sesión con Discord primero.' }, 401);
  try {
    const { accessToken } = await getYouTubeAccessToken(env, sess.id);
    const fd = await request.formData();
    const file = fd.get('video');
    if (!file || typeof file === 'string') return jsonNoStore({ ok: false, error: 'Selecciona un archivo de video (MP4 o WebM).' }, 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!bytes.length || bytes.length > 80 * 1024 * 1024) {
      return jsonNoStore({ ok: false, error: 'El clip debe pesar entre 1 KB y 80 MB.' }, 400);
    }
    const format = String(fd.get('format') || 'short') === 'long' ? 'long' : 'short';
    const privacy = ['public', 'unlisted', 'private'].includes(String(fd.get('privacy') || '')) ? String(fd.get('privacy')) : 'unlisted';
    const game = String(fd.get('game') || 'VALORANT').trim().slice(0, 40);
    const rawTitle = String(fd.get('title') || `Clip de ${game} · VANTS`).replace(/[<>]/g, '').trim().slice(0, 95);
    const rawDesc = String(fd.get('description') || `Clip capturado con VANTS TRACK · ${game}\nhttps://track.vants.cc`).replace(/[<>]/g, '').trim();
    const description = format === 'short' && !/#shorts/i.test(rawDesc) ? `${rawDesc}\n#Shorts` : rawDesc;
    const mime = file.type || 'video/mp4';

    const initRes = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': mime,
        'X-Upload-Content-Length': String(bytes.length),
      },
      body: JSON.stringify({
        snippet: {
          title: rawTitle,
          description,
          tags: [game, 'VANTS', 'VANTS TRACK', 'clips', 'gaming'],
          categoryId: '20',
          defaultLanguage: 'es',
        },
        status: {
          privacyStatus: privacy,
          selfDeclaredMadeForKids: false,
        },
      }),
    });
    if (!initRes.ok) {
      const errD = await initRes.json().catch(() => ({}));
      return jsonNoStore({ ok: false, error: errD?.error?.message || `youtube_init_${initRes.status}` }, initRes.status);
    }
    const uploadUrl = initRes.headers.get('location');
    if (!uploadUrl || !uploadUrl.startsWith('https://www.googleapis.com/upload/youtube/')) {
      return jsonNoStore({ ok: false, error: 'No se recibió la URL de subida de YouTube.' }, 502);
    }
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': mime, 'Content-Length': String(bytes.length) },
      body: bytes,
    });
    const vid = await putRes.json().catch(() => ({}));
    if (!putRes.ok || !vid.id) {
      return jsonNoStore({ ok: false, error: vid?.error?.message || `youtube_upload_${putRes.status}` }, putRes.status);
    }
    return jsonNoStore({
      ok: true,
      videoId: vid.id,
      url: format === 'short' ? `https://www.youtube.com/shorts/${vid.id}` : `https://youtu.be/${vid.id}`,
      privacy,
    });
  } catch (err) {
    return jsonNoStore({ ok: false, error: String(err?.message || err) }, 400);
  }
}
