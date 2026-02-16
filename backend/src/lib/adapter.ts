import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';

/**
 * Convert Express Request to Fetch API Request
 * This allows Deno-style handlers to work with Express
 */
export function createRequest(req: ExpressRequest): Request {
  const protocol = req.protocol || 'http';
  const host = req.get('host') || 'localhost:3001';
  const baseUrl = process.env.BASE_URL ?? `${protocol}://${host}`;
  const url = new URL(req.originalUrl, baseUrl);

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') {
      headers.set(key, value);
    } else if (Array.isArray(value)) {
      headers.set(key, value.join(', '));
    }
  }

  const method = req.method.toUpperCase();
  let body: BodyInit | undefined;
  
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    if (typeof req.body === 'string') {
      body = req.body;
    } else if (Buffer.isBuffer(req.body)) {
      body = req.body;
    } else if (req.body !== undefined && req.body !== null) {
      body = JSON.stringify(req.body);
      // Ensure content-type is set for JSON
      if (!headers.has('content-type')) {
        headers.set('content-type', 'application/json');
      }
    }
  }

  return new Request(url.toString(), { method, headers, body });
}

/**
 * Convert Fetch API Response to Express Response
 */
export async function sendResponse(res: ExpressResponse, response: Response): Promise<void> {
  // Set status
  res.status(response.status);

  // Copy headers
  response.headers.forEach((value, key) => {
    // Skip content-encoding as Express handles this
    if (key.toLowerCase() !== 'content-encoding') {
      res.setHeader(key, value);
    }
  });

  // Get content type to determine how to send body
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    try {
      const json = await response.json();
      res.json(json);
    } catch {
      const text = await response.text();
      res.send(text);
    }
  } else if (contentType.includes('text/')) {
    const text = await response.text();
    res.send(text);
  } else {
    // Binary or other content
    const buffer = Buffer.from(await response.arrayBuffer());
    res.send(buffer);
  }
}

/**
 * Create a JSON response helper (matches Deno's Response.json)
 */
export function jsonResponse(data: unknown, init?: ResponseInit): Response {
  const body = JSON.stringify(data);
  const headers = new Headers(init?.headers);
  headers.set('content-type', 'application/json');
  return new Response(body, { ...init, headers });
}

/**
 * CORS headers helper - commonly used in Lovable edge functions
 */
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

/**
 * Create a CORS preflight response
 */
export function corsResponse(): Response {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}
