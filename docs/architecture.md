# Architecture

Creative Prompt Lab is a static, client-side React application written in strict TypeScript. It is intentionally local-first: no account, server, API key, or network connection is required after the app is loaded.

## Stack

- **React 19 + Vite** for a small, fast static application and an approachable contributor workflow.
- **TypeScript (strict mode)** for domain safety.
- **Dexie / IndexedDB** for structured records and image `Blob` storage.
- **Zod** for runtime validation at import and persistence boundaries.
- **Vitest + Testing Library** for domain and UI tests.
- **CSS custom properties** for the design system and themes; no heavyweight UI framework.

## Layers

1. `src/domain` owns models and pure operations such as versioning, variables, search, sorting, migrations, and import/export validation.
2. `src/persistence` owns the IndexedDB schema and repository transactions. UI modules never issue raw IndexedDB operations.
3. `src/state` coordinates repository operations and exposes a typed application context.
4. `src/components` and `src/pages` render reusable UI and workflows.

Data flows from user events to context actions, through repository transactions, and back into an immutable application snapshot. Blob URLs are created only for previews and revoked after use.

## Domain model

- `Prompt` contains searchable metadata and an ordered `PromptVersion[]` history.
- `PromptVersion` stores a complete prompt snapshot so restore and compare remain deterministic.
- `PromptComponent` stores reusable categorized text blocks.
- `ReferenceAsset` stores prompt association and metadata; the binary image is a separate IndexedDB `Blob` field.
- `Settings` stores theme and onboarding/sample preferences.

All IDs use `crypto.randomUUID()`. Dates are UTC ISO 8601 strings. Records carry a schema version to support migrations.

## Persistence and migrations

Dexie stores prompts, components, reference assets, and settings in separate tables. Database version changes are explicit. Domain backup migrations are separate from database migrations so old JSON backups can be upgraded without coupling them to IndexedDB internals.

Reference images remain blobs in IndexedDB, never base64 in React state or `localStorage`. Browser storage quotas still apply; uploads are limited to common image types and 10 MB per file.

## Import/export

Backups use a versioned, strict JSON envelope. Only known fields are accepted and imported text is never evaluated or rendered as HTML. Imports merge by default and remap colliding IDs. Full reset is a separate, strongly confirmed action.

## Tradeoffs

- Device-local storage maximizes privacy and static deployability but provides no sync or collaboration. Export is therefore a first-class workflow.
- Complete snapshots make version restoration simple and reliable at the cost of some duplicated text. This is acceptable for prompt-sized records.
- A repository/context state layer avoids a larger state-management dependency while keeping persistence out of components.
