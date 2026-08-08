import { diffWordsWithSpace } from 'diff';
import { createId } from './id';
import { promptContentSchema } from './schemas';
import type { Prompt, PromptContent, PromptDraft, PromptVersion } from './types';

function normalizeContent(draft: PromptDraft): PromptContent {
  const normalized = {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    promptText: draft.promptText.trim(),
    modelPresetId: draft.modelPresetId.trim(),
    aspectRatio: draft.aspectRatio.trim(),
    tags: [...new Set(draft.tags.map((tag) => tag.trim()).filter(Boolean))],
  };
  return promptContentSchema.parse(normalized);
}

function snapshot(prompt: Prompt): PromptContent {
  return {
    title: prompt.title,
    description: prompt.description,
    promptText: prompt.promptText,
    negativePrompt: prompt.negativePrompt,
    modelPresetId: prompt.modelPresetId,
    category: prompt.category,
    tags: [...prompt.tags],
    aspectRatio: prompt.aspectRatio,
    notes: prompt.notes,
  };
}

function makeVersion(
  promptId: string,
  versionNumber: number,
  content: PromptContent,
  createdAt: string,
  reason: PromptVersion['reason'],
): PromptVersion {
  return { id: createId(), promptId, versionNumber, createdAt, reason, snapshot: content };
}

export function createPrompt(draft: PromptDraft, now = new Date().toISOString()): Prompt {
  const content = normalizeContent(draft);
  const id = createId();
  return {
    ...content,
    id,
    schemaVersion: 1,
    favorite: false,
    createdAt: now,
    updatedAt: now,
    versions: [makeVersion(id, 1, content, now, 'created')],
  };
}

export function editPrompt(
  prompt: Prompt,
  draft: PromptDraft,
  now = new Date().toISOString(),
): Prompt {
  const content = normalizeContent(draft);
  if (JSON.stringify(snapshot(prompt)) === JSON.stringify(content)) return prompt;
  const nextVersion = Math.max(...prompt.versions.map((item) => item.versionNumber)) + 1;
  return {
    ...prompt,
    ...content,
    isSample: false,
    updatedAt: now,
    versions: [...prompt.versions, makeVersion(prompt.id, nextVersion, content, now, 'edited')],
  };
}

export function duplicatePrompt(prompt: Prompt, now = new Date().toISOString()): Prompt {
  const duplicate = createPrompt({ ...snapshot(prompt), title: `${prompt.title} (copy)` }, now);
  return { ...duplicate, favorite: prompt.favorite };
}

export function togglePromptFavorite(prompt: Prompt, now = new Date().toISOString()): Prompt {
  return { ...prompt, favorite: !prompt.favorite, updatedAt: now };
}

export function restorePromptVersion(
  prompt: Prompt,
  versionId: string,
  now = new Date().toISOString(),
): Prompt {
  const target = prompt.versions.find((version) => version.id === versionId);
  if (!target) throw new Error('The selected version no longer exists.');
  const nextVersion = Math.max(...prompt.versions.map((item) => item.versionNumber)) + 1;
  const restored = { ...target.snapshot, tags: [...target.snapshot.tags] };
  return {
    ...prompt,
    ...restored,
    isSample: false,
    updatedAt: now,
    versions: [...prompt.versions, makeVersion(prompt.id, nextVersion, restored, now, 'restored')],
  };
}

export interface DiffSegment {
  value: string;
  kind: 'same' | 'added' | 'removed';
}

export function comparePromptVersions(left: PromptVersion, right: PromptVersion): DiffSegment[] {
  return diffWordsWithSpace(left.snapshot.promptText, right.snapshot.promptText).map((part) => ({
    value: part.value,
    kind: part.added ? 'added' : part.removed ? 'removed' : 'same',
  }));
}

export { normalizeContent, snapshot as snapshotPrompt };
