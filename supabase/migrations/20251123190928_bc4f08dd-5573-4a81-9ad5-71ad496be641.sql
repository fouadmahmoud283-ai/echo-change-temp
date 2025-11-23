-- Cleanup orphaned user_roles that don't have matching profiles or belong to wrong organization
DELETE FROM user_roles
WHERE id IN (
  SELECT ur.id
  FROM user_roles ur
  LEFT JOIN profiles p ON p.user_id = ur.user_id
  LEFT JOIN organization_roles or_role ON or_role.id = ur.role_id
  WHERE p.organization_id IS NULL 
     OR p.organization_id != or_role.organization_id
);