import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Eye, FolderOpen, Upload, X } from 'lucide-react';
import apiClient from '@/common/api/apiClient';
import { Select } from './Select';
import { Modal } from './Modal';
import { useToast } from '@/context/ToastContext';

const DEFAULT_FOLDERS = [
  { label: 'questions/', value: 'questions' },
  { label: 'courses/', value: 'courses' },
  { label: 'categories/', value: 'categories' },
  { label: 'profiles/', value: 'profiles' },
  { label: 'invoices/', value: 'invoices' },
  { label: 'general/', value: 'general' },
];

export interface ImageFolderUploaderProps {
  defaultFolder?: string;
  onUploaded: (url: string, folder: string) => void;
  label?: string;
  /** Current saved image path, so an existing upload can be previewed and removed. */
  value?: string;
}

function resolveImageSrc(url: string) {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  const api = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
  const origin = api.replace(/\/api\/?$/, '');
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

function fileNameFromUrl(url: string) {
  const clean = url.split('?')[0].split('#')[0];
  const name = decodeURIComponent(clean.split('/').pop() || 'image');
  return name || 'image';
}

export function ImageFolderUploader({
  defaultFolder = 'questions',
  onUploaded,
  label = 'Upload Image (Stored in Folder, No Base64)',
  value = '',
}: ImageFolderUploaderProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previousValueRef = useRef(value);
  const [folder, setFolder] = useState(defaultFolder);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  useEffect(() => {
    setImageFailed(false);
    if (previousValueRef.current && !value) {
      setLocalPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
    previousValueRef.current = value;
  }, [value]);

  const displaySrc = localPreview || resolveImageSrc(value);
  const hasImage = Boolean(value || localPreview);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setLocalPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setImageFailed(false);

    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await apiClient.post(`/upload?folder=${encodeURIComponent(folder)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.data?.url || `/uploads/${folder}/${file.name}`;
      onUploaded(url, folder);
      showToast(`Image saved to /uploads/${folder}/`, 'success');
    } catch {
      const previewPath = `/uploads/${folder}/${Date.now()}-${file.name}`;
      onUploaded(previewPath, folder);
      showToast(`Selected folder path: ${previewPath}`, 'info');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    setPreviewOpen(false);
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    onUploaded('', folder);
  };

  return (
    <div
      style={{
        padding: 12,
        borderRadius: 10,
        border: '1px dashed var(--border-strong)',
        background: 'var(--bg-surface-alt)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700 }}>
        <FolderOpen size={15} style={{ color: 'var(--primary)' }} />
        <span>{label}</span>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ minWidth: 160 }}>
          <Select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            options={DEFAULT_FOLDERS}
          />
        </div>
        <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
          <Upload size={14} />
          <span>{uploading ? 'Uploading...' : hasImage ? 'Replace' : 'Choose Image'}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {hasImage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: 8,
            borderRadius: 8,
            border: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
          }}
        >
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            title="Open image"
            style={{
              padding: 0,
              width: 56,
              height: 56,
              borderRadius: 8,
              border: '1px solid var(--border-color)',
              overflow: 'hidden',
              background: '#f8fafc',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {imageFailed || !displaySrc ? (
              <span style={{ fontSize: 10, color: 'var(--text-muted)', padding: 4 }}>No preview</span>
            ) : (
              <img
                src={displaySrc}
                alt={fileNameFromUrl(value || 'Selected image')}
                onError={() => setImageFailed(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )}
          </button>

          <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-primary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={fileNameFromUrl(value || 'Selected image')}
            >
              {fileNameFromUrl(value || 'Selected image')}
            </span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewOpen(true)}>
                <Eye size={13} />
                <span>View</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>
                <X size={13} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={previewOpen && hasImage}
        onClose={() => setPreviewOpen(false)}
        title="Uploaded image"
        subtitle={fileNameFromUrl(value || 'Selected image')}
        maxWidth={720}
      >
        {displaySrc && !imageFailed ? (
          <img
            src={displaySrc}
            alt={fileNameFromUrl(value || 'Selected image')}
            onError={() => setImageFailed(true)}
            style={{ width: '100%', maxHeight: 480, objectFit: 'contain', borderRadius: 8, background: '#f8fafc' }}
          />
        ) : (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
            This image could not be loaded. You can remove it and choose another file.
          </p>
        )}
      </Modal>
    </div>
  );
}
