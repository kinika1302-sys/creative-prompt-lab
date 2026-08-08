# Development

## Prerequisites

- Node.js 20.19 or later
- pnpm 11
- A modern browser with IndexedDB support

## Setup

```bash
pnpm install
pnpm dev
```

Vite prints the local URL. Application data is stored in that browser profile's IndexedDB.

## Quality checks

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run all checks before opening a pull request. Use `pnpm test:watch` during development. The production output is written to `dist/` and can be hosted by any static file server.

## Project map

- `src/domain` — pure domain rules and schemas
- `src/persistence` — Dexie database and repository operations
- `src/state` — application state orchestration
- `src/components` — reusable design-system and workflow components
- `src/pages` — main navigation destinations
- `src/test` — shared test setup

Do not add credentials or paid API requirements to core features. Changes to backup structures require a migration and data-format documentation update.
