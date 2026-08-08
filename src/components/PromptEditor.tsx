import { Clock3, Copy, Download, History, Plus, Save } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { promptToMarkdown, promptToText } from '../domain/importExport';
import { extractVariables, renderVariables } from '../domain/variables';
import {
  MODEL_PRESETS,
  PROMPT_CATEGORIES,
  type Prompt,
  type PromptComponent,
  type PromptDraft,
  type ReferenceAsset,
  type ReferenceType,
} from '../domain/types';
import { ReferenceAssets } from './ReferenceAssets';
import { TagInput } from './TagInput';
import { VersionHistory } from './VersionHistory';
import { Button, Dialog, Field } from './ui';

const emptyDraft: PromptDraft = {
  title: '',
  description: '',
  promptText: '',
  negativePrompt: '',
  modelPresetId: 'generic-image',
  category: 'General',
  tags: [],
  aspectRatio: '',
  notes: '',
};

function promptDraft(prompt?: Prompt): PromptDraft {
  if (!prompt) return emptyDraft;
  return {
    title: prompt.title,
    description: prompt.description,
    promptText: prompt.promptText,
    negativePrompt: prompt.negativePrompt,
    modelPresetId: prompt.modelPresetId,
    category: prompt.category,
    tags: [...prompt.tags],
    aspectRatio: prompt.aspectRatio,
    notes: prompt.notes,
  };
}

function downloadFile(contents: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function PromptEditor({
  open,
  prompt,
  components,
  assets,
  onClose,
  onSave,
  onRestore,
  onAddAsset,
  onDeleteAsset,
}: {
  open: boolean;
  prompt?: Prompt;
  components: PromptComponent[];
  assets: ReferenceAsset[];
  onClose: () => void;
  onSave: (draft: PromptDraft, id?: string) => Promise<Prompt>;
  onRestore: (promptId: string, versionId: string) => Promise<void>;
  onAddAsset: (promptId: string, file: File, type: ReferenceType, notes: string) => Promise<void>;
  onDeleteAsset: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<PromptDraft>(() => promptDraft(prompt));
  const [saving, setSaving] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState('');
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const variables = useMemo(
    () => extractVariables(`${draft.promptText}\n${draft.negativePrompt}`),
    [draft.negativePrompt, draft.promptText],
  );
  const rendered = useMemo(
    () => renderVariables(draft.promptText, variableValues),
    [draft.promptText, variableValues],
  );

  const update = <K extends keyof PromptDraft>(key: K, value: PromptDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(draft, prompt?.id);
    } finally {
      setSaving(false);
    }
  };

  const addComponent = () => {
    const component = components.find((item) => item.id === selectedComponent);
    if (!component) return;
    update(
      'promptText',
      `${draft.promptText}${draft.promptText.trim() ? '\n\n' : ''}${component.text}`,
    );
    setSelectedComponent('');
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={prompt ? 'Edit prompt' : 'Create prompt'}
        description={
          prompt
            ? `Last saved ${new Date(prompt.updatedAt).toLocaleString()}`
            : 'Build a reusable prompt with structured metadata.'
        }
        wide
      >
        <form className="editor-form" onSubmit={(event) => void submit(event)}>
          <div className="editor-toolbar">
            <div className="editor-toolbar__status">
              <Clock3 size={15} />
              {prompt ? `${prompt.versions.length} saved versions` : 'Not saved yet'}
            </div>
            <div className="editor-toolbar__actions">
              {prompt && (
                <Button type="button" variant="ghost" onClick={() => setHistoryOpen(true)}>
                  <History size={16} /> History
                </Button>
              )}
              <Button type="submit" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving…' : 'Save prompt'}
              </Button>
            </div>
          </div>

          <section className="editor-section editor-section--primary">
            <div className="form-grid form-grid--2">
              <Field label="Title" required>
                <input
                  required
                  maxLength={120}
                  value={draft.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="e.g. Autumn product hero"
                />
              </Field>
              <Field label="Description">
                <input
                  maxLength={500}
                  value={draft.description}
                  onChange={(event) => update('description', event.target.value)}
                  placeholder="A short explanation of this prompt"
                />
              </Field>
              <Field label="Category">
                <select
                  value={draft.category}
                  onChange={(event) =>
                    update('category', event.target.value as PromptDraft['category'])
                  }
                >
                  {PROMPT_CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </Field>
              <Field
                label="Model preset"
                hint="Organizational labels; not official vendor presets."
              >
                <select
                  value={draft.modelPresetId}
                  onChange={(event) => update('modelPresetId', event.target.value)}
                >
                  {MODEL_PRESETS.map((model) => (
                    <option value={model.id} key={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Aspect ratio">
                <input
                  value={draft.aspectRatio}
                  onChange={(event) => update('aspectRatio', event.target.value)}
                  placeholder="16:9, 4:5, original…"
                />
              </Field>
              <Field label="Tags">
                <TagInput value={draft.tags} onChange={(tags) => update('tags', tags)} />
              </Field>
            </div>
            <Field
              label="Main prompt"
              required
              hint="Use simple variables such as {{subject}} or {{lighting}}."
            >
              <textarea
                className="prompt-textarea"
                required
                value={draft.promptText}
                onChange={(event) => update('promptText', event.target.value)}
                placeholder="Describe the subject, scene, camera, lighting, motion, and constraints…"
              />
            </Field>
            <div className="component-insert">
              <select
                aria-label="Reusable component"
                value={selectedComponent}
                onChange={(event) => setSelectedComponent(event.target.value)}
              >
                <option value="">Insert a reusable component…</option>
                {components.map((component) => (
                  <option value={component.id} key={component.id}>
                    {component.category} · {component.name}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="secondary"
                onClick={addComponent}
                disabled={!selectedComponent}
              >
                <Plus size={15} /> Add to prompt
              </Button>
            </div>
            <Field label="Negative constraints">
              <textarea
                value={draft.negativePrompt}
                onChange={(event) => update('negativePrompt', event.target.value)}
                placeholder="List visual defects, changes, or outcomes to avoid…"
              />
            </Field>
            <Field label="Notes">
              <textarea
                value={draft.notes}
                onChange={(event) => update('notes', event.target.value)}
                placeholder="Private workflow notes, experiment results, or reminders…"
              />
            </Field>
          </section>

          <section className="editor-section variables-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Safe template preview</p>
                <h3>Variables</h3>
              </div>
              <span>{variables.length} detected</span>
            </div>
            {variables.length ? (
              <div className="variables-layout">
                <div className="variable-fields">
                  {variables.map((variable) => (
                    <Field label={variable} key={variable}>
                      <input
                        value={variableValues[variable] ?? ''}
                        onChange={(event) =>
                          setVariableValues((current) => ({
                            ...current,
                            [variable]: event.target.value,
                          }))
                        }
                        placeholder={`Value for {{${variable}}}`}
                      />
                    </Field>
                  ))}
                </div>
                <div className="rendered-preview">
                  <div>
                    <strong>Rendered prompt</strong>
                    <Button
                      type="button"
                      variant="ghost"
                      size="small"
                      onClick={() => void navigator.clipboard.writeText(rendered)}
                    >
                      <Copy size={14} /> Copy
                    </Button>
                  </div>
                  <p>{rendered}</p>
                </div>
              </div>
            ) : (
              <p className="section-copy">
                Add variables with double braces—for example <code>{'{{product}}'}</code>. Missing
                values remain visible and no code is executed.
              </p>
            )}
          </section>

          {prompt && (
            <ReferenceAssets
              promptId={prompt.id}
              assets={assets}
              onAdd={onAddAsset}
              onDelete={onDeleteAsset}
            />
          )}

          {prompt && (
            <section className="editor-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Portable copy</p>
                  <h3>Export this prompt</h3>
                </div>
              </div>
              <div className="button-row">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    downloadFile(
                      JSON.stringify(prompt, null, 2),
                      `${prompt.id}.json`,
                      'application/json',
                    )
                  }
                >
                  <Download size={15} /> JSON
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    downloadFile(promptToMarkdown(prompt), `${prompt.id}.md`, 'text/markdown')
                  }
                >
                  <Download size={15} /> Markdown
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    downloadFile(promptToText(prompt), `${prompt.id}.txt`, 'text/plain')
                  }
                >
                  <Download size={15} /> Plain text
                </Button>
              </div>
            </section>
          )}
        </form>
      </Dialog>
      {prompt && (
        <VersionHistory
          prompt={prompt}
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          onRestore={async (versionId) => {
            if (
              !window.confirm(
                'Restore this version as a new current version? Newer history will be preserved.',
              )
            )
              return;
            await onRestore(prompt.id, versionId);
            setHistoryOpen(false);
          }}
        />
      )}
    </>
  );
}
