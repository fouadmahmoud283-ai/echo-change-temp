import { Router } from 'express';
import handler from '../handlers/send-invitation-email/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /send-invitation-email
router.all('/send-invitation-email', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /send-invitation-email:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/send-invitation-email/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /send-invitation-email:', error);
    next(error);
  }
});

export default router;
