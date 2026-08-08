import { Copy, MoreHorizontal, Pencil, Star, Trash2 } from 'lucide-react';
import type { Prompt } from '../domain/types';
import { MODEL_PRESETS } from '../domain/types';
import { Badge, IconButton } from './ui';

export function PromptCard({
  prompt,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFavorite,
}: {
  prompt: Prompt;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}) {
  const model =
    MODEL_PRESETS.find((preset) => preset.id === prompt.modelPresetId)?.name ??
    prompt.modelPresetId;
  return (
    <article className="prompt-card">
      <div className="prompt-card__topline">
        <Badge tone="accent">{prompt.category}</Badge>
        <IconButton
          label={prompt.favorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={onToggleFavorite}
        >
          <Star size={18} fill={prompt.favorite ? 'currentColor' : 'none'} />
        </IconButton>
      </div>
      <button className="prompt-card__body" onClick={onEdit}>
        <h3>{prompt.title}</h3>
        <p>{prompt.description || prompt.promptText}</p>
      </button>
      <div className="prompt-card__meta">
        <span>{model}</span>
        <span>v{prompt.versions.at(-1)?.versionNumber ?? 1}</span>
        <span>{new Date(prompt.updatedAt).toLocaleDateString()}</span>
      </div>
      <div className="prompt-card__tags">
        {prompt.tags.slice(0, 4).map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
      </div>
      <div className="prompt-card__actions">
        <IconButton label={`Edit ${prompt.title}`} onClick={onEdit}>
          <Pencil size={16} />
        </IconButton>
        <IconButton label={`Duplicate ${prompt.title}`} onClick={onDuplicate}>
          <Copy size={16} />
        </IconButton>
        <IconButton label={`Delete ${prompt.title}`} onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
        <MoreHorizontal size={16} aria-hidden="true" className="prompt-card__decorator" />
      </div>
    </article>
  );
}
