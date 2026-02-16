# Migration Report

Generated: 2026-02-16T16:25:21.404Z

## Converted Functions

### add-organization-user
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: No

### analyze-qualitative
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: LOVABLE_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, API_KEY
- Uses Shared Code: No

### create-notification
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: Yes

### delete-user
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: Yes

### generate-report-narrative
- Entry: `index.ts`
- Files: 1
- Dependencies: none
- Environment Variables: LOVABLE_API_KEY, API_KEY
- Uses Shared Code: No

### project-chatbot
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: LOVABLE_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, API_KEY
- Uses Shared Code: No

### resend-invitation
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js, resend
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: No

### send-invitation-email
- Entry: `index.ts`
- Files: 1
- Dependencies: mailersend
- Environment Variables: MAILERSEND_API_KEY, API_KEY
- Uses Shared Code: No

### setup-first-admin
- Entry: `index.ts`
- Files: 1
- Dependencies: @supabase/supabase-js
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: No

### share-report
- Entry: `index.ts`
- Files: 1
- Dependencies: bcrypt, @supabase/supabase-js
- Environment Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- Uses Shared Code: No


## Environment Variables

The following environment variables were detected and need to be configured:

```
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
LOVABLE_API_KEY=
API_KEY=
SUPABASE_ANON_KEY=
MAILERSEND_API_KEY=
```

## Post-Migration Checklist

- [ ] Review all transformed handlers for correctness
- [ ] Set up environment variables in `.env`
- [ ] Install dependencies with `npm install`
- [ ] Test each endpoint
- [ ] Update frontend API calls if needed
- [ ] Set up CORS configuration for production
- [ ] Configure rate limiting and security middleware

## Notes

- The original Supabase Edge Functions used Deno runtime
- This conversion targets Node.js 18+ with Express.js
- Some Deno-specific APIs may need manual adjustment
- Review the `backend/src/lib/adapter.ts` for the Request/Response bridging logic
