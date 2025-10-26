import { ReactNode, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProfile } from "@/hooks/useProfile";
import { NotificationBell } from "@/components/Notifications/NotificationBell";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { profile, isLoading } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();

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
          <NotificationBell />
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-background">
          <div className="container py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}