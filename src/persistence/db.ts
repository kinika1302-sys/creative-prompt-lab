import Dexie, { type EntityTable } from 'dexie';
import type { Prompt, PromptComponent, ReferenceAsset, Settings } from '../domain/types';

export class CreativePromptDatabase extends Dexie {
  prompts!: EntityTable<Prompt, 'id'>;
  components!: EntityTable<PromptComponent, 'id'>;
  referenceAssets!: EntityTable<ReferenceAsset, 'id'>;
  settings!: EntityTable<Settings, 'id'>;

  constructor(name = 'creative-prompt-lab') {
    super(name);
    this.version(1).stores({
      prompts: 'id, updatedAt, createdAt, favorite, category, modelPresetId, *tags',
      components: 'id, updatedAt, category, *tags',
      referenceAssets: 'id, promptId, createdAt',
      settings: 'id',
    });
  }
}

export const db = new CreativePromptDatabase();
