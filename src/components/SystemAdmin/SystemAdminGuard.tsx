import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSystemAdmin } from '@/hooks/useSystemAdmin';
import { useLanguage } from '@/contexts/LanguageContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface SystemAdminGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export default function SystemAdminGuard({ 
  children, 
  fallback,
  redirectTo = '/dashboard' 
}: SystemAdminGuardProps) {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { isSystemAdmin, isLoading, error } = useSystemAdmin();

  useEffect(() => {
    if (!isLoading && !isSystemAdmin) {
      // Redirect after a brief moment to show the message
      const timer = setTimeout(() => {
        navigate(redirectTo);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, isSystemAdmin, navigate, redirectTo]);

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {language === 'en' 
            ? 'Error checking system admin permissions. Please try again.'
            : 'خطأ في التحقق من صلاحيات مسؤول النظام. يرجى المحاولة مرة أخرى.'
          }
        </AlertDescription>
      </Alert>
    );
  }

  // Not authorized
  if (!isSystemAdmin) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="container mx-auto p-6">
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            {language === 'en' 
              ? 'Access denied. System administrator privileges required. Redirecting...'
              : 'تم رفض الوصول. يلزم امتيازات مسؤول النظام. جارٍ إعادة التوجيه...'
            }
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Authorized
  return <>{children}</>;
}
