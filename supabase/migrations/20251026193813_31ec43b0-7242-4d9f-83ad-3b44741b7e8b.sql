-- Phase 1: Database Foundation for System Admin Dashboard

-- 1. Create System Roles Table
CREATE TABLE public.system_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create System User Roles Mapping Table
CREATE TABLE public.system_user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  system_role_id UUID NOT NULL REFERENCES system_roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by UUID REFERENCES auth.users(id),
  UNIQUE(user_id, system_role_id)
);

-- 3. Create Audit Logs Table
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  changes JSONB,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- 4. Create System Settings Table
CREATE TABLE public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT,
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  value JSONB NOT NULL
);

-- 5. Enhance Organizations Table
ALTER TABLE organizations 
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
  ADD COLUMN IF NOT EXISTS max_users INTEGER DEFAULT 50,
  ADD COLUMN IF NOT EXISTS max_projects INTEGER DEFAULT 100,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'basic',
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- 6. Create Security Function: is_system_admin
CREATE OR REPLACE FUNCTION public.is_system_admin(check_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM system_user_roles sur
    JOIN system_roles sr ON sur.system_role_id = sr.id
    WHERE sur.user_id = check_user_id
      AND sr.name = 'System Admin'
  );
$$;

-- 7. Create Audit Log Trigger Function
CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id,
    action,
    entity_type,
    entity_id,
    changes,
    metadata
  ) VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    jsonb_build_object(
      'before', to_jsonb(OLD),
      'after', to_jsonb(NEW)
    ),
    '{}'::jsonb
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- 8. Enable RLS on New Tables
ALTER TABLE system_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies for system_roles
CREATE POLICY "System admins can manage system roles"
ON system_roles FOR ALL
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view system roles"
ON system_roles FOR SELECT
TO authenticated
USING (true);

-- 10. RLS Policies for system_user_roles
CREATE POLICY "System admins can manage system user roles"
ON system_user_roles FOR ALL
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "Users can view their own system roles"
ON system_user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 11. RLS Policies for audit_logs
CREATE POLICY "System admins can view all audit logs"
ON audit_logs FOR SELECT
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "System can insert audit logs"
ON audit_logs FOR INSERT
TO authenticated
WITH CHECK (true);

-- 12. RLS Policies for system_settings
CREATE POLICY "System admins can manage all settings"
ON system_settings FOR ALL
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "Authenticated users can view public settings"
ON system_settings FOR SELECT
TO authenticated
USING (category IN ('public', 'features'));

-- 13. Enhanced RLS Policies for organizations
CREATE POLICY "System admins can manage all organizations"
ON organizations FOR ALL
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "System admins can create organizations"
ON organizations FOR INSERT
TO authenticated
WITH CHECK (is_system_admin(auth.uid()));

-- 14. Enhanced RLS Policies for profiles
CREATE POLICY "System admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (is_system_admin(auth.uid()));

CREATE POLICY "System admins can update all profiles"
ON profiles FOR UPDATE
TO authenticated
USING (is_system_admin(auth.uid()));

-- 15. Seed System Roles
INSERT INTO system_roles (name, description, permissions) VALUES
('System Admin', 'Full system access across all organizations', 
 '{"manage_organizations": true, "manage_all_users": true, "manage_system_settings": true, "view_audit_logs": true, "manage_system_roles": true, "delete_organizations": true, "suspend_users": true}'::jsonb),
('Support Admin', 'Limited system access for customer support',
 '{"view_organizations": true, "view_all_users": true, "assist_users": true, "view_audit_logs": true}'::jsonb);

-- 16. Seed System Settings
INSERT INTO system_settings (key, value, description, category) VALUES
('invitation_expiry_days', '7', 'Days until user invitation expires', 'security'),
('max_resend_attempts', '3', 'Maximum invitation resend attempts per user', 'security'),
('enable_email_notifications', 'true', 'Enable system-wide email notifications', 'email'),
('default_language', '"en"', 'Default system language for new users', 'localization'),
('session_timeout_minutes', '60', 'User session timeout in minutes', 'security'),
('password_min_length', '8', 'Minimum password length requirement', 'security'),
('enable_two_factor_auth', 'false', 'Enable two-factor authentication', 'security'),
('max_failed_login_attempts', '5', 'Maximum failed login attempts before lockout', 'security'),
('system_maintenance_mode', 'false', 'Enable maintenance mode for system updates', 'system'),
('default_org_max_users', '50', 'Default maximum users per organization', 'organizations'),
('default_org_max_projects', '100', 'Default maximum projects per organization', 'organizations');

-- 17. Create Audit Triggers for Critical Tables
CREATE TRIGGER audit_organizations
  AFTER INSERT OR UPDATE OR DELETE ON organizations
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_profiles
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_system_user_roles
  AFTER INSERT OR UPDATE OR DELETE ON system_user_roles
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

CREATE TRIGGER audit_user_roles
  AFTER INSERT OR UPDATE OR DELETE ON user_roles
  FOR EACH ROW EXECUTE FUNCTION log_audit_event();

-- 18. Add updated_at trigger to system tables
CREATE TRIGGER update_system_roles_updated_at
  BEFORE UPDATE ON system_roles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at
  BEFORE UPDATE ON system_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();