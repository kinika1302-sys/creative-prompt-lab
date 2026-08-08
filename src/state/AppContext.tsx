import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createComponent, editComponent, type ComponentDraft } from '../domain/components';
import { parseBackupJson } from '../domain/importExport';
import {
  createPrompt,
  duplicatePrompt,
  editPrompt,
  restorePromptVersion,
  togglePromptFavorite,
} from '../domain/prompts';
import type { Prompt, PromptDraft, ReferenceType, Settings } from '../domain/types';
import {
  repository,
  type DatabaseSnapshot,
  type PromptRepository,
} from '../persistence/repository';

interface AppState extends DatabaseSnapshot {
  loading: boolean;
  error: string | null;
}

interface AppActions {
  dismissError: () => void;
  reload: () => Promise<void>;
  savePrompt: (draft: PromptDraft, id?: string) => Promise<Prompt>;
  deletePrompt: (id: string) => Promise<void>;
  duplicatePrompt: (id: string) => Promise<Prompt>;
  toggleFavorite: (id: string) => Promise<void>;
  restoreVersion: (promptId: string, versionId: string) => Promise<void>;
  saveComponent: (draft: ComponentDraft, id?: string) => Promise<void>;
  deleteComponent: (id: string) => Promise<void>;
  addAsset: (promptId: string, file: File, type: ReferenceType, notes?: string) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  updateSettings: (changes: Partial<Omit<Settings, 'id' | 'schemaVersion'>>) => Promise<void>;
  importBackup: (text: string) => Promise<number>;
  removeSampleData: () => Promise<void>;
  resetData: () => Promise<void>;
}

const initialState: AppState = {
  prompts: [],
  components: [],
  referenceAssets: [],
  settings: {
    id: 'app',
    schemaVersion: 1,
    theme: 'system',
    sampleDataDismissed: false,
  },
  loading: true,
  error: null,
};

const AppContext = createContext<(AppState & AppActions) | null>(null);

export function AppProvider({
  children,
  dataRepository = repository,
}: {
  children: ReactNode;
  dataRepository?: PromptRepository;
}) {
  const [state, setState] = useState<AppState>(initialState);

  const reportError = useCallback((error: unknown) => {
    const message =
      error instanceof Error ? error.message : 'An unexpected local storage error occurred.';
    setState((current) => ({ ...current, error: message, loading: false }));
  }, []);

  const reload = useCallback(async () => {
    try {
      const snapshot = await dataRepository.load();
      setState((current) => ({ ...snapshot, loading: false, error: current.error }));
    } catch (error) {
      reportError(error);
    }
  }, [dataRepository, reportError]);

  useEffect(() => void reload(), [reload]);

  useEffect(() => {
    const root = document.documentElement;
    const theme = state.settings.theme;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [state.settings.theme]);

  const actions = useMemo<AppActions>(
    () => ({
      dismissError: () => setState((current) => ({ ...current, error: null })),
      reload,
      savePrompt: async (draft, id) => {
        try {
          const existing = id ? state.prompts.find((prompt) => prompt.id === id) : undefined;
          if (id && !existing) throw new Error('This prompt no longer exists.');
          const prompt = existing ? editPrompt(existing, draft) : createPrompt(draft);
          await dataRepository.putPrompt(prompt);
          await reload();
          return prompt;
        } catch (error) {
          reportError(error);
          throw error;
        }
      },
      deletePrompt: async (id) => {
        try {
          await dataRepository.deletePrompt(id);
          await reload();
        } catch (error) {
          reportError(error);
        }
      },
      duplicatePrompt: async (id) => {
        const source = state.prompts.find((prompt) => prompt.id === id);
        if (!source) throw new Error('This prompt no longer exists.');
        const prompt = duplicatePrompt(source);
        await dataRepository.putPrompt(prompt);
        await reload();
        return prompt;
      },
      toggleFavorite: async (id) => {
        const prompt = state.prompts.find((item) => item.id === id);
        if (!prompt) return;
        await dataRepository.putPrompt(togglePromptFavorite(prompt));
        await reload();
      },
      restoreVersion: async (promptId, versionId) => {
        const prompt = state.prompts.find((item) => item.id === promptId);
        if (!prompt) throw new Error('This prompt no longer exists.');
        await dataRepository.putPrompt(restorePromptVersion(prompt, versionId));
        await reload();
      },
      saveComponent: async (draft, id) => {
        const existing = id ? state.components.find((item) => item.id === id) : undefined;
        if (id && !existing) throw new Error('This component no longer exists.');
        await dataRepository.putComponent(
          existing ? editComponent(existing, draft) : createComponent(draft),
        );
        await reload();
      },
      deleteComponent: async (id) => {
        await dataRepository.deleteComponent(id);
        await reload();
      },
      addAsset: async (promptId, file, type, notes) => {
        await dataRepository.addAsset(promptId, file, type, notes);
        await reload();
      },
      deleteAsset: async (id) => {
        await dataRepository.deleteAsset(id);
        await reload();
      },
      updateSettings: async (changes) => {
        await dataRepository.putSettings({ ...state.settings, ...changes });
        await reload();
      },
      importBackup: async (text) => {
        const existingIds = new Set([
          ...state.prompts.flatMap((prompt) => [
            prompt.id,
            ...prompt.versions.map((version) => version.id),
          ]),
          ...state.components.map((component) => component.id),
          ...state.referenceAssets.map((asset) => asset.id),
        ]);
        const payload = parseBackupJson(text, existingIds);
        await dataRepository.importData(payload);
        await reload();
        return payload.prompts.length + payload.components.length + payload.referenceAssets.length;
      },
      removeSampleData: async () => {
        await dataRepository.removeSampleData();
        await reload();
      },
      resetData: async () => {
        await dataRepository.reset(state.settings.theme);
        await reload();
      },
    }),
    [dataRepository, reload, reportError, state],
  );

  return <AppContext.Provider value={{ ...state, ...actions }}>{children}</AppContext.Provider>;
}

export function useApp(): AppState & AppActions {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider.');
  return value;
}
