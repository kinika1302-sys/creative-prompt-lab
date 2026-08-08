import { describe, expect, it } from 'vitest';
import { createPrompt } from './prompts';
import { filterAndSortPrompts } from './search';
import type { PromptFilters } from './types';

const filters: PromptFilters = {
  query: '',
  category: 'all',
  modelPresetId: 'all',
  tag: 'all',
  favoriteOnly: false,
  kind: 'all',
  sort: 'updated-desc',
};

const make = (title: string, promptText: string, date: string) =>
  createPrompt(
    {
      title,
      description: '',
      promptText,
      negativePrompt: '',
      modelPresetId: title.includes('Video') ? 'generic-video' : 'generic-image',
      category: title.includes('Video') ? 'Text-to-Video' : 'Image Generation',
      tags: [title.toLowerCase()],
      aspectRatio: '',
      notes: `${title} notes`,
    },
    date,
  );

describe('search, filters, and sorting', () => {
  const prompts = [
    make('Forest', 'misty trees', '2026-01-01T00:00:00.000Z'),
    make('Video city', 'paper streets', '2026-02-01T00:00:00.000Z'),
  ];

  it('searches prompt text and notes case-insensitively', () => {
    expect(filterAndSortPrompts(prompts, { ...filters, query: 'MISTY' })).toHaveLength(1);
    expect(filterAndSortPrompts(prompts, { ...filters, query: 'city notes' })[0]?.title).toBe(
      'Video city',
    );
  });

  it('filters category, model kind, tag, and favorite', () => {
    const favorite = { ...prompts[0]!, favorite: true };
    expect(
      filterAndSortPrompts([favorite, prompts[1]!], { ...filters, favoriteOnly: true }),
    ).toEqual([favorite]);
    expect(filterAndSortPrompts(prompts, { ...filters, kind: 'video' })[0]?.title).toBe(
      'Video city',
    );
    expect(filterAndSortPrompts(prompts, { ...filters, tag: 'forest' })[0]?.title).toBe('Forest');
  });

  it('sorts by updated date and title', () => {
    expect(filterAndSortPrompts(prompts, filters)[0]?.title).toBe('Video city');
    expect(filterAndSortPrompts(prompts, { ...filters, sort: 'title-asc' })[0]?.title).toBe(
      'Forest',
    );
  });
});
