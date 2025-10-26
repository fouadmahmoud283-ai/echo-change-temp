import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldAlert } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface RequireSystemPermissionProps {
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RequireSystemPermission({
  permission,
  children,
  fallback,
}: RequireSystemPermissionProps) {
  const { hasSystemPermission, isLoading } = usePermissions();
  const { language } = useLanguage();

  if (isLoading) {
    return null; // Or a loading skeleton
  }

  if (!hasSystemPermission(permission)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription>
          {language === 'en'
            ? 'You do not have permission to access this feature.'
            : 'ليس لديك إذن للوصول إلى هذه الميزة.'
          }
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children}</>;
}
