import { z } from 'zod';
import { COMPONENT_CATEGORIES, PROMPT_CATEGORIES, REFERENCE_TYPES } from './types';

const isoDate = z.string().datetime({ offset: true });
const id = z.string().uuid();
const tags = z.array(z.string().trim().min(1).max(40)).max(30);

export const promptContentSchema = z
  .object({
    title: z.string().trim().min(1, 'A title is required.').max(120),
    description: z.string().trim().max(500),
    promptText: z.string().trim().min(1, 'Prompt text is required.').max(50_000),
    negativePrompt: z.string().max(20_000),
    modelPresetId: z.string().min(1).max(100),
    category: z.enum(PROMPT_CATEGORIES),
    tags,
    aspectRatio: z.string().trim().max(40),
    notes: z.string().max(20_000),
  })
  .strict();

export const promptVersionSchema = z
  .object({
    id,
    promptId: id,
    versionNumber: z.number().int().positive(),
    createdAt: isoDate,
    reason: z.enum(['created', 'edited', 'restored', 'imported']),
    snapshot: promptContentSchema,
  })
  .strict();

export const promptSchema = promptContentSchema
  .extend({
    id,
    schemaVersion: z.literal(1),
    favorite: z.boolean(),
    isSample: z.boolean().optional(),
    createdAt: isoDate,
    updatedAt: isoDate,
    versions: z.array(promptVersionSchema).min(1).max(10_000),
  })
  .strict();

export const componentSchema = z
  .object({
    id,
    schemaVersion: z.literal(1),
    name: z.string().trim().min(1).max(100),
    category: z.enum(COMPONENT_CATEGORIES),
    text: z.string().trim().min(1).max(20_000),
    tags,
    isSample: z.boolean().optional(),
    createdAt: isoDate,
    updatedAt: isoDate,
  })
  .strict();

export const referenceAssetMetadataSchema = z
  .object({
    id,
    schemaVersion: z.literal(1),
    promptId: id,
    displayName: z.string().trim().min(1).max(200),
    notes: z.string().max(2_000),
    referenceType: z.enum(REFERENCE_TYPES),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
    size: z
      .number()
      .int()
      .nonnegative()
      .max(10 * 1024 * 1024),
    createdAt: isoDate,
    dataBase64: z.string().max(15_000_000).optional(),
  })
  .strict();

export const settingsSchema = z
  .object({
    id: z.literal('app'),
    schemaVersion: z.literal(1),
    theme: z.enum(['light', 'dark', 'system']),
    sampleDataDismissed: z.boolean(),
  })
  .strict();

export const backupV1Schema = z
  .object({
    formatVersion: z.literal(1),
    exportedAt: isoDate,
    appVersion: z.string().max(30),
    prompts: z.array(promptSchema).max(100_000),
    components: z.array(componentSchema).max(100_000),
    referenceAssets: z.array(referenceAssetMetadataSchema).max(10_000),
    settings: settingsSchema,
  })
  .strict();
