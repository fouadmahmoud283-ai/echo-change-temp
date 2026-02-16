import { Router } from 'express';
import handler from '../handlers/generate-report-narrative/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /generate-report-narrative
router.all('/generate-report-narrative', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /generate-report-narrative:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/generate-report-narrative/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /generate-report-narrative:', error);
    next(error);
  }
});

export default router;
