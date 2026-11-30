import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import {
  getUploadStatusHandler,
  uploadSingleImageHandler,
  uploadMultipleImagesHandler,
  uploadDocumentHandler,
  replaceImageHandler,
  deleteAssetHandler,
  getSignedUrlHandler,
  listMyAssetsHandler,
} from './upload.controller.js';

const router = Router();

// Diagnostic status check (never reveals API secret)
router.get('/status', getUploadStatusHandler);

// All mutating and private asset routes require verified JWT authentication
router.use(authenticate);

router.get('/assets', listMyAssetsHandler);
router.get('/signed-url', getSignedUrlHandler);
router.post('/image', uploadSingleImageHandler);
router.post('/images', uploadMultipleImagesHandler);
router.post('/document', uploadDocumentHandler);
router.post('/replace', replaceImageHandler);
router.post('/delete', deleteAssetHandler);
router.delete('/', deleteAssetHandler);
router.delete('/*', (req, res, next) => {
  const wildcard = (req.params as any)[0];
  if (wildcard) {
    (req.params as any).publicId = wildcard;
  }
  next();
}, deleteAssetHandler);

export default router;
