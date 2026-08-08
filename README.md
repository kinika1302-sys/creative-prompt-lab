# Creative Prompt Lab

A private, local-first workspace for organizing, versioning, comparing, reusing, and exporting prompts for AI image and video workflows.

![Creative Prompt Lab social preview](public/og.png)

> **Project status:** early-stage `v0.1.0` release candidate. Core workflows are implemented and tested; feedback and careful contributions are welcome.

## Why this project exists

Creative prompts quickly become scattered across chats, notes, folders, and generation tools. Important details—camera direction, consistency constraints, lighting, motion, negative prompts, and experimental versions—are difficult to search or reuse later.

Creative Prompt Lab keeps that working knowledge structured and searchable without requiring an account, cloud database, paid API, or telemetry service.

## Implemented features

- Create, edit, duplicate, favorite, tag, search, filter, sort, and delete prompts.
- Preserve complete prompt version history; compare versions with word-level additions/removals and restore without destroying newer history.
- Detect safe `{{variables}}`, enter values, and preview a rendered prompt without evaluating code.
- Build and reuse categorized camera, lens, lighting, composition, motion, style, and consistency components.
- Associate JPEG, PNG, WebP, or GIF references with a prompt. Images stay as blobs in IndexedDB.
- Export a full versioned JSON backup, individual prompt JSON, Markdown, or plain text.
- Validate and merge JSON backups while remapping colliding IDs.
- View a dashboard calculated only from locally stored records.
- Choose light, dark, or system theme; remove samples or perform a strongly confirmed local reset.
- Start with removable, fictional sample prompts clearly labeled as illustrative.

Organizational model labels are not official vendor presets and do not imply endorsement or guaranteed model behavior.

## Install and run locally

Prerequisites: Node.js 20.19+ and pnpm 11.

```bash
git clone https://github.com/kinika1302-sys/creative-prompt-lab.git
cd creative-prompt-lab
pnpm install
pnpm dev
```

Open the local URL printed by Vite. The application can also be built as static files:

```bash
pnpm build
pnpm preview
```

## Usage

1. Open **Prompt library** and create a prompt.
2. Add metadata, tags, negative constraints, notes, variables, and reusable components.
3. Save meaningful edits to build version history.
4. Open **History** to compare or restore versions.
5. Add local reference images after the prompt has been saved.
6. Use **Settings → Download full backup** regularly.

## Data ownership and privacy

All core records use the browser's IndexedDB. Creative Prompt Lab has no authentication, remote database, telemetry, or automatic asset upload. Clearing browser site data can remove the library, so regular backups are important.

Full JSON backups include prompts, version history, components, settings, reference metadata, and base64-encoded image bytes. Import merges validated records and never silently deletes the current library. See [the data format](docs/data-format.md).

## Architecture

The application uses React, strict TypeScript, Vite, Dexie/IndexedDB, and Zod. Domain logic, persistence, state coordination, and UI are separate layers. See [architecture](docs/architecture.md) and the [development guide](docs/development.md).

## Quality checks

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Tests cover prompt lifecycle and versioning, variables, search/filter/sort, backup validation and migration boundaries, component operations, IndexedDB behavior, asset validation, reset behavior, and a create-to-search UI flow.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Please use the issue templates for reproducible bugs and focused feature requests. Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).

## Roadmap

### Implemented in 0.1.0

- Local prompt and component libraries
- Non-destructive versioning, compare, and restore
- Safe variables and rendered preview
- Local reference image storage
- Versioned backup, merge import, and per-prompt exports
- Responsive themes, accessibility foundations, tests, and CI

### Planned

- Prompt collections and folders
- Optional encrypted sync and collaboration
- Plugin architecture and CLI
- Browser extension and desktop packaging
- Prompt evaluation and richer asset management
- Optional, user-configured AI-assisted analysis

Planned work is not available in the current release.

## Security

Never include secrets in prompts or backups unless you intend to store them locally. Report vulnerabilities using the process in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 kinika1302-sys.
