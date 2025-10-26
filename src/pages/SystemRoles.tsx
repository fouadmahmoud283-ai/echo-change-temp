import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemRoles } from '@/hooks/useSystemRoles';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Shield, Users, Edit, Trash2, Eye } from 'lucide-react';
import RoleFormDialog from '@/components/SystemAdmin/RoleFormDialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { SystemRole } from '@/hooks/useSystemRoles';

export default function SystemRoles() {
  const { language } = useLanguage();
  const {
    roles,
    isLoading,
    getRoleDetails,
    createRole,
    updateRole,
    deleteRole,
    isCreating,
    isUpdating,
    isDeleting,
  } = useSystemRoles();

  const [selectedRole, setSelectedRole] = useState<SystemRole | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [roleDetails, setRoleDetails] = useState<any>(null);

  const handleCreate = () => {
    setSelectedRole(null);
    setIsFormOpen(true);
  };

  const handleEdit = (role: SystemRole) => {
    setSelectedRole(role);
    setIsFormOpen(true);
  };

  const handleSubmit = (data: any) => {
    if (selectedRole) {
      updateRole(data);
    } else {
      createRole(data);
    }
    setIsFormOpen(false);
  };

  const handleDeleteClick = (id: string) => {
    setRoleToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (roleToDelete) {
      deleteRole(roleToDelete);
      setDeleteDialogOpen(false);
      setRoleToDelete(null);
    }
  };

  const handleViewDetails = async (role: SystemRole) => {
    const details = await getRoleDetails(role.id);
    setRoleDetails(details);
    setViewDetailsOpen(true);
  };

  const getPermissionCount = (permissions: Record<string, boolean>) => {
    return Object.values(permissions).filter(Boolean).length;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'System Roles' : 'أدوار النظام'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'Manage system roles and permissions'
              : 'إدارة أدوار النظام والصلاحيات'
            }
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Create Role' : 'إنشاء دور'}
        </Button>
      </div>

      {/* Roles Grid */}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : roles.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {language === 'en' ? 'No roles found' : 'لم يتم العثور على أدوار'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{role.name}</CardTitle>
                    </div>
                  </div>
                </div>
                <CardDescription className="line-clamp-2 min-h-[40px]">
                  {role.description || (language === 'en' ? 'No description' : 'لا يوجد وصف')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {language === 'en' ? 'Permissions' : 'الصلاحيات'}
                  </span>
                  <Badge variant="secondary">
                    {getPermissionCount(role.permissions)}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleViewDetails(role)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'View' : 'عرض'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(role)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteClick(role.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <RoleFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        role={selectedRole}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Are you sure?' : 'هل أنت متأكد؟'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? 'This will delete the role. Users with this role will lose their permissions. This action cannot be undone.'
                : 'سيؤدي هذا إلى حذف الدور. سيفقد المستخدمون الذين لديهم هذا الدور صلاحياتهم. لا يمكن التراجع عن هذا الإجراء.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Details Dialog */}
      <Dialog open={viewDetailsOpen} onOpenChange={setViewDetailsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {roleDetails?.role?.name}
            </DialogTitle>
            <DialogDescription>
              {roleDetails?.role?.description || (language === 'en' ? 'No description' : 'لا يوجد وصف')}
            </DialogDescription>
          </DialogHeader>

          {roleDetails && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {language === 'en' ? 'Users with this role' : 'المستخدمون بهذا الدور'}
                  <Badge variant="secondary">{roleDetails.userCount}</Badge>
                </h3>
                {roleDetails.users.length > 0 ? (
                  <ScrollArea className="h-32 border rounded-md p-2">
                    <div className="space-y-1">
                      {roleDetails.users.map((userRole: any) => (
                        <div key={userRole.user_id} className="text-sm">
                          {userRole.profiles?.name || userRole.user_id}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'No users assigned' : 'لم يتم تعيين مستخدمين'}
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-semibold mb-2">
                  {language === 'en' ? 'Permissions' : 'الصلاحيات'}
                </h3>
                <div className="border rounded-md p-3 space-y-2">
                  {Object.entries(roleDetails.role.permissions).map(([key, value]) => (
                    value && (
                      <div key={key} className="flex items-center gap-2 text-sm">
                        <Badge variant="outline" className="text-xs">
                          {key.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
