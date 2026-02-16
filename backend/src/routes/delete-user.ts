import { Router } from 'express';
import handler from '../handlers/delete-user/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /delete-user
router.all('/delete-user', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /delete-user:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/delete-user/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /delete-user:', error);
    next(error);
  }
});

export default router;
