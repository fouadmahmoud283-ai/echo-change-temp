import { Router } from 'express';
import handler from '../handlers/setup-first-admin/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /setup-first-admin
router.all('/setup-first-admin', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /setup-first-admin:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/setup-first-admin/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /setup-first-admin:', error);
    next(error);
  }
});

export default router;
