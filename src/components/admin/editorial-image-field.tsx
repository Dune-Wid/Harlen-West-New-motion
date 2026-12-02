'use client';

import { useEffect, useState } from 'react';

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const VALID_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/** On submit, the accompanying server action validates the actual file bytes and uploads it. */
export function EditorialImageField({ currentSrc }: { currentSrc?: string | null }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  return (
    <div className="hw-catalog-field-full hw-editorial-photo-field">
      <input type="hidden" name="detail_image_path" value={currentSrc ?? ''} />
      <label htmlFor="hw-editorial-photo-upload">Editorial / detail photograph</label>
      <div className="hw-editorial-photo-layout">
        <div className="hw-editorial-photo-preview">
          {(preview || currentSrc) ? (
            // Blob previews are local, and storage URLs already pass server-side validation.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview || currentSrc || ''} alt="Editorial photograph preview" />
          ) : <div className="hw-editorial-photo-empty">NO PHOTO SELECTED</div>}
        </div>
        <div className="hw-editorial-photo-input">
          <input id="hw-editorial-photo-upload" type="file" name="detail_image_file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="hw-editorial-photo-help hw-editorial-photo-error"
            onChange={(event) => {
              setError('');
              const file = event.currentTarget.files?.[0];
              if (!file) { setPreview(null); setFilename(''); return; }
              if (!VALID_TYPES.has(file.type) || file.size === 0 || file.size > MAX_FILE_SIZE) {
                event.currentTarget.value = '';
                setPreview(null);
                setFilename('');
                setError('Choose a JPEG, PNG or WebP image no larger than 8 MB.');
                return;
              }
              setFilename(file.name);
              setPreview(URL.createObjectURL(file));
            }}
          />
          <p id="hw-editorial-photo-help">Browse your files. JPEG, PNG or WebP, up to 8 MB. The image uploads securely to Supabase when you {currentSrc ? 'save changes' : 'create the draft'}.</p>
          {filename && <p className="hw-editorial-photo-chosen">Selected: {filename}</p>}
          {currentSrc && <p>Leave the chooser empty to keep the current photograph.</p>}
          {!currentSrc && <p>Optional while drafting. You can add a photo later.</p>}
          {error && <p id="hw-editorial-photo-error" className="hw-editorial-photo-error" role="alert">{error}</p>}
        </div>
      </div>
    </div>
  );
}
