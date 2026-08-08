import { createId } from './id';
import type { ComponentCategory, PromptComponent } from './types';

export interface ComponentDraft {
  name: string;
  category: ComponentCategory;
  text: string;
  tags: string[];
}

function normalizeComponent(draft: ComponentDraft): ComponentDraft {
  const name = draft.name.trim();
  const text = draft.text.trim();
  if (!name) throw new Error('A component name is required.');
  if (!text) throw new Error('Component text is required.');
  return {
    ...draft,
    name,
    text,
    tags: [...new Set(draft.tags.map((tag) => tag.trim()).filter(Boolean))],
  };
}

export function createComponent(
  draft: ComponentDraft,
  now = new Date().toISOString(),
): PromptComponent {
  return {
    ...normalizeComponent(draft),
    id: createId(),
    schemaVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export function editComponent(
  component: PromptComponent,
  draft: ComponentDraft,
  now = new Date().toISOString(),
): PromptComponent {
  return { ...component, ...normalizeComponent(draft), isSample: false, updatedAt: now };
}
