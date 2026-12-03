# VANTS TRACKX

Plataforma web y launcher de escritorio (PWA) para seguimiento competitivo de juegos, **Perfil del Jugador**, integraciones estilo Astro, dashboard de rendimiento y comunidad en tiempo real.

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
├── css/studio.css         # Sistema de diseño oscuro VANTS TRACKX
├── js/studio.js           # Lógica de vistas, perfil, tracker, filtros y SSE
└── assets/                # Arte visual, íconos SVG y recursos gráficos
```
