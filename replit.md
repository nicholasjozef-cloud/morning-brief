# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Project: Morning Brief

A warm daily morning briefing app. Generates AI-written briefings combining live weather (wttr.in), real news headlines (RSS feeds), and user tasks. Styled with a warm amber "morning light" aesthetic.

**Artifact**: `artifacts/briefing-agent` (previewPath: `/`)
**API**: `artifacts/api-server` (port 8080)

### Frontend features
- Good Morning greeting with live date
- AI-generated daily briefing (OpenAI via Replit proxy, model: gpt-4o-mini)
- Live weather card (wttr.in, no API key needed)
- Your Day card showing today's Google Calendar events
- Detroit Sports Scores card for recent Detroit team results plus each team's next scheduled game
- News headlines (BBC News + TechCrunch via RSS)
- Today's Intentions (task CRUD)
- Briefing history view
- Settings (name, city, interests)

### Backend routes
- `GET /api/briefing/today` — fetch or generate today's briefing
- `POST /api/briefing/generate` — force-generate a new briefing
- `GET /api/tasks` + `POST/PUT/DELETE /api/tasks/:id` — task CRUD
- `GET /api/settings` + `PUT /api/settings` — singleton settings row
- `GET /api/weather` — proxy to wttr.in JSON API
- `GET /api/news` — BBC + TechCrunch RSS headlines via rss-parser
- `GET /api/calendar/today` — fetch today's primary Google Calendar events

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit proxy (`lib/integrations-openai-ai-server`)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec (auto-fixes `api-zod/src/index.ts` after orval run)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Known Quirks

- Orval v8 always generates `lib/api-zod/src/index.ts` with a stale `export * from "./generated/api.schemas"` reference. The codegen script in `lib/api-spec/package.json` overwrites this with the correct single-export after running orval.
- Weather requests from the frontend sometimes show as "aborted" in logs when the client disconnects before the server responds — the endpoint itself works correctly (tested via curl).

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
