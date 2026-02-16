import { Router } from 'express';
import handler from '../handlers/project-chatbot/index.js';
import { createRequest, sendResponse } from '../lib/adapter.js';

const router = Router();

// Handle all HTTP methods for /project-chatbot
router.all('/project-chatbot', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /project-chatbot:', error);
    next(error);
  }
});

// Also handle sub-paths if needed
router.all('/project-chatbot/*', async (req, res, next) => {
  try {
    const request = createRequest(req);
    const response = await handler(request);
    await sendResponse(res, response);
  } catch (error) {
    console.error('Handler error for /project-chatbot:', error);
    next(error);
  }
});

export default router;
