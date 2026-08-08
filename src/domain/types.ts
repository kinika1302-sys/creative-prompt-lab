export const PROMPT_CATEGORIES = [
  'Image Generation',
  'Image Editing',
  'Image-to-Video',
  'Text-to-Video',
  'Product Visualization',
  'Advertising Creative',
  'General',
] as const;

export type PromptCategory = (typeof PROMPT_CATEGORIES)[number];

export const COMPONENT_CATEGORIES = [
  'Camera',
  'Lens',
  'Lighting',
  'Composition',
  'Environment',
  'Product consistency',
  'Character consistency',
  'Motion',
  'Transition',
  'Negative constraints',
  'Style',
  'Technical',
] as const;

export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number];

export const REFERENCE_TYPES = [
  'product',
  'style',
  'character',
  'environment',
  'composition',
  'other',
] as const;

export type ReferenceType = (typeof REFERENCE_TYPES)[number];
export type ThemePreference = 'light' | 'dark' | 'system';

export interface ModelPreset {
  id: string;
  name: string;
  kind: 'image' | 'video' | 'multi-modal';
}

export const MODEL_PRESETS: readonly ModelPreset[] = [
  { id: 'openai-image', name: 'OpenAI Image Generation', kind: 'image' },
  { id: 'gemini-image', name: 'Gemini Image Generation', kind: 'image' },
  { id: 'veo', name: 'Veo', kind: 'video' },
  { id: 'seedance', name: 'Seedance', kind: 'video' },
  { id: 'kling', name: 'Kling', kind: 'video' },
  { id: 'runway', name: 'Runway', kind: 'video' },
  { id: 'generic-image', name: 'Generic Image Model', kind: 'image' },
  { id: 'generic-video', name: 'Generic Video Model', kind: 'video' },
] as const;

export interface PromptContent {
  title: string;
  description: string;
  promptText: string;
  negativePrompt: string;
  modelPresetId: string;
  category: PromptCategory;
  tags: string[];
  aspectRatio: string;
  notes: string;
}

export interface PromptVersion {
  id: string;
  promptId: string;
  versionNumber: number;
  createdAt: string;
  reason: 'created' | 'edited' | 'restored' | 'imported';
  snapshot: PromptContent;
}

export interface Prompt extends PromptContent {
  id: string;
  schemaVersion: 1;
  favorite: boolean;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
  versions: PromptVersion[];
}

export type PromptDraft = PromptContent;

export interface PromptComponent {
  id: string;
  schemaVersion: 1;
  name: string;
  category: ComponentCategory;
  text: string;
  tags: string[];
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReferenceAsset {
  id: string;
  schemaVersion: 1;
  promptId: string;
  displayName: string;
  notes: string;
  referenceType: ReferenceType;
  mimeType: string;
  size: number;
  createdAt: string;
  blob: Blob;
}

export interface ReferenceAssetMetadata extends Omit<ReferenceAsset, 'blob'> {
  dataBase64?: string;
}

export interface Settings {
  id: 'app';
  schemaVersion: 1;
  theme: ThemePreference;
  sampleDataDismissed: boolean;
}

export type SortOption = 'updated-desc' | 'updated-asc' | 'created-desc' | 'title-asc';

export interface PromptFilters {
  query: string;
  category: PromptCategory | 'all';
  modelPresetId: string;
  tag: string;
  favoriteOnly: boolean;
  kind: 'all' | 'image' | 'video';
  sort: SortOption;
}

export interface BackupV1 {
  formatVersion: 1;
  exportedAt: string;
  appVersion: string;
  prompts: Prompt[];
  components: PromptComponent[];
  referenceAssets: ReferenceAssetMetadata[];
  settings: Settings;
}

export interface ImportPayload {
  prompts: Prompt[];
  components: PromptComponent[];
  referenceAssets: ReferenceAsset[];
  settings: Settings;
}
