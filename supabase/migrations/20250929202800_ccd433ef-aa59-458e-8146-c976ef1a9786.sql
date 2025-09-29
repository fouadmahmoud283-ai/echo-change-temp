-- Assign Org Admin role to the existing user
INSERT INTO user_roles (user_id, role_id, assigned_by)
SELECT 
  'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe',
  r.id,
  'a6668cea-ed80-4da9-a1e3-1ee37d7a87fe'
FROM organization_roles r
WHERE r.organization_id = '00000000-0000-0000-0000-000000000001'
  AND r.name = 'Org Admin'
ON CONFLICT DO NOTHING;