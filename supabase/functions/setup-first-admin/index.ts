import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SetupRequest {
  name: string;
  email: string;
  password: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Setup first admin request received');

    // Initialize Supabase client with service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request body
    const { name, email, password } = await req.json() as SetupRequest;

    console.log('Setting up first admin for email:', email);

    // Validate input
    if (!name || !email || !password) {
      throw new Error('Name, email, and password are required');
    }

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    // Check if any system admins already exist
    const { data: existingAdmins, error: checkError } = await supabase
      .from('system_user_roles')
      .select('id, system_roles!inner(name)')
      .eq('system_roles.name', 'System Admin')
      .limit(1);

    if (checkError) {
      console.error('Error checking existing admins:', checkError);
      throw new Error('Failed to check existing system admins');
    }

    if (existingAdmins && existingAdmins.length > 0) {
      console.log('System admin already exists');
      throw new Error('System admin already exists. This setup is only available once.');
    }

    console.log('No existing admins found, proceeding with setup');

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email for first admin
      user_metadata: {
        name,
      },
    });

    if (authError) {
      console.error('Error creating user:', authError);
      throw new Error(`Failed to create user: ${authError.message}`);
    }

    if (!authData.user) {
      throw new Error('User creation failed');
    }

    console.log('User created successfully:', authData.user.id);

    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: authData.user.id,
        name,
        status: 'active',
        role: 'field_staff', // Default role, will be elevated by system role
      });

    if (profileError) {
      console.error('Error creating profile:', profileError);
      // Don't fail if profile creation fails, continue with role assignment
    } else {
      console.log('Profile created successfully');
    }

    // Get the System Admin role ID
    const { data: systemRole, error: roleError } = await supabase
      .from('system_roles')
      .select('id')
      .eq('name', 'System Admin')
      .single();

    if (roleError || !systemRole) {
      console.error('Error fetching system role:', roleError);
      throw new Error('System Admin role not found in database');
    }

    console.log('System Admin role found:', systemRole.id);

    // Assign System Admin role to user
    const { error: roleAssignError } = await supabase
      .from('system_user_roles')
      .insert({
        user_id: authData.user.id,
        system_role_id: systemRole.id,
        assigned_by: authData.user.id, // Self-assigned for first admin
      });

    if (roleAssignError) {
      console.error('Error assigning role:', roleAssignError);
      throw new Error(`Failed to assign system admin role: ${roleAssignError.message}`);
    }

    console.log('System admin role assigned successfully');

    // Log the setup in audit logs
    const { error: auditError } = await supabase
      .from('audit_logs')
      .insert({
        user_id: authData.user.id,
        action: 'INSERT',
        entity_type: 'system_user_roles',
        entity_id: authData.user.id,
        changes: {
          before: null,
          after: {
            role: 'System Admin',
            setup_type: 'initial',
          },
        },
        metadata: {
          setup_timestamp: new Date().toISOString(),
          email,
        },
      });

    if (auditError) {
      console.error('Error logging audit:', auditError);
      // Don't fail if audit logging fails
    }

    console.log('First system admin setup completed successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'First system admin created successfully',
        user_id: authData.user.id,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Setup error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
