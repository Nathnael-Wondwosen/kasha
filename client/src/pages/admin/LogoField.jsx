import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { DEFAULT_LOGO } from '../../components/BrandLogo.jsx';
import { Button, Field, uploadImage } from './ui.jsx';

/** Upload or reset the site logo. The change is published with "Save & publish". */
export default function LogoField({ value, onChange, notify }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(apiRequest, file));
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setUploading(false);
      // Lets the same file be picked again after a failed upload.
      fileRef.current.value = '';
    }
  };

  return (
    <Field label="Logo" hint="JPG, PNG or WebP. A square PNG with a transparent background looks best." className="sm:col-span-2">
      <div className="flex flex-wrap items-center gap-4">
        {/* Previewed on light and dark, because the header uses both. */}
        {['bg-white ring-1 ring-slate-200', 'bg-navy-950'].map((bg) => (
          <span key={bg} className={`flex h-16 w-16 items-center justify-center rounded-lg ${bg}`}>
            <img src={value || DEFAULT_LOGO} alt="" className="h-12 w-12 object-contain" />
          </span>
        ))}
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="secondary" icon={ImagePlus} loading={uploading} onClick={() => fileRef.current?.click()}>Upload logo</Button>
          {value && <Button type="button" size="sm" variant="secondary" onClick={() => onChange('')}>Use standard logo</Button>}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </Field>
  );
}
