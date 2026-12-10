# VANTS TRACK

Plataforma web y launcher de escritorio (PWA) para seguimiento competitivo de juegos, **Perfil del Jugador**, integraciones estilo Astro, dashboard de rendimiento y comunidad en tiempo real.

<!-- ecosistema-vants:inicio -->
## Ecosistema VANTS

Estás en **`feispla/VANTStrack`** (en rojo en el diagrama). Todos los productos se llaman **VANTS** o **VANTS GAMES**.

```mermaid
flowchart LR
  jug(["Jugadores"])
  subgraph PC["En el PC o el móvil"]
    desktop["VANTS PC · Windows<br/>VANTS-desktop"]
    clipper["VANTS Clipper<br/>VANTS-Clipper"]
    mobile["VANTS Android<br/>VANTSmobile"]
  end
  subgraph NUBE["Cloudflare"]
    web["vants.cc + int.vants.cc<br/>VANTSGames-web"]
    core["ai.vants.cc · gateway<br/>vantscore"]
    bot["Bot Discord · bot.vants.cc<br/>VANTS-Bus"]
    cloud["clips.vants.cc<br/>VANTScloud"]
    faceit["Webhook FACEIT<br/>VANTS-faceit-webhook"]
    bus[("vants-bus<br/>bus de eventos")]
    d1[("D1 vants-db")]
  end
  subgraph APARTE["Proyectos aparte"]
    studio["servicios.vants.cc<br/>VANTSstudio"]
    track["VANTS Track<br/>VANTStrack"]
  end
  releases["Descargas<br/>Vants-Releases"]
  store["Microsoft Store"]
  discord["Discord"]
  fit["FACEIT"]

  jug --> desktop & web & mobile & discord
  clipper -.->|va dentro del instalador| desktop
  desktop -->|tag vX.Y.Z| releases
  clipper -->|tag clipper-vX.Y.Z| releases
  releases -->|descarga y auto-actualización| desktop
  desktop -.->|paquete MSIX| store
  desktop -->|login, Shield, perfiles| web
  desktop & clipper -->|subir clips| cloud
  cloud --> web
  mobile --> web
  web --> d1
  web -->|consola IA| core
  core <--> bus
  bot <--> bus
  bot <--> discord
  fit --> faceit --> bus
  faceit --> d1

  classDef actual fill:#dc2626,stroke:#fff,color:#fff,stroke-width:2px
  class track actual
```

| Repositorio | Qué es | Dónde corre | Cómo se publica |
| --- | --- | --- | --- |
| [`VANTSGAMES/VANTSGames-web`](https://github.com/VANTSGAMES/VANTSGames-web) | Web oficial y API: torneos, perfiles, clips, VANTS Control | vants.cc · int.vants.cc (Workers `vants` y `vants-integraciones`) | Push a `main` → despliega vants.cc |
| [`VANTSGAMES/VANTS-desktop`](https://github.com/VANTSGAMES/VANTS-desktop) | VANTS PC: app de escritorio para Windows (Electron), incluye VANTS Clipper y VANTS Shield | PC del jugador (`VANTS.exe`) | Tag `vX.Y.Z` → instalador en Vants-Releases · MSIX a mano en Partner Center |
| [`VANTSGAMES/VANTS-Clipper`](https://github.com/VANTSGAMES/VANTS-Clipper) | VANTS Clipper: Instant Replay F8, clips y Shorts (Python) | PC del jugador, dentro de VANTS PC | Tag `vX.Y.Z` → `clipper-vX.Y.Z` en Vants-Releases |
| [`feispla/Vants-Releases`](https://github.com/feispla/Vants-Releases) | Descargas públicas: instaladores, `latest.yml` y checksums | GitHub Releases | Lo rellenan los workflows de VANTS-desktop y VANTS-Clipper |
| [`feispla/vantscore`](https://github.com/feispla/vantscore) | VANTS AI: consola multiagente y AI Gateway | ai.vants.cc · gateway.vants.cc | Push a `main` → despliega ai.vants.cc |
| [`VANTSGAMES/VANTS-Bus`](https://github.com/VANTSGAMES/VANTS-Bus) | Bot de Discord `vantsbot` conectado al bus de eventos | bot.vants.cc | Push a `main` → Cloudflare Workers Builds |
| [`feispla/VANTScloud`](https://github.com/feispla/VANTScloud) | Almacén de clips de VANTS PC y Clipper | clips.vants.cc (`vants-clipper-cloud`) | Push a `main` que toque `src/` → despliega |
| [`VANTSGAMES/VANTS-faceit-webhook`](https://github.com/VANTSGAMES/VANTS-faceit-webhook) | Recibe los webhooks de FACEIT y los pasa al bus | vants.cc/api/webhooks/faceit | Push a `main` → despliega |
| [`feispla/VANTSmobile`](https://github.com/feispla/VANTSmobile) | VANTS Android nativa (Kotlin + Compose) | Móvil Android (`com.vants.app`) | CI de GitHub genera el APK |
| [`feispla/VANTSstudio`](https://github.com/feispla/VANTSstudio) | Web de servicios (creación web, soporte, asistente 24/7) | servicios.vants.cc (`vants-servicios`) | `npm run deploy` a mano |
| **[`feispla/VANTStrack`](https://github.com/feispla/VANTStrack)** | VANTS Track: prototipo de tracker y perfil del jugador | Local (`node server.js`) | Sin despliegue automático |

**Nombres antiguos.** GitHub redirige los nombres viejos, pero usa siempre el actual:

| Antes | Ahora |
| --- | --- |
| `VANTSGAMES/banter`, «Banter» | `VANTSGAMES/VANTS-desktop` · **VANTS PC** |
| `VANTSGAMES/VANTSbot-cf`, `VANTSGAMES/vants-bus` | `VANTSGAMES/VANTS-Bus` (Worker `vantsbot`) |
| `feispla/App-Android` | `feispla/VANTSmobile` |
| `feispla/Clipper-Releases` | `feispla/VANTScloud` (los instaladores de Clipper están en `feispla/Vants-Releases`) |
| `feispla/VANTS-servicios` | `feispla/VANTSstudio` |
| WinGet `VANTSGAMES.Banter` | WinGet `VANTSGAMES.VANTS` |
<!-- ecosistema-vants:fin -->

## Características principales

- **Perfil del Jugador (`Perfil`)**: banner competitivo, insignia verificada, equipo, rol principal, biografía editable con persistencia en servidor (`POST /api/profile/update`), KPIs de temporada (`Winrate`, `K/D`, `Headshot %`, `ACS`), rango competitivo con barra RR, gráfico SVG `AVG. SHOTS%`, armas principales, insignias, historial de partidas filtrable (`Todas`, `Victorias`, `Derrotas`), agentes más jugados, clips destacados e inspección de perfiles de otros jugadores del ranking.
- **Catálogo de Juegos (`Juegos`)**: vista de títulos soportados con estadísticas rápidas y lanzamiento directo.
- **Tracker & Clasificación (`Tracker`)**: podio Top 3 interactivo con acceso directo al perfil de cada jugador, métricas de agentes y videos de entrenamiento.
- **Integraciones (`Integraciones`)**: adaptadores, overlays y plugins oficiales de VANTS (`@vants/discord-rpc`, overlays de Valorant, CS2, etc.) con búsqueda y filtros.
- **Dashboard y Comunidad (`Dashboard`, `Comunidad`)**: gestión de sesiones, chat y actualizaciones en vivo mediante **Server-Sent Events (SSE)**.
- **Cero dependencias externas**: servidor Node.js puro (`server.js`) con almacenamiento JSON local autogenerado en `data/db.json` y soporte PWA (`manifest.webmanifest` + `sw.js`).

## Cómo ejecutarlo localmente

Requisitos: **Node.js 18+**.

```bash
node server.js
```

Abre en tu navegador:

```text
http://localhost:8766
```

## Estructura del proyecto

```text
├── index.html             # Entrada principal SPA + PWA
├── server.js              # Servidor HTTP + API REST + SSE sin dependencias
├── manifest.webmanifest   # Manifiesto PWA para instalación en escritorio
├── sw.js                  # Service Worker para caché del shell
├── css/studio.css         # Sistema de diseño oscuro VANTS TRACK
├── js/studio.js           # Lógica de vistas, perfil, tracker, filtros y SSE
└── assets/                # Arte visual, íconos SVG y recursos gráficos
```
