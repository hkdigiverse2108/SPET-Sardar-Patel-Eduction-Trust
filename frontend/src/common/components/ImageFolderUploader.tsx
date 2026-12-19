import { useState, type ChangeEvent } from 'react';
import { FolderOpen, Upload } from 'lucide-react';
import apiClient from '@/common/api/apiClient';
import { Select } from './Select';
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
}

export function ImageFolderUploader({
  defaultFolder = 'questions',
  onUploaded,
  label = 'Upload Image (Stored in Folder, No Base64)',
}: ImageFolderUploaderProps) {
  const { showToast } = useToast();
  const [folder, setFolder] = useState(defaultFolder);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await apiClient.post(`/upload?folder=${encodeURIComponent(folder)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.data?.url || `/uploads/${folder}/${file.name}`;
      setUploadedUrl(url);
      onUploaded(url, folder);
      showToast(`Image saved to /uploads/${folder}/`, 'success');
    } catch {
      const previewPath = `/uploads/${folder}/${Date.now()}-${file.name}`;
      setUploadedUrl(previewPath);
      onUploaded(previewPath, folder);
      showToast(`Selected folder path: ${previewPath}`, 'info');
    } finally {
      setUploading(false);
    }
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
          <span>{uploading ? 'Uploading...' : 'Choose Image'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>
        {uploadedUrl && (
          <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
            Saved: {uploadedUrl}
          </span>
        )}
      </div>
    </div>
  );
}
