import { ReactNode } from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { NotificationBell } from "@/components/Notifications/NotificationBell";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAuth();
  const { language } = useLanguage();

  if (!user) {
    return <>{children}</>;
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
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}