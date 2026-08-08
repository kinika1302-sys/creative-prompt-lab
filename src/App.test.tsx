import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';
import { CreativePromptDatabase } from './persistence/db';
import { PromptRepository } from './persistence/repository';
import { AppProvider } from './state/AppContext';

const databases: CreativePromptDatabase[] = [];

afterEach(async () => {
  await Promise.all(databases.splice(0).map((database) => database.delete()));
});

describe('core user flow', () => {
  it('creates a prompt, saves it, and finds it in the library', async () => {
    const database = new CreativePromptDatabase(`ui-${crypto.randomUUID()}`);
    databases.push(database);
    const dataRepository = new PromptRepository(database);
    render(
      <AppProvider dataRepository={dataRepository}>
        <App />
      </AppProvider>,
    );

    expect(await screen.findByRole('heading', { name: /make every prompt/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /new prompt/i })[0]!);
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/title/i), {
      target: { value: 'My test prompt' },
    });
    fireEvent.change(within(dialog).getByLabelText(/main prompt/i), {
      target: { value: 'A useful local test prompt' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /save prompt/i }));
    await waitFor(() =>
      expect(within(screen.getByRole('dialog')).getByText(/saved versions/i)).toBeInTheDocument(),
    );
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /close dialog/i }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Prompt library' }));
    fireEvent.change(screen.getByLabelText('Search prompts'), {
      target: { value: 'useful local' },
    });
    expect(await screen.findByRole('heading', { name: 'My test prompt' })).toBeInTheDocument();
  });
});
