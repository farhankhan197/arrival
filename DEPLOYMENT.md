# Deployment Guide - Arrival App (Vercel)

This app is configured for a standard Vercel deployment with a hosted Postgres
database such as Neon.

## Prerequisites

- Vercel account
- Neon or another hosted Postgres database
- Google OAuth credentials, if auth login is enabled

## 1. Create a Postgres Database

Create a Neon database, then copy the pooled connection string.

Set this locally in `client/.env` and in Vercel project settings:

```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
AUTH_SECRET=your-32-char-minimum-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
SYNC_CONTESTS_SECRET=your-manual-sync-secret
```

## 2. Install and Build

```bash
cd client
npm install
npm run build
```

## 3. Apply Database Migrations

Generate migrations when the schema changes:

```bash
npm run db:generate
```

Apply migrations to Postgres:

```bash
npm run db:migrate
```

For quick schema pushes during development:

```bash
npm run db:push
```

## 4. Deploy to Vercel

In Vercel:

- Framework preset: `Next.js`
- Root directory: `client`
- Build command: `npm run build`
- Install command: `npm install`
- Output directory: leave default

Or deploy with the CLI:

```bash
cd client
vercel --prod
```

## 5. Sync Contests Manually

Contest syncing is no longer a cron job. Trigger it with:

```bash
curl -X POST https://your-vercel-domain.vercel.app/api/sync-contests \
  -H "Authorization: Bearer YOUR_SYNC_CONTESTS_SECRET"
```

You can call this from an admin button, a GitHub Action, a Vercel deploy hook
workflow, or manually from your terminal.

## Useful Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run local Next dev server |
| `npm run build` | Build for Vercel |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Apply migrations to Postgres |
| `npm run db:push` | Push schema changes directly |
| `npm run db:studio` | Open Drizzle Studio |
