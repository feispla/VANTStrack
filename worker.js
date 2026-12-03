// VANTS TRACK — Cloudflare Worker (Static Assets + Live Discord Members API)
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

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
