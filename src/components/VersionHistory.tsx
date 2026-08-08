import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { comparePromptVersions } from '../domain/prompts';
import type { Prompt } from '../domain/types';
import { Badge, Button, Dialog } from './ui';

export function VersionHistory({
  prompt,
  open,
  onClose,
  onRestore,
}: {
  prompt: Prompt;
  open: boolean;
  onClose: () => void;
  onRestore: (versionId: string) => Promise<void>;
}) {
  const versions = useMemo(
    () => [...prompt.versions].sort((a, b) => b.versionNumber - a.versionNumber),
    [prompt.versions],
  );
  const [leftId, setLeftId] = useState(versions[1]?.id ?? versions[0]?.id ?? '');
  const [rightId, setRightId] = useState(versions[0]?.id ?? '');
  useEffect(() => {
    if (!open) return;
    setLeftId(versions[1]?.id ?? versions[0]?.id ?? '');
    setRightId(versions[0]?.id ?? '');
  }, [open, versions]);
  const left = versions.find((version) => version.id === leftId) ?? versions[0];
  const right = versions.find((version) => version.id === rightId) ?? versions[0];
  const diff = useMemo(
    () => (left && right ? comparePromptVersions(left, right) : []),
    [left, right],
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Version history"
      description={`${prompt.title} · ${versions.length} saved versions`}
      wide
    >
      <div className="version-layout">
        <ol className="version-list" aria-label="Prompt versions">
          {versions.map((version, index) => (
            <li key={version.id} className={index === 0 ? 'version-list__item--current' : ''}>
              <div>
                <strong>Version {version.versionNumber}</strong>
                {index === 0 && <Badge tone="success">Current</Badge>}
                <span>{new Date(version.createdAt).toLocaleString()}</span>
                <small>{version.reason}</small>
              </div>
              {index > 0 && (
                <Button variant="ghost" size="small" onClick={() => void onRestore(version.id)}>
                  <RotateCcw size={14} /> Restore
                </Button>
              )}
            </li>
          ))}
        </ol>
        <section className="diff-panel" aria-labelledby="compare-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Comparison</p>
              <h3 id="compare-heading">What changed</h3>
            </div>
          </div>
          <div className="compare-selects">
            <label>
              From
              <select value={leftId} onChange={(event) => setLeftId(event.target.value)}>
                {versions.map((version) => (
                  <option value={version.id} key={version.id}>
                    Version {version.versionNumber}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To
              <select value={rightId} onChange={(event) => setRightId(event.target.value)}>
                {versions.map((version) => (
                  <option value={version.id} key={version.id}>
                    Version {version.versionNumber}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="diff-copy" aria-label="Prompt text changes">
            {diff.map((segment, index) => (
              <span className={`diff diff--${segment.kind}`} key={`${segment.kind}-${index}`}>
                {segment.value}
              </span>
            ))}
          </div>
          <div className="diff-legend">
            <span>
              <i className="legend-added" />
              Added
            </span>
            <span>
              <i className="legend-removed" />
              Removed
            </span>
          </div>
        </section>
      </div>
    </Dialog>
  );
}
