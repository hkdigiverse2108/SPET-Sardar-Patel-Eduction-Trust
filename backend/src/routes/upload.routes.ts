import { Router, type Request, type Response } from 'express';
import {
  ALLOWED_UPLOAD_FOLDERS,
  buildPublicFileUrl,
  uploadToFolder,
  type UploadFolder,
} from '../common/upload.helper';
import { sendError, sendSuccess } from '../common/response';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * List available upload folders so clients can choose where to store images.
 */
router.get('/folders', (_req: Request, res: Response) => {
  return sendSuccess(res, 200, 'Available upload folders fetched', {
    folders: ALLOWED_UPLOAD_FOLDERS,
  });
});

/**
 * Upload an image/PDF to a chosen disk folder (?folder=questions|courses|profiles|categories|invoices|general).
 * Never stores base64 in database.
 */
router.post(
  '/',
  authenticate,
  uploadToFolder.single('file'),
  (req: Request, res: Response) => {
    if (!req.file) {
      return sendError(res, 400, 'No file provided. Send multipart/form-data with field "file".');
    }
    const folder: UploadFolder = (req as any).resolvedUploadFolder || 'general';
    const url = buildPublicFileUrl(folder, req.file.filename);
    return sendSuccess(res, 201, 'File uploaded to folder successfully', {
      folder,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url,
    });
  }
);

export default router;
