import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { OrganizationProvider } from "@/contexts/OrganizationContext";
import { AppLayout } from "@/components/Layout/AppLayout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import CompleteRegistration from "./pages/CompleteRegistration";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Surveys from "./pages/Surveys";
import Team from "./pages/Team";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";
import SystemAdmin from "./pages/SystemAdmin";
import SystemAdminSetup from "./pages/SystemAdminSetup";
import SystemOrganizations from "./pages/SystemOrganizations";
import SystemUsers from "./pages/SystemUsers";
import SystemRoles from "./pages/SystemRoles";
import SystemRoleForm from "./pages/SystemRoleForm";
import SystemRoleDetails from "./pages/SystemRoleDetails";
import SystemSurveyTemplates from "./pages/SystemSurveyTemplates";
import SystemSurveyTemplateForm from "./pages/SystemSurveyTemplateForm";
import SystemQuestionLibrary from "./pages/SystemQuestionLibrary";
import SystemAdminGuard from "./components/SystemAdmin/SystemAdminGuard";
import PublicReport from "./pages/PublicReport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SidebarProvider>
      <TooltipProvider>
        <LanguageProvider>
          <AuthProvider>
            <OrganizationProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppLayout>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/setup" element={<SystemAdminSetup />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/complete-registration" element={<CompleteRegistration />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/projects/:id" element={<ProjectDetails />} />
                  <Route path="/surveys" element={<Surveys />} />
                  <Route path="/team" element={<Team />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/notifications" element={<Notifications />} />
                  
                  {/* Public Routes (no auth required) */}
                  <Route path="/reports/public/:token" element={<PublicReport />} />
                  
                  {/* System Admin Routes */}
                  <Route 
                    path="/system-admin" 
                    element={
                      <SystemAdminGuard>
                        <SystemAdmin />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/organizations" 
                    element={
                      <SystemAdminGuard>
                        <SystemOrganizations />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/users" 
                    element={
                      <SystemAdminGuard>
                        <SystemUsers />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/roles" 
                    element={
                      <SystemAdminGuard>
                        <SystemRoles />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/roles/new" 
                    element={
                      <SystemAdminGuard>
                        <SystemRoleForm />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/roles/edit/:id" 
                    element={
                      <SystemAdminGuard>
                        <SystemRoleForm />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/roles/:id" 
                    element={
                      <SystemAdminGuard>
                        <SystemRoleDetails />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/survey-templates" 
                    element={
                      <SystemAdminGuard>
                        <SystemSurveyTemplates />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/survey-templates/new" 
                    element={
                      <SystemAdminGuard>
                        <SystemSurveyTemplateForm />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/survey-templates/edit/:id" 
                    element={
                      <SystemAdminGuard>
                        <SystemSurveyTemplateForm />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/question-library" 
                    element={
                      <SystemAdminGuard>
                        <SystemQuestionLibrary />
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/settings" 
                    element={
                      <SystemAdminGuard>
                        <div className="w-full">
                          <h1 className="text-2xl font-bold">System Settings - Coming Soon</h1>
                        </div>
                      </SystemAdminGuard>
                    } 
                  />
                  <Route 
                    path="/system-admin/audit-logs" 
                    element={
                      <SystemAdminGuard>
                        <div className="w-full">
                          <h1 className="text-2xl font-bold">Audit Logs - Coming Soon</h1>
                        </div>
                      </SystemAdminGuard>
                    } 
                  />
                  
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </AppLayout>
            </BrowserRouter>
            </OrganizationProvider>
          </AuthProvider>
        </LanguageProvider>
      </TooltipProvider>
    </SidebarProvider>
  </QueryClientProvider>
);

export default App;
