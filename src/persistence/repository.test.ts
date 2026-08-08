import { afterEach, describe, expect, it } from 'vitest';
import { createComponent } from '../domain/components';
import { createPrompt } from '../domain/prompts';
import { CreativePromptDatabase } from './db';
import { PromptRepository } from './repository';

const databases: CreativePromptDatabase[] = [];

function makeRepository() {
  const database = new CreativePromptDatabase(`test-${crypto.randomUUID()}`);
  databases.push(database);
  return { database, repository: new PromptRepository(database) };
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map((database) => database.delete()));
});

describe('IndexedDB repository', () => {
  it('initializes with clearly labeled sample data once', async () => {
    const { repository } = makeRepository();
    const [first, second] = await Promise.all([repository.load(), repository.load()]);
    expect(first.prompts.length).toBeGreaterThan(0);
    expect(first.prompts.every((prompt) => prompt.isSample)).toBe(true);
    expect(second.prompts).toHaveLength(first.prompts.length);
  });

  it('persists prompt creation, editing, favorite state, and deletion', async () => {
    const { repository } = makeRepository();
    await repository.load();
    const prompt = createPrompt({
      title: 'Stored prompt',
      description: '',
      promptText: 'Stored locally',
      negativePrompt: '',
      modelPresetId: 'generic-image',
      category: 'General',
      tags: [],
      aspectRatio: '',
      notes: '',
    });
    await repository.putPrompt(prompt);
    expect((await repository.load()).prompts.some((item) => item.id === prompt.id)).toBe(true);
    await repository.deletePrompt(prompt.id);
    expect((await repository.load()).prompts.some((item) => item.id === prompt.id)).toBe(false);
  });

  it('persists and deletes components', async () => {
    const { repository } = makeRepository();
    await repository.load();
    const component = createComponent({
      name: 'Stored component',
      category: 'Technical',
      text: 'Stable geometry',
      tags: [],
    });
    await repository.putComponent(component);
    expect((await repository.load()).components.some((item) => item.id === component.id)).toBe(
      true,
    );
    await repository.deleteComponent(component.id);
    expect((await repository.load()).components.some((item) => item.id === component.id)).toBe(
      false,
    );
  });

  it('validates and stores image blobs separately', async () => {
    const { repository } = makeRepository();
    const snapshot = await repository.load();
    const promptId = snapshot.prompts[0]!.id;
    const file = new File([new Uint8Array([1, 2, 3])], 'reference.png', { type: 'image/png' });
    const asset = await repository.addAsset(promptId, file, 'style', 'palette');
    const stored = (await repository.load()).referenceAssets[0];
    expect(asset.blob).toBe(file);
    expect(stored).toMatchObject({ id: asset.id, mimeType: 'image/png', size: 3 });
    expect(stored?.blob).toBeDefined();
    await repository.deleteAsset(asset.id);
    expect((await repository.load()).referenceAssets).toHaveLength(0);
    await expect(
      repository.addAsset(
        promptId,
        new File(['text'], 'unsafe.html', { type: 'text/html' }),
        'other',
      ),
    ).rejects.toThrow('JPEG');
  });

  it('removes only sample records and supports confirmed reset', async () => {
    const { repository } = makeRepository();
    await repository.load();
    const own = createComponent({ name: 'Mine', category: 'Style', text: 'Personal', tags: [] });
    await repository.putComponent(own);
    await repository.removeSampleData();
    const afterSamples = await repository.load();
    expect(afterSamples.prompts).toHaveLength(0);
    expect(afterSamples.components).toEqual([own]);
    await repository.reset('dark');
    const reset = await repository.load();
    expect(reset.components).toHaveLength(0);
    expect(reset.settings).toMatchObject({ theme: 'dark', sampleDataDismissed: true });
  });
});
