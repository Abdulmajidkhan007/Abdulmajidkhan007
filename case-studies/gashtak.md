# Gashtak — Uzbek-language messenger

> Private repository: code is not public. Available on request for hiring purposes.
> Live web app: [web.gashtak-app.uz](https://web.gashtak-app.uz) · Landing: [gashtak-app.uz](https://gashtak-app.uz) · Status: **beta**

![Landing page](img/gashtak-landing.png)

## Problem

Most chat apps used in Uzbekistan have no Uzbek interface and rely on third-party
infrastructure. I wanted to build the full architecture of a messenger myself —
real-time delivery, calls, push notifications, several platforms — on my own server.

## Solution

One account across **web, desktop (macOS, Windows) and Android**: private chats, groups,
channels, replies/edits, global search, files and voice messages, 1:1 voice calls,
light/dark theme. One monorepo (npm workspaces + Turborepo) holds the server, the web/desktop
client, the mobile app and the shared packages.

## Key technical decisions

1. **NestJS + PostgreSQL + WebSocket instead of Firebase.** Chats, group roles and read
   receipts are relational data. Complex permissions and keyset pagination were hard to
   express in Firebase rules, and the bill would grow with every read.
2. **One shared client library for all three apps.** Token refresh (single-flight) and socket
   reconnection are written once, so the web, desktop and mobile apps cannot drift into
   three different bugs.
3. **Calls survive network switches.** When the phone moves between Wi-Fi and mobile data,
   the server keeps the call for 15 seconds and the client performs an ICE restart
   (WebRTC) instead of dropping the call.
4. **Files are served from our own storage.** Download links are short-lived and only issued
   to members of the chat.

## Result

- Releases v0.1.0 → v0.6.0, web app live, desktop and Android builds produced by CI.
- Moved from a PaaS to a self-hosted server with automatic deploys and backups.
- 86 end-to-end tests on the API; typecheck, lint and tests run in CI on every pull request.
- **Not done yet:** Play Store release, own TURN server, end-to-end encryption. The mobile app has
  not been fully tested on real devices yet.

![Web sign-in, dark theme](img/gashtak-web-login.png)

**Stack:** NestJS · Prisma 7 · PostgreSQL · Socket.IO · WebRTC · React 19 · TypeScript · MUI ·
Electron · React Native (bare CLI) · Turborepo · GitHub Actions
