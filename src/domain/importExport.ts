import { createId } from './id';
import { migrateBackup } from './migrations';
import type {
  BackupV1,
  ImportPayload,
  Prompt,
  PromptComponent,
  ReferenceAsset,
  ReferenceAssetMetadata,
  Settings,
} from './types';

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunkSize = 32_768;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new Error('A reference asset contains invalid base64 image data.');
  }
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new Blob([bytes], { type: mimeType });
}

export async function createBackup(
  prompts: readonly Prompt[],
  components: readonly PromptComponent[],
  assets: readonly ReferenceAsset[],
  settings: Settings,
): Promise<BackupV1> {
  const referenceAssets: ReferenceAssetMetadata[] = await Promise.all(
    assets.map(async ({ blob, ...metadata }) => ({
      ...metadata,
      dataBase64: await blobToBase64(blob),
    })),
  );
  return {
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion: '0.1.0',
    prompts: [...prompts],
    components: [...components],
    referenceAssets,
    settings,
  };
}

export async function serializeBackup(
  prompts: readonly Prompt[],
  components: readonly PromptComponent[],
  assets: readonly ReferenceAsset[],
  settings: Settings,
): Promise<string> {
  return JSON.stringify(await createBackup(prompts, components, assets, settings), null, 2);
}

function remapPrompt(prompt: Prompt, taken: Set<string>): Prompt {
  const oldId = prompt.id;
  const id = taken.has(oldId) ? createId() : oldId;
  taken.add(id);
  const versionIds = new Set<string>();
  return {
    ...prompt,
    id,
    versions: prompt.versions.map((version) => {
      const versionId =
        versionIds.has(version.id) || taken.has(version.id) ? createId() : version.id;
      versionIds.add(versionId);
      taken.add(versionId);
      return { ...version, id: versionId, promptId: id };
    }),
  };
}

export function parseBackupJson(
  text: string,
  existingIds: ReadonlySet<string> = new Set(),
): ImportPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }
  const backup = migrateBackup(parsed);
  const taken = new Set(existingIds);
  const promptIdMap = new Map<string, string>();
  const prompts = backup.prompts.map((prompt) => {
    const remapped = remapPrompt(prompt, taken);
    promptIdMap.set(prompt.id, remapped.id);
    return remapped;
  });
  const components = backup.components.map((component) => {
    const id = taken.has(component.id) ? createId() : component.id;
    taken.add(id);
    return { ...component, id };
  });
  const referenceAssets = backup.referenceAssets
    .filter((asset) => promptIdMap.has(asset.promptId))
    .map((asset) => {
      const id = taken.has(asset.id) ? createId() : asset.id;
      taken.add(id);
      const { dataBase64, ...metadata } = asset;
      const blob = dataBase64
        ? base64ToBlob(dataBase64, asset.mimeType)
        : new Blob([], { type: asset.mimeType });
      return {
        ...metadata,
        id,
        promptId: promptIdMap.get(asset.promptId) ?? asset.promptId,
        size: blob.size,
        blob,
      };
    });
  return { prompts, components, referenceAssets, settings: backup.settings };
}

export function promptToMarkdown(prompt: Prompt): string {
  const tags = prompt.tags.length ? prompt.tags.map((tag) => `\`${tag}\``).join(' ') : '_None_';
  return `# ${prompt.title}\n\n${prompt.description}\n\n## Prompt\n\n${prompt.promptText}\n\n## Negative constraints\n\n${prompt.negativePrompt || '_None_'}\n\n## Metadata\n\n- Category: ${prompt.category}\n- Model preset: ${prompt.modelPresetId}\n- Aspect ratio: ${prompt.aspectRatio || 'Not set'}\n- Tags: ${tags}\n\n## Notes\n\n${prompt.notes || '_None_'}\n`;
}

export function promptToText(prompt: Prompt): string {
  return [prompt.promptText, prompt.negativePrompt && `Negative: ${prompt.negativePrompt}`]
    .filter(Boolean)
    .join('\n\n');
}
