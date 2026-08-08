import { createId } from '../domain/id';
import { makeSampleComponents, makeSamplePrompts } from '../domain/sampleData';
import type {
  ImportPayload,
  Prompt,
  PromptComponent,
  ReferenceAsset,
  ReferenceType,
  Settings,
} from '../domain/types';
import { db, type CreativePromptDatabase } from './db';

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  schemaVersion: 1,
  theme: 'system',
  sampleDataDismissed: false,
};

export interface DatabaseSnapshot {
  prompts: Prompt[];
  components: PromptComponent[];
  referenceAssets: ReferenceAsset[];
  settings: Settings;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
export const MAX_ASSET_BYTES = 10 * 1024 * 1024;

export class PromptRepository {
  constructor(private readonly database: CreativePromptDatabase = db) {}

  async initialize(): Promise<void> {
    await this.database.transaction(
      'rw',
      this.database.prompts,
      this.database.components,
      this.database.settings,
      async () => {
        // Keep initialization atomic so StrictMode and multiple tabs cannot seed twice.
        if (await this.database.settings.get('app')) return;
        await this.database.settings.add(DEFAULT_SETTINGS);
        await this.database.prompts.bulkAdd(makeSamplePrompts());
        await this.database.components.bulkAdd(makeSampleComponents());
      },
    );
  }

  async load(): Promise<DatabaseSnapshot> {
    await this.initialize();
    const [prompts, components, referenceAssets, settings] = await Promise.all([
      this.database.prompts.toArray(),
      this.database.components.toArray(),
      this.database.referenceAssets.toArray(),
      this.database.settings.get('app'),
    ]);
    return {
      prompts,
      components,
      referenceAssets,
      settings: settings ?? DEFAULT_SETTINGS,
    };
  }

  async putPrompt(prompt: Prompt): Promise<void> {
    await this.database.prompts.put(prompt);
  }

  async deletePrompt(promptId: string): Promise<void> {
    await this.database.transaction(
      'rw',
      this.database.prompts,
      this.database.referenceAssets,
      async () => {
        await this.database.referenceAssets.where('promptId').equals(promptId).delete();
        await this.database.prompts.delete(promptId);
      },
    );
  }

  async putComponent(component: PromptComponent): Promise<void> {
    await this.database.components.put(component);
  }

  async deleteComponent(componentId: string): Promise<void> {
    await this.database.components.delete(componentId);
  }

  async addAsset(
    promptId: string,
    file: File,
    referenceType: ReferenceType,
    notes = '',
  ): Promise<ReferenceAsset> {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error('Use a JPEG, PNG, WebP, or GIF image.');
    }
    if (file.size > MAX_ASSET_BYTES) throw new Error('Reference images must be 10 MB or smaller.');
    const asset: ReferenceAsset = {
      id: createId(),
      schemaVersion: 1,
      promptId,
      displayName: file.name.slice(0, 200),
      notes: notes.slice(0, 2000),
      referenceType,
      mimeType: file.type,
      size: file.size,
      createdAt: new Date().toISOString(),
      blob: file,
    };
    await this.database.referenceAssets.add(asset);
    return asset;
  }

  async deleteAsset(assetId: string): Promise<void> {
    await this.database.referenceAssets.delete(assetId);
  }

  async putSettings(settings: Settings): Promise<void> {
    await this.database.settings.put(settings);
  }

  async importData(payload: ImportPayload): Promise<void> {
    await this.database.transaction(
      'rw',
      this.database.prompts,
      this.database.components,
      this.database.referenceAssets,
      this.database.settings,
      async () => {
        await this.database.prompts.bulkPut(payload.prompts);
        await this.database.components.bulkPut(payload.components);
        await this.database.referenceAssets.bulkPut(payload.referenceAssets);
        await this.database.settings.put(payload.settings);
      },
    );
  }

  async removeSampleData(): Promise<void> {
    await this.database.transaction(
      'rw',
      this.database.prompts,
      this.database.components,
      this.database.settings,
      async () => {
        const promptIds = (await this.database.prompts.toArray())
          .filter((item) => item.isSample)
          .map((item) => item.id);
        const componentIds = (await this.database.components.toArray())
          .filter((item) => item.isSample)
          .map((item) => item.id);
        await this.database.prompts.bulkDelete(promptIds);
        await this.database.components.bulkDelete(componentIds);
        const settings = (await this.database.settings.get('app')) ?? DEFAULT_SETTINGS;
        await this.database.settings.put({ ...settings, sampleDataDismissed: true });
      },
    );
  }

  async reset(theme: Settings['theme']): Promise<void> {
    await this.database.transaction(
      'rw',
      this.database.prompts,
      this.database.components,
      this.database.referenceAssets,
      this.database.settings,
      async () => {
        await Promise.all([
          this.database.prompts.clear(),
          this.database.components.clear(),
          this.database.referenceAssets.clear(),
          this.database.settings.clear(),
        ]);
        await this.database.settings.add({
          ...DEFAULT_SETTINGS,
          theme,
          sampleDataDismissed: true,
        });
      },
    );
  }
}

export const repository = new PromptRepository();
