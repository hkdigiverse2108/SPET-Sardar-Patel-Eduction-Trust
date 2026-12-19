import fs from 'fs';
import path from 'path';
import multer from 'multer';
import type { Request } from 'express';
import { ENV } from '../config/env';

export const ALLOWED_UPLOAD_FOLDERS = [
  'questions',
  'courses',
  'profiles',
  'categories',
  'invoices',
  'general',
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

/**
 * Sanitizes and resolves the chosen upload folder.
 * Ensures images are ALWAYS stored in structured disk folders, NEVER as base64 in DB.
 */
export function resolveUploadFolder(requested?: string): UploadFolder {
  const clean = (requested || ENV.DEFAULT_UPLOAD_FOLDER)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  if ((ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(clean)) {
    return clean as UploadFolder;
  }
  return 'general';
}

export function ensureFolderExists(folder: UploadFolder): string {
  const targetDir = path.join(ENV.UPLOAD_BASE_DIR, folder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  return targetDir;
}

const storage = multer.diskStorage({
  destination: (req: Request, _file, cb) => {
    const requestedFolder =
      (req.query.folder as string) || (req.body?.folder as string) || ENV.DEFAULT_UPLOAD_FOLDER;
    const folder = resolveUploadFolder(requestedFolder);
    const dir = ensureFolderExists(folder);
    (req as any).resolvedUploadFolder = folder;
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'application/pdf',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Only JPEG, PNG, WEBP, GIF, SVG, and PDF are allowed.'));
  }
};

export const uploadToFolder = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: ENV.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
});

export function buildPublicFileUrl(folder: UploadFolder, filename: string): string {
  return `/uploads/${folder}/${filename}`;
}

/**
 * Guard helper to reject accidental base64 image payloads in JSON endpoints.
 */
export function containsBase64Image(value?: string | null): boolean {
  if (!value || typeof value !== 'string') return false;
  return /^data:image\/[a-zA-Z+]+;base64,/i.test(value.trim());
}
