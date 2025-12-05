import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple hash function for password verification
const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { action, token, password, shareId, viewerEmail } = await req.json();

    console.log('Share report action:', action, 'token:', token?.substring(0, 8) + '...');

    if (action === 'get') {
      // Get share by token
      const { data: share, error: shareError } = await supabase
        .from('report_shares')
        .select('*')
        .eq('share_token', token)
        .eq('is_active', true)
        .single();

      if (shareError || !share) {
        console.error('Share not found:', shareError);
        return new Response(
          JSON.stringify({ error: 'Share link not found or expired' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check expiration
      if (share.expires_at && new Date(share.expires_at) < new Date()) {
        return new Response(
          JSON.stringify({ error: 'Share link has expired' }),
          { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // If password protected, return that info without the report
      if (share.share_type === 'password_protected') {
        return new Response(
          JSON.stringify({ 
            requiresPassword: true,
            shareId: share.id,
            expiresAt: share.expires_at 
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get the report
      const { data: report, error: reportError } = await supabase
        .from('saved_reports')
        .select('*')
        .eq('id', share.report_id)
        .single();

      if (reportError || !report) {
        console.error('Report not found:', reportError);
        return new Response(
          JSON.stringify({ error: 'Report not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Increment view count
      await supabase
        .from('report_shares')
        .update({ view_count: (share.view_count || 0) + 1 })
        .eq('id', share.id);

      // Record view
      const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip');
      await supabase
        .from('report_share_views')
        .insert({
          share_id: share.id,
          viewer_ip: clientIP,
          user_agent: req.headers.get('user-agent'),
        });

      return new Response(
        JSON.stringify({ report, share: { id: share.id, expiresAt: share.expires_at } }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'verify') {
      // Verify password for protected share
      const { data: share, error: shareError } = await supabase
        .from('report_shares')
        .select('*')
        .eq('share_token', token)
        .eq('is_active', true)
        .single();

      if (shareError || !share) {
        return new Response(
          JSON.stringify({ error: 'Share link not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (share.share_type !== 'password_protected') {
        return new Response(
          JSON.stringify({ error: 'This share does not require a password' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const hashedInput = await hashPassword(password);
      if (hashedInput !== share.password_hash) {
        return new Response(
          JSON.stringify({ error: 'Invalid password' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Password correct - get report
      const { data: report, error: reportError } = await supabase
        .from('saved_reports')
        .select('*')
        .eq('id', share.report_id)
        .single();

      if (reportError || !report) {
        return new Response(
          JSON.stringify({ error: 'Report not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Increment view count
      await supabase
        .from('report_shares')
        .update({ view_count: (share.view_count || 0) + 1 })
        .eq('id', share.id);

      // Record view
      const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip');
      await supabase
        .from('report_share_views')
        .insert({
          share_id: share.id,
          viewer_ip: clientIP,
          user_agent: req.headers.get('user-agent'),
        });

      return new Response(
        JSON.stringify({ report, verified: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'recordView') {
      // Record a view manually
      await supabase
        .from('report_share_views')
        .insert({
          share_id: shareId,
          viewer_email: viewerEmail,
          user_agent: req.headers.get('user-agent'),
        });

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in share-report function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});