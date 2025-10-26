-- Fix missing organization roles for users in organizations
-- This migration assigns a default organization role to users who don't have one

DO $$
DECLARE
  org_record RECORD;
  default_role_id uuid;
  users_fixed integer := 0;
BEGIN
  -- Loop through each organization
  FOR org_record IN 
    SELECT DISTINCT organization_id 
    FROM profiles 
    WHERE organization_id IS NOT NULL 
      AND status IN ('active', 'inactive')
  LOOP
    -- Get the default "Field Staff" role for this organization
    SELECT id INTO default_role_id
    FROM organization_roles
    WHERE organization_id = org_record.organization_id
      AND name = 'Field Staff'
    LIMIT 1;

    -- If no Field Staff role exists, get ANY role from the organization
    IF default_role_id IS NULL THEN
      SELECT id INTO default_role_id
      FROM organization_roles
      WHERE organization_id = org_record.organization_id
      ORDER BY name
      LIMIT 1;
    END IF;

    -- Skip if no roles exist for this organization
    CONTINUE WHEN default_role_id IS NULL;

    -- Insert missing user_roles for users in this organization
    INSERT INTO user_roles (user_id, role_id, assigned_by)
    SELECT 
      p.user_id,
      default_role_id,
      p.user_id  -- Self-assigned as system fix
    FROM profiles p
    WHERE p.organization_id = org_record.organization_id
      AND p.status IN ('active', 'inactive')
      AND NOT EXISTS (
        SELECT 1 
        FROM user_roles ur
        INNER JOIN organization_roles or_role ON or_role.id = ur.role_id
        WHERE ur.user_id = p.user_id
          AND or_role.organization_id = org_record.organization_id
      );

    GET DIAGNOSTICS users_fixed = ROW_COUNT;
    
    IF users_fixed > 0 THEN
      RAISE NOTICE 'Fixed % users in organization %', users_fixed, org_record.organization_id;
    END IF;
  END LOOP;

  RAISE NOTICE 'Completed fixing missing organization roles';
END $$;