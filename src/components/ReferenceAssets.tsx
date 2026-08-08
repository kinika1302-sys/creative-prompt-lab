import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { REFERENCE_TYPES, type ReferenceAsset, type ReferenceType } from '../domain/types';
import { Field, IconButton } from './ui';

function AssetPreview({ asset, onDelete }: { asset: ReferenceAsset; onDelete: () => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const nextUrl = URL.createObjectURL(asset.blob);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [asset.blob]);
  return (
    <article className="asset-card">
      {url && <img src={url} alt={asset.displayName} />}
      <div>
        <strong>{asset.displayName}</strong>
        <span>
          {asset.referenceType} · {(asset.size / 1024).toFixed(0)} KB
        </span>
        {asset.notes && <small>{asset.notes}</small>}
      </div>
      <IconButton label={`Remove ${asset.displayName}`} onClick={onDelete}>
        <Trash2 size={16} />
      </IconButton>
    </article>
  );
}

export function ReferenceAssets({
  promptId,
  assets,
  onAdd,
  onDelete,
}: {
  promptId: string;
  assets: ReferenceAsset[];
  onAdd: (promptId: string, file: File, type: ReferenceType, notes: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [type, setType] = useState<ReferenceType>('other');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <section className="editor-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Local-only</p>
          <h3>Reference assets</h3>
        </div>
        <span>{assets.length} images</span>
      </div>
      <p className="section-copy">
        Images stay in this browser's IndexedDB and are never uploaded by Creative Prompt Lab.
      </p>
      <div className="asset-upload-row">
        <Field label="Reference type">
          <select value={type} onChange={(event) => setType(event.target.value as ReferenceType)}>
            {REFERENCE_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field label="Notes">
          <input
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="How should this reference be used?"
          />
        </Field>
        <label className={`button button--secondary button--medium ${busy ? 'is-disabled' : ''}`}>
          <ImagePlus size={16} /> Add image
          <input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setBusy(true);
              void onAdd(promptId, file, type, notes).finally(() => {
                setBusy(false);
                setNotes('');
                event.target.value = '';
              });
            }}
          />
        </label>
      </div>
      {assets.length > 0 && (
        <div className="asset-grid">
          {assets.map((asset) => (
            <AssetPreview key={asset.id} asset={asset} onDelete={() => void onDelete(asset.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
