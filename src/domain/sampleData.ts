import { createComponent } from './components';
import { createPrompt } from './prompts';
import type { Prompt, PromptComponent, PromptDraft } from './types';

const samples: PromptDraft[] = [
  {
    title: 'Sample · Aurora tea campaign',
    description: 'Illustrative product advertising prompt with reusable variables.',
    promptText:
      'A studio advertising image of {{product}} on dark slate, a soft amber rim light, fine mist, restrained botanical accents, premium editorial composition, {{camera}}, {{aspect_ratio}}.',
    negativePrompt: 'No logos, no readable brand text, no distorted packaging, no extra products.',
    modelPresetId: 'generic-image',
    category: 'Advertising Creative',
    tags: ['sample', 'product', 'studio'],
    aspectRatio: '4:5',
    notes: 'Fictional illustrative sample. Adjust materials and lighting for the actual product.',
  },
  {
    title: 'Sample · Linen color edit',
    description: 'A focused image-editing instruction that protects product structure.',
    promptText:
      'Change only the fabric color to muted terracotta. Preserve weave, stitching, folds, shadows, perspective, and the original background exactly.',
    negativePrompt:
      'Do not change crop, silhouette, texture, lighting direction, or surrounding objects.',
    modelPresetId: 'generic-image',
    category: 'Image Editing',
    tags: ['sample', 'editing', 'consistency'],
    aspectRatio: 'Original',
    notes: 'Fictional illustrative sample.',
  },
  {
    title: 'Sample · Observatory reveal',
    description: 'Cinematic image-to-video movement plan.',
    promptText:
      'Begin on the supplied observatory still. Slow 6-second push-in as clouds drift left to right; the dome rotates subtly and a narrow light beam appears. Stable architecture, natural parallax, gentle ease-out.',
    negativePrompt: 'No camera shake, geometry warping, flicker, sudden cuts, or new buildings.',
    modelPresetId: 'generic-video',
    category: 'Image-to-Video',
    tags: ['sample', 'cinematic', 'motion'],
    aspectRatio: '16:9',
    notes: 'Fictional illustrative sample; model behavior is not guaranteed.',
  },
  {
    title: 'Sample · Paper city morning',
    description: 'Text-to-video scene with a simple shot progression.',
    promptText:
      'An intricate city made from folded cream paper at blue hour. One continuous street-level tracking shot, warm windows gradually illuminate, bicycles pass in the distance, light morning fog, tactile handcrafted style, 8 seconds.',
    negativePrompt:
      'No text, no rapid motion, no people close to camera, no collapsing structures.',
    modelPresetId: 'generic-video',
    category: 'Text-to-Video',
    tags: ['sample', 'worldbuilding', 'tracking-shot'],
    aspectRatio: '16:9',
    notes: 'Fictional illustrative sample.',
  },
  {
    title: 'Sample · Quiet greenhouse portrait',
    description: 'General image generation prompt emphasizing light and composition.',
    promptText:
      'A thoughtful botanist in a quiet greenhouse after rain, waist-up portrait, 85 mm perspective, soft window light through condensation, layered green depth, natural skin texture, calm documentary color palette.',
    negativePrompt:
      'No plastic skin, no exaggerated bokeh, no extra fingers, no text, no oversaturation.',
    modelPresetId: 'generic-image',
    category: 'Image Generation',
    tags: ['sample', 'portrait', 'natural-light'],
    aspectRatio: '3:4',
    notes: 'Fictional illustrative sample.',
  },
];

export function makeSamplePrompts(): Prompt[] {
  return samples.map((sample, index) => ({
    ...createPrompt(sample, new Date(Date.now() - index * 86_400_000).toISOString()),
    isSample: true,
  }));
}

export function makeSampleComponents(): PromptComponent[] {
  return [
    {
      name: 'Slow product orbit',
      category: 'Camera' as const,
      text: 'A slow 20-degree orbit with steady subject scale and gentle ease-in.',
      tags: ['sample', 'motion'],
    },
    {
      name: 'Soft north light',
      category: 'Lighting' as const,
      text: 'Large soft north-facing window light, subtle bounce fill, preserved shadow detail.',
      tags: ['sample', 'natural'],
    },
    {
      name: 'Identity guardrail',
      category: 'Character consistency' as const,
      text: 'Preserve facial proportions, hairstyle, age, wardrobe silhouette, and distinguishing details across every frame.',
      tags: ['sample', 'consistency'],
    },
  ].map((draft) => ({ ...createComponent(draft), isSample: true }));
}
