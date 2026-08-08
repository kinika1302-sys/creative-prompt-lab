import { MODEL_PRESETS } from './types';
import type { Prompt, PromptFilters } from './types';

function searchableText(prompt: Prompt): string {
  return [
    prompt.title,
    prompt.description,
    prompt.promptText,
    prompt.negativePrompt,
    prompt.notes,
    ...prompt.tags,
  ]
    .join('\n')
    .toLocaleLowerCase();
}

export function filterAndSortPrompts(prompts: readonly Prompt[], filters: PromptFilters): Prompt[] {
  const query = filters.query.trim().toLocaleLowerCase();
  const result = prompts.filter((prompt) => {
    if (query && !searchableText(prompt).includes(query)) return false;
    if (filters.category !== 'all' && prompt.category !== filters.category) return false;
    if (filters.modelPresetId !== 'all' && prompt.modelPresetId !== filters.modelPresetId)
      return false;
    if (filters.tag !== 'all' && !prompt.tags.includes(filters.tag)) return false;
    if (filters.favoriteOnly && !prompt.favorite) return false;
    if (filters.kind !== 'all') {
      const kind = MODEL_PRESETS.find((model) => model.id === prompt.modelPresetId)?.kind;
      if (filters.kind === 'image' && kind !== 'image' && kind !== 'multi-modal') return false;
      if (filters.kind === 'video' && kind !== 'video' && kind !== 'multi-modal') return false;
    }
    return true;
  });

  return result.sort((a, b) => {
    switch (filters.sort) {
      case 'updated-asc':
        return a.updatedAt.localeCompare(b.updatedAt);
      case 'created-desc':
        return b.createdAt.localeCompare(a.createdAt);
      case 'title-asc':
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      case 'updated-desc':
        return b.updatedAt.localeCompare(a.updatedAt);
    }
  });
}
