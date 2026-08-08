import { Database, Download, Info, Moon, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { serializeBackup } from '../domain/importExport';
import type { Prompt, PromptComponent, ReferenceAsset, Settings } from '../domain/types';
import { Button, Dialog, Field } from '../components/ui';

function download(contents: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function SettingsPage({
  prompts,
  components,
  assets,
  settings,
  onUpdateSettings,
  onImport,
  onRemoveSamples,
  onReset,
}: {
  prompts: Prompt[];
  components: PromptComponent[];
  assets: ReferenceAsset[];
  settings: Settings;
  onUpdateSettings: (changes: Partial<Omit<Settings, 'id' | 'schemaVersion'>>) => Promise<void>;
  onImport: (text: string) => Promise<number>;
  onRemoveSamples: () => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [message, setMessage] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const exportBackup = async () => {
    const json = await serializeBackup(prompts, components, assets, settings);
    download(json, `creative-prompt-lab-backup-${new Date().toISOString().slice(0, 10)}.json`);
    setMessage('Backup downloaded. Store it somewhere safe.');
  };

  return (
    <div className="page settings-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Your workspace, your rules</p>
          <h1>Settings</h1>
          <p>
            Choose an appearance, back up local data, or review how the application protects your
            work.
          </p>
        </div>
      </header>
      {message && (
        <div className="success-banner" role="status">
          {message}
          <button onClick={() => setMessage('')}>Dismiss</button>
        </div>
      )}
      <div className="settings-grid">
        <section className="panel settings-card">
          <div className="settings-card__icon">
            <Sun size={19} />
            <Moon size={15} />
          </div>
          <div>
            <p className="eyebrow">Appearance</p>
            <h2>Theme preference</h2>
            <p>Use a light or dark workspace, or follow this device.</p>
          </div>
          <div className="segmented" role="radiogroup" aria-label="Theme preference">
            {(['light', 'dark', 'system'] as const).map((theme) => (
              <button
                key={theme}
                role="radio"
                aria-checked={settings.theme === theme}
                className={settings.theme === theme ? 'is-active' : ''}
                onClick={() => void onUpdateSettings({ theme })}
              >
                {theme}
              </button>
            ))}
          </div>
        </section>
        <section className="panel settings-card">
          <div className="settings-card__icon">
            <Database size={20} />
          </div>
          <div>
            <p className="eyebrow">Backup</p>
            <h2>Export everything</h2>
            <p>
              Download prompts, version history, components, settings, and embedded reference images
              in one versioned JSON file.
            </p>
          </div>
          <Button variant="secondary" onClick={() => void exportBackup()}>
            <Download size={16} /> Download full backup
          </Button>
        </section>
        <section className="panel settings-card">
          <div className="settings-card__icon">
            <Upload size={20} />
          </div>
          <div>
            <p className="eyebrow">Restore</p>
            <h2>Merge a backup</h2>
            <p>
              Validated records are merged with this library. ID collisions are remapped; existing
              data is never silently replaced.
            </p>
          </div>
          <label className="button button--secondary button--medium">
            <Upload size={16} /> Select JSON backup
            <input
              hidden
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void file
                  .text()
                  .then(onImport)
                  .then((count) =>
                    setMessage(`Imported ${count} records. Existing data was preserved.`),
                  )
                  .catch((error: unknown) =>
                    setMessage(
                      error instanceof Error ? `Import failed: ${error.message}` : 'Import failed.',
                    ),
                  )
                  .finally(() => {
                    event.target.value = '';
                  });
              }}
            />
          </label>
        </section>
        <section className="panel settings-card">
          <div className="settings-card__icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="eyebrow">Privacy</p>
            <h2>Local by default</h2>
            <p>
              Core data remains in this browser's IndexedDB. Creative Prompt Lab has no account
              system, telemetry, remote database, or paid API dependency.
            </p>
          </div>
          <span className="privacy-status">No network upload in core workflows</span>
        </section>
        {prompts.some((prompt) => prompt.isSample) ||
        components.some((component) => component.isSample) ? (
          <section className="panel settings-card">
            <div className="settings-card__icon">
              <Info size={20} />
            </div>
            <div>
              <p className="eyebrow">Sample content</p>
              <h2>Remove illustrative samples</h2>
              <p>
                Delete only records clearly labeled as samples. Your own prompts and components
                remain untouched.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                if (window.confirm('Remove all illustrative sample prompts and components?'))
                  void onRemoveSamples().then(() => setMessage('Sample content removed.'));
              }}
            >
              Remove sample data
            </Button>
          </section>
        ) : null}
        <section className="panel settings-card settings-card--danger">
          <div className="settings-card__icon">
            <Trash2 size={20} />
          </div>
          <div>
            <p className="eyebrow">Danger zone</p>
            <h2>Reset local data</h2>
            <p>
              Permanently delete prompts, history, components, and reference images from this
              browser. Export a backup first.
            </p>
          </div>
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <Trash2 size={16} /> Reset workspace
          </Button>
        </section>
      </div>
      <section className="app-info">
        <div className="brand-mark brand-mark--small">
          C<span>P</span>
        </div>
        <div>
          <strong>Creative Prompt Lab</strong>
          <span>Version 0.1.0 · Early-stage open-source release · MIT License</span>
        </div>
      </section>
      <Dialog
        open={resetOpen}
        onClose={() => {
          setResetOpen(false);
          setConfirmation('');
        }}
        title="Reset this local workspace?"
        description="This cannot be undone without a backup."
      >
        <div className="reset-dialog">
          <p>
            All prompts, version history, reusable components, and reference images stored by this
            app in this browser will be deleted.
          </p>
          <Field label="Type DELETE to confirm">
            <input
              autoComplete="off"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </Field>
          <div className="button-row">
            <Button
              variant="danger"
              disabled={confirmation !== 'DELETE'}
              onClick={() =>
                void onReset().then(() => {
                  setResetOpen(false);
                  setConfirmation('');
                  setMessage('Local application data was reset.');
                })
              }
            >
              Permanently reset
            </Button>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
