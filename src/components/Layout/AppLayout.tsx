import { ReactNode, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProfile } from "@/hooks/useProfile";
import { useOrganization } from "@/contexts/OrganizationContext";
import { NotificationBell } from "@/components/Notifications/NotificationBell";
import { OrganizationSelector } from "./OrganizationSelector";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { FloatingChatButton } from "@/components/Chat/FloatingChatButton";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { profile, isLoading } = useProfile();
  const { selectedOrgId, userOrgId, organizations, isSystemAdmin } = useOrganization();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract projectId from URL if on a project page
  const projectIdMatch = location.pathname.match(/\/projects\/([^/]+)/);
  const currentProjectId = projectIdMatch ? projectIdMatch[1] : undefined;

  const isViewingDifferentOrg = isSystemAdmin && selectedOrgId && selectedOrgId !== userOrgId;
  const selectedOrgName = organizations.find((org) => org.id === selectedOrgId)?.name;

  useEffect(() => {
    // Redirect invited users to complete registration
    if (user && !isLoading && profile) {
      const isPublicRoute = ['/', '/auth', '/setup', '/complete-registration', '/reset-password'].includes(location.pathname);
      
      if (profile.status === 'invited' && location.pathname !== '/complete-registration') {
        navigate('/complete-registration');
      } else if (profile.status === 'active' && location.pathname === '/complete-registration') {
        navigate('/dashboard');
      }
    }
  }, [user, profile, isLoading, location.pathname, navigate]);

  if (!user) {
    return (
      <div className="flex justify-center min-h-screen w-full">
        <div className="w-full max-w-[1400px]">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex w-full">
      <AppSidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-12 flex items-center justify-between border-b bg-background px-4">
          <div className="flex items-center">
            <SidebarTrigger className={language === 'ar' ? "ml-2" : "mr-2"} />
            <h1 className="text-lg font-semibold text-foreground">
              {language === 'en' ? 'Social Impact Tracking Platform' : 'منصة تتبع التأثير الاجتماعي'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <OrganizationSelector />
            <NotificationBell />
          </div>
        </header>

        {/* System Admin View Banner */}
        {isViewingDifferentOrg && (
          <Alert className="rounded-none border-x-0 border-t-0 bg-warning/10 border-warning">
            <AlertCircle className="h-4 w-4 text-warning-foreground" />
            <AlertDescription className="text-warning-foreground">
              {language === 'en' 
                ? `System Admin Mode: Viewing ${selectedOrgName}` 
                : `وضع مسؤول النظام: عرض ${selectedOrgName}`
              }
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-background">
          <div className="w-full px-6 py-6">
            {children}
          </div>
        </main>

        {/* Floating AI Chat */}
        <FloatingChatButton projectId={currentProjectId} />
      </div>
    </div>
  );
}