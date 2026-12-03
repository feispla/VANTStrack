// VANTS TRACK — Cloudflare Worker (Static Assets + Live Discord Members & ValoTracker API)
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
  { tier: 27, name: 'Radiante', color: '#ffffaa' },
  { tier: 24, name: 'Inmortal', color: '#bb3d65' },
  { tier: 21, name: 'Ascendente', color: '#6ae2af' },
  { tier: 18, name: 'Diamante', color: '#b489c4' },
  { tier: 15, name: 'Platino', color: '#59a9b6' },
  { tier: 12, name: 'Oro', color: '#eccf56' },
  { tier: 9,  name: 'Plata', color: '#bbc2c2' },
  { tier: 6,  name: 'Bronce', color: '#a5855d' },
  { tier: 3,  name: 'Hierro', color: '#868986' },
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Real ValoTracker Ranking + Discord Server Rank Distribution (live directly from D1 vantsbot-db)
    if (url.pathname === '/api/valotracker' && request.method === 'GET') {
      try {
        let distribution = [];
        let jugadores = [];
        let ultima = null;
        let totalDiscord = 0;
        let totalRanked = 0;

        if (env.DB) {
          const [rowsRes, linkedRes, stateRes] = await Promise.all([
            env.DB.prepare(
              'SELECT tier_id, COUNT(*) as n FROM integ_valotracker WHERE fuera = 0 GROUP BY tier_id ORDER BY tier_id DESC'
            ).all().catch(() => ({ results: [] })),
            env.DB.prepare(
              `SELECT v.discord_id, v.tier_id, v.division, v.region, v.visto,
                      l.handle AS discord_handle, l.avatar_url AS discord_avatar,
                      COALESCE(pf.nickname, pl.display_name, l.handle) AS nick
               FROM integ_valotracker v
               INNER JOIN vants_links l ON l.platform = 'discord' AND l.platform_user_id = v.discord_id
               LEFT JOIN perfiles_publicos pf ON pf.auth0_sub = l.auth0_sub
               LEFT JOIN players pl ON pl.id = l.player_id
               WHERE v.fuera = 0 AND v.tier_id IS NOT NULL
               ORDER BY v.tier_id DESC, nick ASC`
            ).all().catch(() => ({ results: [] })),
            env.DB.prepare(
              "SELECT valor FROM integ_estado WHERE clave = 'valotracker_sync' LIMIT 1"
            ).first().catch(() => null),
          ]);

          if (stateRes?.valor) {
            try { ultima = JSON.parse(stateRes.valor); } catch {}
          }

          const rows = rowsRes.results || [];
          const byBase = new Map();
          for (const r of rows) {
            const count = Number(r.n) || 0;
            totalDiscord += count;
            if (r.tier_id != null) {
              totalRanked += count;
              const t = Number(r.tier_id);
              const div = DIVISION_BASE.find((d) => (d.tier === 27 ? t === 27 : t >= d.tier && t < d.tier + 3));
              if (div) byBase.set(div.tier, (byBase.get(div.tier) || 0) + count);
            }
          }
          distribution = DIVISION_BASE
            .filter((d) => (byBase.get(d.tier) || 0) > 0)
            .map((d) => ({
              tier_id: d.tier,
              name: d.name,
              color: d.color,
              icon: `assets/ranks/${d.tier}.png`,
              count: byBase.get(d.tier) || 0,
            }));

          jugadores = (linkedRes.results || []).map((j, idx) => {
            const tid = Number(j.tier_id) || 0;
            const div = DIVISION_BASE.find((d) => (d.tier === 27 ? tid === 27 : tid >= d.tier && tid < d.tier + 3));
            const tierName = j.division ? (TIER_NAMES[tid] || div?.name) : (div?.name || TIER_NAMES[tid] || 'Sin clasificar');
            return {
              pos: idx + 1,
              discord_id: j.discord_id,
              player: j.nick || j.discord_handle || 'Jugador',
              avatar: j.discord_avatar || null,
              tier_id: tid,
              tier: tierName,
              icon: `assets/ranks/${tid}.png`,
              region: j.region ? String(j.region).toUpperCase() : 'LATAM',
              actualizado: j.visto || null,
              fuente: 'ValoTracker',
            };
          });
        }

        return json({
          ok: true,
          fuente: 'valotracker',
          totalDiscord,
          totalRanked,
          ultima,
          distribution,
          jugadores,
        }, 200);
      } catch (err) {
        return json({ ok: false, error: String(err?.message || err) }, 500);
      }
    }

    // 2. Lookup individual Discord ID in D1 integ_valotracker (for 1-click Profile Rank Sync)
    if (url.pathname === '/api/valotracker/lookup' && request.method === 'GET') {
      const discordId = String(url.searchParams.get('discordId') || '').trim();
      if (!/^\d{15,22}$/.test(discordId)) {
        return json({ ok: false, error: 'Ingresa un Discord ID numérico válido (17-20 dígitos).' }, 400);
      }
      if (!env.DB) return json({ ok: false, error: 'Base D1 no conectada' }, 500);

      const row = await env.DB.prepare(
        'SELECT discord_id, tier_id, division, region, fuera, visto FROM integ_valotracker WHERE discord_id = ? LIMIT 1'
      ).bind(discordId).first().catch(() => null);

      if (!row || row.fuera) {
        return json({ ok: false, found: false, error: 'Ese Discord ID no aparece en VANTS Creators todavía. Vincula tu Riot ID con /link en Discord.' }, 404);
      }
      if (row.tier_id == null) {
        return json({ ok: true, found: true, tier_id: 0, tier: 'Sin clasificar', region: row.region ? String(row.region).toUpperCase() : 'LATAM', visto: row.visto, fuente: 'ValoTracker' }, 200);
      }
      const tierId = Number(row.tier_id);
      const baseDiv = DIVISION_BASE.find((d) => (d.tier === 27 ? tierId === 27 : tierId >= d.tier && tierId < d.tier + 3));
      const tierName = row.division ? (TIER_NAMES[tierId] || baseDiv?.name) : (baseDiv?.name || TIER_NAMES[tierId]);
      return json({
        ok: true,
        found: true,
        discord_id: row.discord_id,
        tier_id: tierId,
        division: row.division,
        tier: tierName,
        icon: `assets/ranks/${tierId}.png`,
        region: row.region ? String(row.region).toUpperCase() : 'LATAM',
        visto: row.visto,
        fuente: 'ValoTracker',
      }, 200);
    }

    if (url.pathname === '/api/discord/members' && request.method === 'GET') {
      const guildId = url.searchParams.get('guildId') || env.DISCORD_GUILD_ID || '1546641331927908472';
      if (!/^\d{15,22}$/.test(guildId)) {
        return json({ error: 'Guild ID inválido' }, 400);
      }

      // Always fetch public Widget (gives live online presence & instant invite if enabled)
      let widget = null;
      try {
        const wRes = await fetch(`https://discord.com/api/guilds/${guildId}/widget.json`, {
          cf: { cacheTtl: 30, cacheEverything: true },
        });
        if (wRes.ok) widget = await wRes.json();
      } catch {}

      const onlineById = new Map();
      if (widget?.members) {
        for (const m of widget.members) onlineById.set(String(m.id), m);
      }

      // If DISCORD_BOT_TOKEN secret is configured, fetch ALL real members (online + offline) + guild info + roles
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

          if (!mRes.ok) {
            const errTxt = await mRes.text();
            return json({
              source: 'widget_fallback',
              needsToken: false,
              botError: `Discord API HTTP ${mRes.status}: ${errTxt.slice(0, 200)}`,
              guild: widget ? { id: guildId, name: widget.name, invite: widget.instant_invite || '', onlineCount: widget.presence_count || 0, memberCount: widget.members?.length || 0 } : null,
              members: (widget?.members || []).map(mapWidgetMember),
            }, 200);
          }

          const guild = gRes.ok ? await gRes.json() : null;
          const rawMembers = await mRes.json();
          const rawRoles = rRes.ok ? await rRes.json() : [];

          const roleMap = new Map();
          for (const r of rawRoles) roleMap.set(r.id, r);

          const members = rawMembers
            .filter((m) => m.user && !m.user.bot)
            .map((m) => {
              const u = m.user;
              const live = onlineById.get(String(u.id));
              const avatarUrl = m.avatar
                ? `https://cdn.discordapp.com/guilds/${guildId}/users/${u.id}/avatars/${m.avatar}.png?size=128`
                : u.avatar
                  ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128`
                  : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(u.id) >> 22n) % 6}.png`;

              // Highest colored/named role
              const memberRoles = (m.roles || [])
                .map((rid) => roleMap.get(rid))
                .filter(Boolean)
                .sort((a, b) => (b.position || 0) - (a.position || 0));
              const topRole = memberRoles[0];
              const roleColor = topRole && topRole.color ? '#' + topRole.color.toString(16).padStart(6, '0') : '#5865f2';

              return {
                id: u.id,
                username: u.username,
                displayName: m.nick || u.global_name || u.username,
                avatar: avatarUrl,
                role: topRole?.name || 'Miembro',
                roleColor,
                joinedAt: m.joined_at || null,
                status: live?.status || 'offline',
                online: Boolean(live),
                activity: live?.game?.name || '',
              };
            })
            .sort((a, b) => (b.online - a.online) || a.displayName.localeCompare(b.displayName, 'es'));

          const guildIcon = guild?.icon
            ? `https://cdn.discordapp.com/icons/${guildId}/${guild.icon}.png?size=128`
            : null;
          const guildBanner = guild?.banner
            ? `https://cdn.discordapp.com/banners/${guildId}/${guild.banner}.png?size=512`
            : null;

          return json({
            source: 'bot_api',
            needsToken: false,
            guild: {
              id: guildId,
              name: guild?.name || widget?.name || 'VANTS Discord',
              description: guild?.description || '',
              icon: guildIcon,
              banner: guildBanner,
              invite: widget?.instant_invite || '',
              memberCount: members.length,
              approximateMembers: guild?.approximate_member_count || members.length,
              onlineCount: guild?.approximate_presence_count || widget?.presence_count || members.filter((x) => x.online).length,
            },
            members,
          }, 200);
        } catch (err) {
          return json({
            source: 'widget_fallback',
            needsToken: false,
            botError: String(err?.message || err),
            guild: widget ? { id: guildId, name: widget.name, invite: widget.instant_invite || '', onlineCount: widget.presence_count || 0, memberCount: widget.members?.length || 0 } : null,
            members: (widget?.members || []).map(mapWidgetMember),
          }, 200);
        }
      }

      // Fallback without bot token: live Widget members (online only)
      return json({
        source: 'widget_only',
        needsToken: true,
        guild: widget
          ? {
              id: guildId,
              name: widget.name,
              description: '',
              icon: null,
              banner: null,
              invite: widget.instant_invite || '',
              memberCount: widget.members?.length || 0,
              onlineCount: widget.presence_count || 0,
            }
          : null,
        members: (widget?.members || []).map(mapWidgetMember),
      }, 200);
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
    joinedAt: null,
    status: m.status || 'online',
    online: true,
    activity: m.game?.name || '',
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
