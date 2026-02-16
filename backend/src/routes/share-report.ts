import { Router } from 'express';
import handler from '../handlers/share-report/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /share-report
router.all('/share-report', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /share-report:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/share-report/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /share-report:', error);
    next(error);
  }
});

export default router;
