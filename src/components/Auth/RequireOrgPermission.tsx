import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldAlert } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface RequireOrgPermissionProps {
  permission: string;
  organizationId?: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RequireOrgPermission({
  permission,
  organizationId,
  children,
  fallback,
}: RequireOrgPermissionProps) {
  const { hasOrgPermission, hasSystemPermission, isLoading } = usePermissions();
  const { language } = useLanguage();

  if (isLoading) {
    return null; // Or a loading skeleton
  }

  // System admins have all permissions
  const hasAccess = hasSystemPermission('manage_all') || hasOrgPermission(permission, organizationId);

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription>
          {language === 'en'
            ? 'You do not have permission to access this feature in this organization.'
            : 'ليس لديك إذن للوصول إلى هذه الميزة في هذه المنظمة.'
          }
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}
