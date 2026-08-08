# Backup data format

Creative Prompt Lab backups are JSON documents with a mandatory integer `formatVersion`.

```json
{
  "formatVersion": 1,
  "exportedAt": "2026-01-01T00:00:00.000Z",
  "appVersion": "0.1.0",
  "prompts": [],
  "components": [],
  "referenceAssets": [],
  "settings": { "id": "app", "theme": "system", "sampleDataDismissed": false }
}
```

Prompt history is embedded in each prompt. Reference asset entries contain metadata plus optional base64-encoded binary data for a full backup. Binary data is decoded directly to an IndexedDB `Blob` during import and is never executed.

## Safety and compatibility

- Imports are parsed with `JSON.parse` and validated by strict Zod schemas.
- Unknown top-level and record properties are rejected.
- Versions newer than the application supports are rejected with an understandable error.
- Colliding prompt, component, version, and asset IDs are remapped during merge import.
- Import does not delete existing records. Full replacement requires an explicit reset first.
- Version migrations run sequentially. Version 1 is the initial format.

Future format versions must add a migration in `src/domain/migrations.ts`, tests, and a changelog entry.
