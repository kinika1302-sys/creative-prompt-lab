import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { COMPONENT_CATEGORIES, type PromptComponent } from '../domain/types';
import type { ComponentDraft } from '../domain/components';
import { TagInput } from '../components/TagInput';
import { Badge, Button, EmptyState, Field, IconButton } from '../components/ui';

const emptyDraft: ComponentDraft = { name: '', category: 'Camera', text: '', tags: [] };

export function ComponentsPage({
  components,
  onSave,
  onDelete,
}: {
  components: PromptComponent[];
  onSave: (draft: ComponentDraft, id?: string) => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | undefined>();
  const [draft, setDraft] = useState<ComponentDraft>(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return components
      .filter(
        (component) =>
          !normalized ||
          [component.name, component.text, component.category, ...component.tags]
            .join(' ')
            .toLocaleLowerCase()
            .includes(normalized),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [components, query]);

  const openCreate = () => {
    setEditingId(undefined);
    setDraft(emptyDraft);
    setFormOpen(true);
  };
  const openEdit = (component: PromptComponent) => {
    setEditingId(component.id);
    setDraft({
      name: component.name,
      category: component.category,
      text: component.text,
      tags: [...component.tags],
    });
    setFormOpen(true);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await onSave(draft, editingId);
    setFormOpen(false);
    setEditingId(undefined);
    setDraft(emptyDraft);
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Reusable building blocks</p>
          <h1>Prompt components</h1>
          <p>
            Save camera, lighting, motion, consistency, and style instructions once—then insert them
            while editing.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={17} /> New component
        </Button>
      </header>
      {formOpen && (
        <form className="inline-form" onSubmit={(event) => void submit(event)}>
          <div className="inline-form__header">
            <div>
              <p className="eyebrow">{editingId ? 'Update block' : 'Create block'}</p>
              <h2>{editingId ? 'Edit component' : 'New reusable component'}</h2>
            </div>
            <IconButton label="Close form" type="button" onClick={() => setFormOpen(false)}>
              <X size={18} />
            </IconButton>
          </div>
          <div className="form-grid form-grid--2">
            <Field label="Name" required>
              <input
                required
                value={draft.name}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, name: event.target.value }))
                }
              />
            </Field>
            <Field label="Category">
              <select
                value={draft.category}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    category: event.target.value as ComponentDraft['category'],
                  }))
                }
              >
                {COMPONENT_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Component text" required>
            <textarea
              required
              value={draft.text}
              onChange={(event) =>
                setDraft((current) => ({ ...current, text: event.target.value }))
              }
            />
          </Field>
          <Field label="Tags">
            <TagInput
              value={draft.tags}
              onChange={(tags) => setDraft((current) => ({ ...current, tags }))}
            />
          </Field>
          <div className="button-row">
            <Button type="submit">Save component</Button>
            <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      <label className="search-field search-field--compact">
        <Search size={18} />
        <input
          aria-label="Search components"
          placeholder="Search components…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {visible.length ? (
        <div className="component-grid">
          {visible.map((component) => (
            <article className="component-card" key={component.id}>
              <div className="component-card__heading">
                <Badge tone="accent">{component.category}</Badge>
                <div>
                  <IconButton label={`Edit ${component.name}`} onClick={() => openEdit(component)}>
                    <Pencil size={16} />
                  </IconButton>
                  <IconButton
                    label={`Delete ${component.name}`}
                    onClick={() => onDelete(component.id)}
                  >
                    <Trash2 size={16} />
                  </IconButton>
                </div>
              </div>
              <h3>{component.name}</h3>
              <p>{component.text}</p>
              <div className="prompt-card__tags">
                {component.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No components found"
          description={
            components.length
              ? 'Try a broader search.'
              : 'Create reusable prompt blocks for instructions you use often.'
          }
          action={!components.length && <Button onClick={openCreate}>Create component</Button>}
        />
      )}
    </div>
  );
}
