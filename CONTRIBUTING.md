# Contributing to Creative Prompt Lab

Thank you for helping build a practical, privacy-friendly prompt workspace.

## Prerequisites and setup

Use Node.js 20.19+ and pnpm 11. Fork or clone the repository, create a focused branch, then run:

```bash
pnpm install
pnpm dev
```

See [docs/development.md](docs/development.md) for the project map and commands.

## Branches and changes

- Branch from `main` and use a descriptive prefix such as `feat/`, `fix/`, or `docs/`.
- Keep changes focused. Avoid unrelated formatting or dependency churn.
- Do not add authentication, cloud storage, telemetry, or paid APIs to core workflows without prior design discussion.
- Preserve backward compatibility for stored data and backups. Format changes require migrations and tests.

## Coding standards

- Use strict TypeScript and avoid `any`.
- Keep domain logic pure where practical and persistence behind the repository layer.
- Validate untrusted input at runtime.
- Use semantic HTML, visible focus states, proper labels, and keyboard-operable controls.
- Never evaluate prompt or imported text as code or render it as untrusted HTML.

Run before opening a pull request:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Add meaningful tests for changed domain behavior and important user flows. Tests must assert real outcomes.

## Pull requests

Explain the problem, the approach, user-visible behavior, validation performed, and any data-format or accessibility impact. Keep commits understandable. Maintainers may ask for smaller follow-up work rather than expanding a pull request.

## Issues

Search existing issues first. Bug reports should include reproduction steps, browser/OS, expected behavior, actual behavior, and whether local data or imports are involved. Remove prompt text, images, or backup data that should remain private.

All participation must follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
