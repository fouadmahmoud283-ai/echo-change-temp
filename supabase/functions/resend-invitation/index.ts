import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ResendInvitationRequest {
  user_id: string;
  email: string;
  name: string;
  organization_id: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    // Verify the requesting user is authenticated
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { user_id, email, name, organization_id }: ResendInvitationRequest = await req.json();

    // Validate required fields
    if (!user_id || !email || !name || !organization_id) {
      throw new Error('Missing required fields');
    }

    // Check if user is org admin
    const { data: isAdminResult, error: adminCheckError } = await supabaseAdmin
      .rpc('is_org_admin', {
        check_user_id: user.id,
        check_org_id: organization_id
      });

    if (adminCheckError) {
      console.error('Error checking admin status:', adminCheckError);
      throw new Error('Failed to verify admin status');
    }

    if (!isAdminResult) {
      throw new Error('Only organization admins can resend invitations');
    }

    // Get current profile to verify it's invited status
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('status, invitation_resent_count')
      .eq('user_id', user_id)
      .single();

    if (profileError || !profile) {
      throw new Error('User not found');
    }

    if (profile.status !== 'invited') {
      throw new Error('Can only resend invitations to users with invited status');
    }

    // Generate new temporary password
    const tempPassword = crypto.randomUUID().slice(0, 16);

    // Update user's password
    const { error: updatePasswordError } = await supabaseAdmin.auth.admin.updateUserById(
      user_id,
      { password: tempPassword }
    );

    if (updatePasswordError) {
      throw new Error(`Failed to update password: ${updatePasswordError.message}`);
    }

    // Update invitation tracking
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);

    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        invitation_sent_at: new Date().toISOString(),
        invitation_expires_at: newExpiresAt.toISOString(),
        invitation_resent_count: (profile.invitation_resent_count || 0) + 1
      })
      .eq('user_id', user_id);

    if (updateError) {
      throw new Error(`Failed to update invitation tracking: ${updateError.message}`);
    }

    // Log invitation history
    await supabaseAdmin
      .from('invitation_history')
      .insert({
        user_id,
        action: 'resent',
        performed_by: user.id,
        metadata: { 
          email,
          resent_count: (profile.invitation_resent_count || 0) + 1,
          new_expires_at: newExpiresAt.toISOString()
        }
      });

    console.log('Invitation resent for user:', user_id);

    // Get organization name for email
    const { data: org } = await supabaseAdmin
      .from('organizations')
      .select('name')
      .eq('id', organization_id)
      .single();

    // Send invitation email
    try {
      const loginUrl = `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovable.app')}/auth`;
      
      // Get user's language preference
      const { data: userProfile } = await supabaseAdmin
        .from('profiles')
        .select('language_preference')
        .eq('user_id', user_id)
        .single();
      
      await supabaseAdmin.functions.invoke('send-invitation-email', {
        body: {
          email,
          name,
          organizationName: org?.name || 'Your Organization',
          temporaryPassword: tempPassword,
          language: userProfile?.language_preference || 'en',
          loginUrl,
          isResend: true
        }
      });
      
      console.log('Invitation email resent to:', email);
    } catch (emailError) {
      console.error('Failed to send invitation email:', emailError);
      // Don't fail the request if email fails
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Invitation resent successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in resend-invitation function:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
