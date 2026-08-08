import { Filter, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { filterAndSortPrompts } from '../domain/search';
import { MODEL_PRESETS, PROMPT_CATEGORIES, type Prompt, type PromptFilters } from '../domain/types';
import { PromptCard } from '../components/PromptCard';
import { Button, EmptyState } from '../components/ui';

const initialFilters: PromptFilters = {
  query: '',
  category: 'all',
  modelPresetId: 'all',
  tag: 'all',
  favoriteOnly: false,
  kind: 'all',
  sort: 'updated-desc',
};

export function PromptLibrary({
  prompts,
  onCreate,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFavorite,
}: {
  prompts: Prompt[];
  onCreate: () => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const tags = useMemo(
    () => [...new Set(prompts.flatMap((prompt) => prompt.tags))].sort(),
    [prompts],
  );
  const visible = useMemo(() => filterAndSortPrompts(prompts, filters), [filters, prompts]);
  const update = <K extends keyof PromptFilters>(key: K, value: PromptFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const hasFilters =
    filters.query ||
    filters.category !== 'all' ||
    filters.modelPresetId !== 'all' ||
    filters.tag !== 'all' ||
    filters.favoriteOnly ||
    filters.kind !== 'all';

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Your creative memory</p>
          <h1>Prompt library</h1>
          <p>Search every useful detail, then refine by workflow, model, tag, or favorite.</p>
        </div>
        <Button onClick={onCreate}>
          <Plus size={17} /> New prompt
        </Button>
      </header>
      <section className="filter-panel" aria-label="Prompt filters">
        <label className="search-field">
          <Search size={18} />
          <input
            value={filters.query}
            onChange={(event) => update('query', event.target.value)}
            placeholder="Search titles, prompt text, notes, or tags…"
            aria-label="Search prompts"
          />
          {filters.query && <button onClick={() => update('query', '')}>Clear</button>}
        </label>
        <div className="filter-grid">
          <label>
            <Filter size={15} />
            <span className="sr-only">Category</span>
            <select
              value={filters.category}
              onChange={(event) =>
                update('category', event.target.value as PromptFilters['category'])
              }
            >
              <option value="all">All categories</option>
              {PROMPT_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Model</span>
            <select
              value={filters.modelPresetId}
              onChange={(event) => update('modelPresetId', event.target.value)}
            >
              <option value="all">All model presets</option>
              {MODEL_PRESETS.map((model) => (
                <option value={model.id} key={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Tag</span>
            <select value={filters.tag} onChange={(event) => update('tag', event.target.value)}>
              <option value="all">All tags</option>
              {tags.map((tag) => (
                <option key={tag}>{tag}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Prompt type</span>
            <select
              value={filters.kind}
              onChange={(event) => update('kind', event.target.value as PromptFilters['kind'])}
            >
              <option value="all">Image & video</option>
              <option value="image">Image workflows</option>
              <option value="video">Video workflows</option>
            </select>
          </label>
          <label>
            <SlidersHorizontal size={15} />
            <span className="sr-only">Sort</span>
            <select
              value={filters.sort}
              onChange={(event) => update('sort', event.target.value as PromptFilters['sort'])}
            >
              <option value="updated-desc">Recently updated</option>
              <option value="updated-asc">Oldest updated</option>
              <option value="created-desc">Newest created</option>
              <option value="title-asc">Alphabetical</option>
            </select>
          </label>
          <label className="checkbox-filter">
            <input
              type="checkbox"
              checked={filters.favoriteOnly}
              onChange={(event) => update('favoriteOnly', event.target.checked)}
            />
            Favorites only
          </label>
        </div>
      </section>
      <div className="results-heading">
        <p>
          <strong>{visible.length}</strong> {visible.length === 1 ? 'prompt' : 'prompts'}
        </p>
        {hasFilters && (
          <Button variant="ghost" size="small" onClick={() => setFilters(initialFilters)}>
            Reset filters
          </Button>
        )}
      </div>
      {visible.length ? (
        <div className="prompt-grid">
          {visible.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onEdit={() => onEdit(prompt.id)}
              onDuplicate={() => onDuplicate(prompt.id)}
              onDelete={() => onDelete(prompt.id)}
              onToggleFavorite={() => onToggleFavorite(prompt.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={prompts.length ? 'No prompts match' : 'Build your prompt library'}
          description={
            prompts.length
              ? 'Try a broader search or reset one of the filters.'
              : 'Create a prompt with structured details, variables, and version history.'
          }
          action={
            prompts.length ? (
              <Button variant="secondary" onClick={() => setFilters(initialFilters)}>
                Reset filters
              </Button>
            ) : (
              <Button onClick={onCreate}>Create prompt</Button>
            )
          }
        />
      )}
    </div>
  );
}
