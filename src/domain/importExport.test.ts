import { describe, expect, it } from 'vitest';
import { createComponent } from './components';
import { parseBackupJson, serializeBackup } from './importExport';
import { createPrompt } from './prompts';
import type { BackupV1, Settings } from './types';

const settings: Settings = {
  id: 'app',
  schemaVersion: 1,
  theme: 'system',
  sampleDataDismissed: true,
};

const prompt = createPrompt({
  title: 'Export me',
  description: '',
  promptText: 'A careful prompt',
  negativePrompt: '',
  modelPresetId: 'generic-image',
  category: 'General',
  tags: [],
  aspectRatio: '',
  notes: '',
});

describe('backup import and export', () => {
  it('round-trips valid JSON with format version', async () => {
    const component = createComponent({
      name: 'Light',
      category: 'Lighting',
      text: 'Soft light',
      tags: [],
    });
    const json = await serializeBackup([prompt], [component], [], settings);
    const result = parseBackupJson(json);
    expect(result.prompts[0]?.title).toBe('Export me');
    expect(result.components[0]?.name).toBe('Light');
    expect(JSON.parse(json)).toMatchObject({ formatVersion: 1, appVersion: '0.1.0' });
  });

  it('rejects malformed JSON with an understandable error', () => {
    expect(() => parseBackupJson('{nope')).toThrow('not valid JSON');
  });

  it('rejects malformed data schemas and unknown properties', () => {
    expect(() =>
      parseBackupJson(
        JSON.stringify({
          formatVersion: 1,
          exportedAt: new Date().toISOString(),
          appVersion: '0.1.0',
          prompts: [{ title: 'missing fields' }],
          components: [],
          referenceAssets: [],
          settings,
        }),
      ),
    ).toThrow();
    expect(() =>
      parseBackupJson(
        JSON.stringify({
          formatVersion: 1,
          exportedAt: new Date().toISOString(),
          appVersion: '0.1.0',
          prompts: [],
          components: [],
          referenceAssets: [],
          settings,
          __protoAttack: true,
        }),
      ),
    ).toThrow();
  });

  it('rejects unsupported future format versions', () => {
    expect(() => parseBackupJson(JSON.stringify({ formatVersion: 99 }))).toThrow(
      'newer than this app supports',
    );
  });

  it('remaps duplicate IDs safely during merge', () => {
    const backup: BackupV1 = {
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      appVersion: '0.1.0',
      prompts: [prompt],
      components: [],
      referenceAssets: [],
      settings,
    };
    const imported = parseBackupJson(JSON.stringify(backup), new Set([prompt.id]));
    expect(imported.prompts[0]?.id).not.toBe(prompt.id);
    expect(imported.prompts[0]?.versions[0]?.promptId).toBe(imported.prompts[0]?.id);
  });
});
