import { Router } from 'express';
import handler from '../handlers/create-notification/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /create-notification
router.all('/create-notification', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /create-notification:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/create-notification/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /create-notification:', error);
    next(error);
  }
});

export default router;
