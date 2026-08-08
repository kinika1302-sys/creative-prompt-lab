import { ArrowRight, Box, Clock3, Heart, Plus, Sparkles } from 'lucide-react';
import type { Prompt } from '../domain/types';
import { PROMPT_CATEGORIES } from '../domain/types';
import { Badge, Button, EmptyState } from '../components/ui';

export function Dashboard({
  prompts,
  onCreate,
  onOpenPrompt,
  onOpenLibrary,
}: {
  prompts: Prompt[];
  onCreate: () => void;
  onOpenPrompt: (id: string) => void;
  onOpenLibrary: () => void;
}) {
  const recent = [...prompts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const categoryCounts = PROMPT_CATEGORIES.map((category) => ({
    category,
    count: prompts.filter((prompt) => prompt.category === category).length,
  })).filter((item) => item.count > 0);

  return (
    <div className="page page--dashboard">
      <header className="dashboard-hero">
        <div>
          <Badge tone="accent">Local workspace</Badge>
          <h1>
            Make every prompt
            <br />
            worth finding again.
          </h1>
          <p>
            Organize ideas, preserve experiments, compare versions, and keep every creative
            reference private on this device.
          </p>
          <div className="button-row">
            <Button onClick={onCreate}>
              <Plus size={17} /> Create prompt
            </Button>
            <Button variant="secondary" onClick={onOpenLibrary}>
              Browse library <ArrowRight size={16} />
            </Button>
          </div>
        </div>
        <div className="hero-object" aria-hidden="true">
          <div className="hero-object__card hero-object__card--back">
            <span>VARIABLES</span>
            <code>{'{{lighting}}'}</code>
          </div>
          <div className="hero-object__card hero-object__card--front">
            <Sparkles size={20} />
            <strong>Creative Prompt Lab</strong>
            <p>
              Private by default.
              <br />
              Useful by design.
            </p>
            <i />
          </div>
        </div>
      </header>

      <section className="stats-grid" aria-label="Library summary">
        <article>
          <span className="stat-icon">
            <Box size={18} />
          </span>
          <div>
            <strong>{prompts.length}</strong>
            <span>Total prompts</span>
          </div>
        </article>
        <article>
          <span className="stat-icon">
            <Heart size={18} />
          </span>
          <div>
            <strong>{prompts.filter((prompt) => prompt.favorite).length}</strong>
            <span>Favorites</span>
          </div>
        </article>
        <article>
          <span className="stat-icon">
            <Clock3 size={18} />
          </span>
          <div>
            <strong>{prompts.reduce((sum, prompt) => sum + prompt.versions.length, 0)}</strong>
            <span>Saved versions</span>
          </div>
        </article>
        <article>
          <span className="stat-icon">
            <Sparkles size={18} />
          </span>
          <div>
            <strong>{categoryCounts.length}</strong>
            <span>Active categories</span>
          </div>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Pick up where you left off</p>
              <h2>Recently edited</h2>
            </div>
            {recent.length > 0 && (
              <Button variant="ghost" size="small" onClick={onOpenLibrary}>
                View all <ArrowRight size={14} />
              </Button>
            )}
          </div>
          {recent.length ? (
            <div className="recent-list">
              {recent.map((prompt) => (
                <button key={prompt.id} onClick={() => onOpenPrompt(prompt.id)}>
                  <span className="recent-list__mark">
                    {prompt.title.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <strong>{prompt.title}</strong>
                    <span>
                      {prompt.category} · v{prompt.versions.at(-1)?.versionNumber ?? 1}
                    </span>
                  </div>
                  <time>{new Date(prompt.updatedAt).toLocaleDateString()}</time>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Your lab is ready"
              description="Create your first prompt to begin building a searchable, versioned library."
              action={<Button onClick={onCreate}>Create prompt</Button>}
            />
          )}
        </section>
        <section className="panel category-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Real local data</p>
              <h2>By category</h2>
            </div>
          </div>
          {categoryCounts.length ? (
            <div className="category-bars">
              {categoryCounts.map(({ category, count }) => (
                <div key={category}>
                  <div>
                    <span>{category}</span>
                    <strong>{count}</strong>
                  </div>
                  <span className="category-bars__track">
                    <i style={{ width: `${Math.max(8, (count / prompts.length) * 100)}%` }} />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="section-copy">Categories will appear as you save prompts.</p>
          )}
        </section>
      </div>
      {prompts.some((prompt) => prompt.isSample) && (
        <p className="sample-note">
          Sample content is fictional and illustrative. Remove it any time from Settings.
        </p>
      )}
    </div>
  );
}
