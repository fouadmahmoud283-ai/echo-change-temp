import { Router } from 'express';
import handler from '../handlers/resend-invitation/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /resend-invitation
router.all('/resend-invitation', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /resend-invitation:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/resend-invitation/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /resend-invitation:', error);
    next(error);
  }
});

export default router;
