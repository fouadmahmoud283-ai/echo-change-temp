import { 
  Home, 
  FolderOpen, 
  ClipboardList, 
  BarChart3, 
  Users, 
  Settings,
  LogOut,
  Globe,
  Bell,
  Shield,
  Building2,
  Database,
  UserCog,
  FileText,
  BookOpen
} from "lucide-react";
import InlabLogo from "@/assets/inlab-logo.svg";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSystemAdmin } from "@/hooks/useSystemAdmin";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: { en: "Dashboard", ar: "لوحة التحكم" }, url: "/dashboard", icon: Home },
  { title: { en: "Projects", ar: "المشاريع" }, url: "/projects", icon: FolderOpen },
  { title: { en: "Surveys", ar: "الاستطلاعات" }, url: "/surveys", icon: ClipboardList },
  { title: { en: "Reports", ar: "التقارير" }, url: "/reports", icon: BarChart3 },
  { title: { en: "Team", ar: "الفريق" }, url: "/team", icon: Users },
  { title: { en: "Notifications", ar: "الإشعارات" }, url: "/notifications", icon: Bell },
];

export function AppSidebar() {
  const { open } = useSidebar();
  const { signOut } = useAuth();
  const { language, isRTL, toggleLanguage } = useLanguage();
  const { isSystemAdmin } = useSystemAdmin();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;
  const isSystemAdminSectionActive = () => currentPath.startsWith('/system-admin');
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-muted text-primary font-medium" : "hover:bg-muted/50";

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <Sidebar side={isRTL ? "right" : "left"}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary font-bold text-lg flex items-center gap-2 mb-4">
            {open && (
              <>
                <img src={InlabLogo} alt="Inpakt Logo" className="h-6 w-6" />
                <span>{language === 'en' ? 'Inpakt' : 'إنباكت'}</span>
              </>
            )}
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title.en}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <item.icon className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{item.title[language]}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* System Admin Section */}
        {isSystemAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel 
              className={cn(
                "text-primary font-medium",
                isSystemAdminSectionActive() && "bg-muted/50 rounded-md"
              )}
            >
              {open && (language === 'en' ? 'System Admin' : 'إدارة النظام')}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin" 
                      end
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <Shield className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Dashboard' : 'لوحة التحكم'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/organizations"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <Building2 className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Organizations' : 'المنظمات'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/users"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <Database className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'System Users' : 'مستخدمو النظام'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/roles"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <UserCog className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Roles' : 'الأدوار'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/survey-templates"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <FileText className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Survey Templates' : 'قوالب الاستطلاعات'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/question-library"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <BookOpen className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Question Library' : 'مكتبة الأسئلة'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to="/system-admin/settings"
                      className={({ isActive }) => getNavCls({ isActive })}
                    >
                      <Settings className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {open && <span>{language === 'en' ? 'Settings' : 'الإعدادات'}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Settings and Actions */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink 
                    to="/settings" 
                    className={({ isActive }) => getNavCls({ isActive })}
                  >
                    <Settings className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {open && <span>{language === 'en' ? 'Settings' : 'الإعدادات'}</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              <SidebarMenuItem>
                <SidebarMenuButton onClick={toggleLanguage}>
                  <Globe className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {open && <span>{language === 'en' ? 'العربية' : 'English'}</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleSignOut}>
                  <LogOut className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                  {open && <span>{language === 'en' ? 'Sign Out' : 'تسجيل الخروج'}</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}