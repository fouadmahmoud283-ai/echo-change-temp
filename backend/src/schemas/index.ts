/**
 * Request validation schemas
 * 
 * Each endpoint can have its own schema file.
 * Import and use with the validation middleware.
 * 
 * Example:
 *   import { validateBody } from '../middleware/validation';
 *   import { myEndpointSchema } from '../schemas/my-endpoint.schema';
 *   
 *   router.post('/endpoint', validateBody(myEndpointSchema), handler);
 */

import { z } from 'zod';

// Common schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(100).optional(),
  ...paginationSchema.shape,
});

// Auto-generated schema placeholders
// TODO: Define specific schemas for each endpoint

// Schema for add-organization-user
export const add_organization_userSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for analyze-qualitative
export const analyze_qualitativeSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for create-notification
export const create_notificationSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for delete-user
export const delete_userSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for generate-report-narrative
export const generate_report_narrativeSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for project-chatbot
export const project_chatbotSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for resend-invitation
export const resend_invitationSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for send-invitation-email
export const send_invitation_emailSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for setup-first-admin
export const setup_first_adminSchema = z.object({
  // Define your request body schema here
}).passthrough();

// Schema for share-report
export const share_reportSchema = z.object({
  // Define your request body schema here
}).passthrough();
