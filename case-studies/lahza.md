# Lahza — Instagram-style social app

> Private repository: code is not public. Available on request for hiring purposes.
> Live web app: [lahza-app.uz](https://lahza-app.uz) · Status: live, Android app on [Google Play](https://play.google.com/store/apps/details?id=uz.nafi.lahza) since December 2026

<img src="img/lahza-feed.jpg" width="260" alt="Feed screen">

## Problem

A social app has the hardest parts of mobile development in one place: an infinite media feed,
gestures and animation, offline cache, real-time messaging and push notifications. I built Lahza
to learn and practise those parts on a real product, not on tutorials.

## Solution

Mobile app (bare React Native CLI, no Expo) plus a web version and an admin panel:
feed, photo/video posts, likes/comments/saves, stories and highlights, reels, real-time direct
messages, explore, profiles, follow/block and reports. Admin and moderator roles review reports
and send announcements. The interface is available in Uzbek, English and Russian.

## Key technical decisions

1. **TanStack Query for server state, Zustand for client state.** Server data is cached
   and persisted to storage, so the feed opens offline. Likes and follows update
   optimistically and roll back on error.
2. **Strict TypeScript and Zod at the edges.** `any` is forbidden. Forms use React Hook Form
   with Zod schemas, and navigation params are typed, so most mistakes fail at build time.
3. **Security rules are tested, not assumed.** Counters (followers, likes, comments) may only
   change by ±1 per write, and admin access requires a verified email. These rules are covered
   by tests in the database emulator.
4. **Design-system tokens only.** Screens never use raw colours or font sizes, which keeps the
   dark and light themes consistent.

## Result

- Web version live; Android app public on Google Play since December 2026.
- Real users have started posting.
- **Not done yet:** iOS release.

**Stack:** React Native 0.79 (bare CLI) · React 19 · TypeScript · React Navigation 7 ·
TanStack Query 5 · Zustand · React Hook Form + Zod · Reanimated · Firebase · Sentry
