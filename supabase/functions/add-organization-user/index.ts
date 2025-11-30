import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AddUserRequest {
  name: string;
  email: string;
  role?: string; // Basic user role: field_staff, project_manager, org_admin (deprecated)
  role_id: string; // Organization role ID
  project_ids: string[]; // Array of project IDs to assign user to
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

    const { name, email, role_id, project_ids, organization_id, language_preference, job_title }: AddUserRequest = await req.json();

    // Validate required fields
    if (!name || !email || !role_id || !organization_id || !project_ids || project_ids.length === 0) {
      throw new Error('Missing required fields. User must be assigned to at least one project.');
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

    // Get "Organization Member" system role
    const { data: orgMemberRole, error: orgMemberRoleError } = await supabaseAdmin
      .from('system_roles')
      .select('id')
      .eq('name', 'Organization Member')
      .single();

    if (orgMemberRoleError || !orgMemberRole) {
      console.error('Error fetching Organization Member role:', orgMemberRoleError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error('Organization Member system role not found. Please contact support.');
    }

    console.log('Found Organization Member system role:', orgMemberRole.id);

    // Calculate invitation expiry (7 days from now)
    const invitationSentAt = new Date();
    const invitationExpiresAt = new Date();
    invitationExpiresAt.setDate(invitationExpiresAt.getDate() + 7);
    const invitationToken = crypto.randomUUID();

    console.log('Setting invitation tracking:', {
      sent_at: invitationSentAt.toISOString(),
      expires_at: invitationExpiresAt.toISOString(),
      token: invitationToken
    });

    // Update profile (trigger auto-creates it, we use UPSERT to handle timing)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        user_id: newUser.user.id,
        name,
        role: 'field_staff', // Default basic user role
        organization_id,
        status: 'invited',
        language_preference: language_preference || 'en',
        job_title: job_title || null,
        invitation_sent_at: invitationSentAt.toISOString(),
        invitation_expires_at: invitationExpiresAt.toISOString(),
        invitation_token: invitationToken,
        invitation_resent_count: 0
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

    // Assign "Organization Member" system role
    const { error: systemRoleError } = await supabaseAdmin
      .from('system_user_roles')
      .insert({
        user_id: newUser.user.id,
        system_role_id: orgMemberRole.id,
        assigned_by: user.id
      });

    if (systemRoleError) {
      console.error('Error assigning system role:', systemRoleError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to assign system role: ${systemRoleError.message}`);
    }

    console.log('System role "Organization Member" assigned successfully');

    // Assign organization role
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: newUser.user.id,
        role_id,
        assigned_by: user.id
      });

    if (roleError) {
      console.error('Error assigning organization role:', roleError);
      // Rollback
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to assign organization role: ${roleError.message}`);
    }

    console.log('Organization role assigned successfully');

    // Get default project role (Field Officer) for project team assignments
    const { data: defaultProjectRole, error: projectRoleError } = await supabaseAdmin
      .from('roles')
      .select('id')
      .eq('name', 'Field Officer')
      .single();

    if (projectRoleError || !defaultProjectRole) {
      console.error('Error fetching default project role:', projectRoleError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error('Default project role not found. Please contact support.');
    }

    console.log('Found default project role (Field Officer):', defaultProjectRole.id);

    // Validate and assign user to projects
    // First, get all user IDs in the organization to verify project ownership
    const { data: orgProfiles, error: orgProfilesError } = await supabaseAdmin
      .from('profiles')
      .select('user_id')
      .eq('organization_id', organization_id);

    if (orgProfilesError) {
      console.error('Error fetching organization profiles:', orgProfilesError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to verify organization: ${orgProfilesError.message}`);
    }

    const orgUserIds = orgProfiles?.map(p => p.user_id) || [];

    // Validate projects belong to the organization
    const { data: projects, error: projectsError } = await supabaseAdmin
      .from('projects')
      .select('id, created_by, name')
      .in('id', project_ids);

    if (projectsError) {
      console.error('Error fetching projects:', projectsError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to fetch projects: ${projectsError.message}`);
    }

    // Filter only projects that belong to the organization
    const validProjects = projects?.filter(p => orgUserIds.includes(p.created_by)) || [];

    if (validProjects.length === 0) {
      console.error('No valid projects found for organization');
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error('No valid projects found for this organization. Please verify project IDs.');
    }

    // Insert project team assignments using the default project role
    const projectTeamInserts = validProjects.map(project => ({
      project_id: project.id,
      user_id: newUser.user.id,
      role_id: defaultProjectRole.id  // Use the default project role (Field Officer)
    }));

    const { error: teamError } = await supabaseAdmin
      .from('project_team')
      .insert(projectTeamInserts);

    if (teamError) {
      console.error('Error assigning to projects:', teamError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Failed to assign to projects: ${teamError.message}`);
    }

    console.log(`User assigned to ${validProjects.length} project(s):`, validProjects.map(p => p.name).join(', '));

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

    // Create welcome notification for the new user (non-critical - don't fail if this fails)
    try {
      // Get organization name for the notification
      const { data: orgData } = await supabaseAdmin
        .from('organizations')
        .select('name')
        .eq('id', organization_id)
        .single();

      const orgName = orgData?.name || 'your organization';

      const { error: notifError } = await supabaseAdmin
        .from('notifications')
        .insert({
          user_id: newUser.user.id,
          type: 'system',
          title: 'Welcome to the Team!',
          message: `You have been added to ${orgName}. Please check your email to complete your registration.`,
          link: '/settings',
          metadata: {
            organization_id: organization_id,
            organization_name: orgName,
            invited_by: user.id
          }
        });

      if (notifError) {
        console.error('Failed to create welcome notification (non-critical):', notifError);
      } else {
        console.log('Welcome notification created for user:', newUser.user.id);
      }
    } catch (notifError) {
      console.error('Exception creating welcome notification (non-critical):', notifError);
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
        message: `User invited successfully and assigned to ${validProjects.length} project(s). Invitation email sent.`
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
