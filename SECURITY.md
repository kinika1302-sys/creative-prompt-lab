# Security policy

## Supported versions

Creative Prompt Lab is an early-stage project. Security fixes are applied to the latest release line.

## Reporting a vulnerability

Use GitHub private vulnerability reporting for this repository if it is enabled. If it is unavailable, open a minimal issue asking a maintainer for a private reporting channel. Do **not** include exploit details, secrets, private prompts, reference images, or backup contents in a public issue.

Include the affected version, impact, reproduction outline, and suggested mitigation when possible. Please allow maintainers reasonable time to investigate before public disclosure.

## Security model

- Core data stays in browser IndexedDB; the application has no account or remote database.
- Imports are strict, versioned, size-limited where practical, and never evaluated as code.
- Prompt text is rendered as text, not injected HTML.
- Reference uploads accept common image MIME types and a 10 MB per-file limit.
- Object URLs used for image previews are revoked.
- Full backups can contain private prompt text and embedded image data. Protect backup files accordingly.

The browser's origin and device security remain part of the trust boundary. This project does not encrypt IndexedDB data at rest in version 0.1.0.
