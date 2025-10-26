import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AddUserRequest {
  name: string;
  email: string;
  role: string; // Basic user role: field_staff, project_manager, org_admin
  role_id?: string; // Optional organization role ID
  organization_id: string;
  language_preference?: string;
  job_title?: string;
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

    const { name, email, role, role_id, organization_id, language_preference, job_title }: AddUserRequest = await req.json();

    // Validate required fields
    if (!name || !email || !role || !organization_id) {
      throw new Error('Missing required fields');
    }

    // Check if user is system admin OR org admin
    const { data: isSystemAdmin, error: systemAdminCheckError } = await supabaseAdmin
      .rpc('is_system_admin', {
        check_user_id: user.id
      });

    let hasPermission = false;

    if (isSystemAdmin) {
      hasPermission = true;
      console.log('System admin check passed for user:', user.id);
    } else {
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

      hasPermission = isAdminResult || false;
      if (hasPermission) {
        console.log('Org admin check passed for user:', user.id);
      }
    }

    if (!hasPermission) {
      throw new Error('Only system admins or organization admins can add users');
    }

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
    const userExists = existingUser.users.some(u => u.email === email);
    
    if (userExists) {
      return new Response(
        JSON.stringify({ 
          error: 'A user with this email address already exists. Please use a different email or contact support if this user needs to be added to your organization.' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Use Supabase native invitation - sends magic link automatically
    const redirectUrl = `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovable.app')}/auth`;
    
    const { data: newUser, error: createUserError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      email,
      {
        data: {
          name,
          language_preference: language_preference || 'en'
        },
        redirectTo: redirectUrl
      }
    );

    if (createUserError) {
      console.error('Error creating user:', createUserError);
      
      // Handle specific error cases
      if (createUserError.message.includes('already been registered')) {
        return new Response(
          JSON.stringify({ 
            error: 'This email address is already registered. Please use a different email address.' 
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        );
      }
      
      throw new Error(`Failed to create user: ${createUserError.message}`);
    }

    console.log('Auth user invited successfully:', newUser.user.id);

    // Update profile (trigger auto-creates it, we use UPSERT to handle timing)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        user_id: newUser.user.id,
        name,
        role, // Basic user role
        organization_id,
        status: 'invited',
        language_preference: language_preference || 'en',
        job_title: job_title || null
      }, {
        onConflict: 'user_id'
      });

    if (profileError) {
      console.error('Error updating profile:', profileError);
      // Rollback: delete the auth user
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to update profile: ${profileError.message}`);
    }

    console.log('Profile updated/created for user:', newUser.user.id);

    // Assign organization role if role_id is provided
    if (role_id) {
      const { error: roleError } = await supabaseAdmin
        .from('user_roles')
        .insert({
          user_id: newUser.user.id,
          role_id,
          assigned_by: user.id
        });

      if (roleError) {
        console.error('Error assigning role:', roleError);
        // Rollback
        await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
        throw new Error(`Failed to assign role: ${roleError.message}`);
      }

      console.log('Organization role assigned successfully for user:', newUser.user.id);
    } else {
      console.log('No organization role to assign for user:', newUser.user.id);
    }

    // Log invitation history (non-critical - don't fail if this fails)
    try {
      const { error: historyError } = await supabaseAdmin
        .from('invitation_history')
        .insert({
          user_id: newUser.user.id,
          action: 'sent',
          performed_by: user.id,
          metadata: { 
            email,
            method: 'native_invite'
          }
        });
      
      if (historyError) {
        console.error('Failed to log invitation history (non-critical):', historyError);
      } else {
        console.log('Invitation history logged successfully');
      }
    } catch (historyError) {
      console.error('Exception logging invitation history (non-critical):', historyError);
    }

    console.log('Invitation email sent by Supabase to:', email);

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: newUser.user.id,
          email,
          name
        },
        message: 'User invited successfully. Invitation email sent via magic link.'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in add-organization-user function:', error);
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
