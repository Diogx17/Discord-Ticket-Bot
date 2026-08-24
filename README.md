# 🎫 Discord Ticket Bot

Bot de Discord en TypeScript con un sistema de tickets avanzado:

- Panel con menú desplegable para abrir tickets
- Categorías/tipos de ticket configurables (cada una con su propio rol de staff y, opcionalmente, su propia categoría de Discord)
- Transcripciones en HTML al cerrar, enviadas a un canal de logs
- Slash commands (`/ticket`, `/ticket-category`, `/ticket-panel`, `/ticket-config`)
- Base de datos SQLite gestionada con Prisma

## 1. Requisitos

- Node.js 18 o superior
- Una aplicación de Discord creada en https://discord.com/developers/applications con el bot añadido a tu servidor (permisos: `applications.commands`, `bot` con `Manage Channels`, `Manage Roles`, `Send Messages`, `Attach Files`, `Read Message History`)

## 2. Instalación

```bash
npm install
cp .env.example .env
```

Rellena `.env` con:

- `DISCORD_TOKEN`: el token del bot
- `CLIENT_ID`: el Application ID
- `GUILD_ID`: (opcional, recomendado en desarrollo) el ID de tu servidor de pruebas para que los comandos se registren al instante
- `DATABASE_URL`: ya viene con un valor válido por defecto (`file:./dev.db`)

## 3. Base de datos

```bash
npm run prisma:migrate
```

Esto crea `prisma/dev.db` (SQLite) con las tablas necesarias. Puedes explorar los datos con:

```bash
npm run prisma:studio
```

## 4. Registrar los comandos slash

```bash
npm run deploy-commands
```

## 5. Arrancar el bot

```bash
npm run dev      # desarrollo, con recarga automática
npm run build && npm start   # producción
```

## 6. Configurar el sistema de tickets dentro de Discord

1. **Canal de transcripciones** (opcional pero recomendado):
   ```
   /ticket-config log-channel canal:#tickets-log
   ```

2. **Crear categorías de ticket** (al menos una):
   ```
   /ticket-category add nombre:Soporte rol-staff:@Staff emoji:🛠️ descripcion:"Dudas y ayuda técnica" categoria-discord:#Tickets
   ```
   Repite para cada tipo de ticket que necesites (ej: Soporte, Reportes, Compras...).

3. **Publicar el panel** en el canal donde los usuarios abrirán tickets:
   ```
   /ticket-panel send canal:#soporte titulo:"Centro de Soporte" descripcion:"Elige una categoría para abrir un ticket"
   ```

Cuando un usuario seleccione una categoría en el menú, el bot creará automáticamente un canal privado, con permisos solo para ese usuario, el rol de staff configurado y el bot.

## 7. Comandos disponibles dentro de un ticket

- `/ticket close [motivo]` — cierra el ticket, genera la transcripción HTML, la envía al canal de logs y borra el canal a los 10 segundos. También se puede cerrar con el botón "🔒 Cerrar Ticket".
- `/ticket add usuario:@alguien` — añade a alguien más al ticket
- `/ticket remove usuario:@alguien` — le quita el acceso a alguien

## Estructura del proyecto

```
src/
├── commands/
│   ├── category/ticket-category.ts   # gestión de categorías
│   ├── config/ticket-config.ts       # configuración del canal de logs
│   ├── panel/ticket-panel.ts         # publica el panel con el menú
│   └── ticket/ticket.ts              # close / add / remove
├── events/
│   ├── ready.ts
│   └── interactionCreate.ts          # enruta slash commands, menú y botón
├── handlers/
│   ├── loadCommands.ts
│   └── loadEvents.ts
├── utils/
│   ├── ticketManager.ts              # lógica central (crear, cerrar, transcripción...)
│   └── embeds.ts
├── database/prisma.ts
├── config.ts
├── deploy-commands.ts
└── index.ts
```

## Ideas para ampliar

- Sistema de "claim" (un miembro del staff se auto-asigna el ticket con un botón)
- Límite de tickets abiertos simultáneamente por usuario
- Botón de "Reabrir ticket" tras el cierre en lugar de borrar el canal al instante
- Encuesta de satisfacción tras cerrar el ticket
- Comando `/ticket-panel edit` para modificar un panel ya publicado sin reenviarlo
