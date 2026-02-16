import { Router } from 'express';
import handler from '../handlers/analyze-qualitative/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /analyze-qualitative
router.all('/analyze-qualitative', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /analyze-qualitative:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/analyze-qualitative/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /analyze-qualitative:', error);
    next(error);
  }
});

export default router;
