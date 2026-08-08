import { describe, expect, it } from 'vitest';
import {
  comparePromptVersions,
  createPrompt,
  duplicatePrompt,
  editPrompt,
  restorePromptVersion,
  togglePromptFavorite,
} from './prompts';
import type { PromptDraft } from './types';

const draft: PromptDraft = {
  title: 'Studio product',
  description: 'A product study',
  promptText: 'A blue bottle on slate',
  negativePrompt: 'No text',
  modelPresetId: 'generic-image',
  category: 'Product Visualization',
  tags: ['product', ' studio ', 'product'],
  aspectRatio: '4:5',
  notes: 'First attempt',
};

describe('prompt operations', () => {
  it('creates a validated prompt and initial version', () => {
    const prompt = createPrompt(draft, '2026-01-01T00:00:00.000Z');
    expect(prompt.title).toBe('Studio product');
    expect(prompt.tags).toEqual(['product', 'studio']);
    expect(prompt.versions).toHaveLength(1);
    expect(prompt.versions[0]?.snapshot.promptText).toBe(draft.promptText);
  });

  it('rejects empty records', () => {
    expect(() => createPrompt({ ...draft, title: '', promptText: '' })).toThrow();
  });

  it('edits a prompt and creates a meaningful version', () => {
    const prompt = createPrompt(draft);
    const edited = editPrompt(prompt, { ...draft, promptText: 'A green bottle on slate' });
    expect(edited.promptText).toContain('green');
    expect(edited.versions).toHaveLength(2);
    expect(edited.versions[1]?.reason).toBe('edited');
    expect(editPrompt(edited, { ...draft, promptText: 'A green bottle on slate' })).toBe(edited);
  });

  it('duplicates with a new identity and independent history', () => {
    const prompt = createPrompt(draft);
    const copy = duplicatePrompt(prompt);
    expect(copy.id).not.toBe(prompt.id);
    expect(copy.title).toBe('Studio product (copy)');
    expect(copy.versions).toHaveLength(1);
  });

  it('toggles favorites without adding content versions', () => {
    const prompt = createPrompt(draft);
    const favorite = togglePromptFavorite(prompt);
    expect(favorite.favorite).toBe(true);
    expect(favorite.versions).toHaveLength(1);
  });

  it('restores an older version while preserving newer history', () => {
    const first = createPrompt(draft);
    const second = editPrompt(first, { ...draft, promptText: 'Second text' });
    const restored = restorePromptVersion(second, first.versions[0]!.id);
    expect(restored.promptText).toBe(draft.promptText);
    expect(restored.versions).toHaveLength(3);
    expect(restored.versions[2]?.reason).toBe('restored');
  });

  it('builds an understandable word diff', () => {
    const first = createPrompt(draft);
    const second = editPrompt(first, { ...draft, promptText: 'A green bottle on slate' });
    const diff = comparePromptVersions(first.versions[0]!, second.versions[1]!);
    expect(diff.some((part) => part.kind === 'removed' && part.value.includes('blue'))).toBe(true);
    expect(diff.some((part) => part.kind === 'added' && part.value.includes('green'))).toBe(true);
  });
});
