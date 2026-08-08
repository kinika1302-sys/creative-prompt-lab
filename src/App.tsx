import {
  Blocks,
  FlaskConical,
  LayoutDashboard,
  Library,
  Menu,
  Plus,
  Settings as SettingsIcon,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { PromptEditor } from './components/PromptEditor';
import { Button, ErrorBanner, LoadingView } from './components/ui';
import type { Prompt } from './domain/types';
import { Dashboard } from './pages/Dashboard';
import { ComponentsPage } from './pages/ComponentsPage';
import { PromptLibrary } from './pages/PromptLibrary';
import { SettingsPage } from './pages/SettingsPage';
import { useApp } from './state/AppContext';

type View = 'dashboard' | 'library' | 'components' | 'settings';

const navigation = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'library' as const, label: 'Prompt library', icon: Library },
  { id: 'components' as const, label: 'Components', icon: Blocks },
  { id: 'settings' as const, label: 'Settings', icon: SettingsIcon },
];

export default function App() {
  const app = useApp();
  const [view, setView] = useState<View>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorPromptId, setEditorPromptId] = useState<string | undefined>();
  const selectedPrompt = app.prompts.find((prompt) => prompt.id === editorPromptId);

  const openCreate = () => {
    setEditorPromptId(undefined);
    setEditorOpen(true);
  };
  const openPrompt = (id: string) => {
    setEditorPromptId(id);
    setEditorOpen(true);
  };
  const navigate = (next: View) => {
    setView(next);
    setMobileNavOpen(false);
  };

  const savePrompt = async (...args: Parameters<typeof app.savePrompt>): Promise<Prompt> => {
    const prompt = await app.savePrompt(...args);
    setEditorPromptId(prompt.id);
    return prompt;
  };

  if (app.loading) return <LoadingView />;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="brand-mark">
            C<span>P</span>
          </div>
          <div>
            <strong>Creative Prompt</strong>
            <span>LAB · LOCAL-FIRST</span>
          </div>
          <button
            className="mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={view === id ? 'is-active' : ''}
              onClick={() => navigate(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar__footer">
          <div className="privacy-pill">
            <FlaskConical size={16} />
            <div>
              <strong>Private workspace</strong>
              <span>Stored on this device</span>
            </div>
          </div>
          <span>v0.1.0 · MIT</span>
        </div>
      </aside>
      {mobileNavOpen && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <div className="app-main">
        <header className="topbar">
          <button
            className="menu-button"
            aria-label="Open navigation"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="topbar__crumb">
            <span>Creative Prompt Lab</span>
            <strong>{navigation.find((item) => item.id === view)?.label}</strong>
          </div>
          <Button size="small" onClick={openCreate}>
            <Plus size={15} /> New prompt
          </Button>
        </header>
        {app.error && <ErrorBanner message={app.error} onDismiss={app.dismissError} />}
        <main id="main-content">
          {view === 'dashboard' && (
            <Dashboard
              prompts={app.prompts}
              onCreate={openCreate}
              onOpenPrompt={openPrompt}
              onOpenLibrary={() => navigate('library')}
            />
          )}
          {view === 'library' && (
            <PromptLibrary
              prompts={app.prompts}
              onCreate={openCreate}
              onEdit={openPrompt}
              onDuplicate={(id) =>
                void app.duplicatePrompt(id).then((prompt) => openPrompt(prompt.id))
              }
              onDelete={(id) => {
                const prompt = app.prompts.find((item) => item.id === id);
                if (
                  prompt &&
                  window.confirm(`Delete “${prompt.title}” and its local reference images?`)
                )
                  void app.deletePrompt(id);
              }}
              onToggleFavorite={(id) => void app.toggleFavorite(id)}
            />
          )}
          {view === 'components' && (
            <ComponentsPage
              components={app.components}
              onSave={app.saveComponent}
              onDelete={(id) => {
                const component = app.components.find((item) => item.id === id);
                if (component && window.confirm(`Delete component “${component.name}”?`))
                  void app.deleteComponent(id);
              }}
            />
          )}
          {view === 'settings' && (
            <SettingsPage
              prompts={app.prompts}
              components={app.components}
              assets={app.referenceAssets}
              settings={app.settings}
              onUpdateSettings={app.updateSettings}
              onImport={app.importBackup}
              onRemoveSamples={app.removeSampleData}
              onReset={app.resetData}
            />
          )}
        </main>
      </div>
      <PromptEditor
        key={`${String(editorOpen)}-${selectedPrompt?.id ?? 'new'}-${selectedPrompt?.updatedAt ?? ''}`}
        open={editorOpen}
        prompt={selectedPrompt}
        components={app.components}
        assets={
          selectedPrompt
            ? app.referenceAssets.filter((asset) => asset.promptId === selectedPrompt.id)
            : []
        }
        onClose={() => setEditorOpen(false)}
        onSave={savePrompt}
        onRestore={app.restoreVersion}
        onAddAsset={app.addAsset}
        onDeleteAsset={app.deleteAsset}
      />
    </div>
  );
}
