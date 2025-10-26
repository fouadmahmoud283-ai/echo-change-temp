import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemRoles } from '@/hooks/useSystemRoles';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Edit, Trash2, Shield, Users, Check } from 'lucide-react';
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

export default function SystemRoleDetails() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const { getRoleDetails, deleteRole } = useSystemRoles();

  const [roleDetails, setRoleDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      getRoleDetails(id)
        .then(setRoleDetails)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [id]);

  const handleEdit = () => {
    navigate(`/system-admin/roles/edit/${id}`);
  };

  const handleDeleteConfirm = () => {
    if (id) {
      deleteRole(id);
      navigate('/system-admin/roles');
    }
  };

  const handleBack = () => {
    navigate('/system-admin/roles');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!roleDetails) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">
              {language === 'en' ? 'Role not found' : 'الدور غير موجود'}
            </p>
            <Button onClick={handleBack} className="mt-4">
              {language === 'en' ? 'Go Back' : 'العودة'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { role, users, userCount } = roleDetails;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              <h1 className="text-3xl font-bold">{role.name}</h1>
            </div>
            <p className="text-muted-foreground">
              {role.description || (language === 'en' ? 'No description' : 'لا يوجد وصف')}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Edit' : 'تعديل'}
          </Button>
          <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Delete' : 'حذف'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Users with this role */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {language === 'en' ? 'Users' : 'المستخدمون'}
              <Badge variant="secondary">{userCount}</Badge>
            </CardTitle>
            <CardDescription>
              {language === 'en'
                ? 'Users who have been assigned this role'
                : 'المستخدمون الذين تم تعيين هذا الدور لهم'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {users.length > 0 ? (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-2">
                  {users.map((userRole: any) => (
                    <div
                      key={userRole.user_id}
                      className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {userRole.profiles?.name || userRole.user_id}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {language === 'en' ? 'No users assigned' : 'لم يتم تعيين مستخدمين'}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Permissions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {language === 'en' ? 'Permissions' : 'الصلاحيات'}
            </CardTitle>
            <CardDescription>
              {language === 'en'
                ? 'Features and actions this role can access'
                : 'الميزات والإجراءات التي يمكن لهذا الدور الوصول إليها'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-3">
                {Object.entries(role.permissions).map(([key, value], index) => {
                  if (!value) return null;
                  
                  return (
                    <div key={key}>
                      {index > 0 && <Separator className="my-3" />}
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          <div className="h-5 w-5 rounded-full bg-green-500/10 flex items-center justify-center">
                            <Check className="h-3 w-3 text-green-600" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {key.split('_').map(word => 
                              word.charAt(0).toUpperCase() + word.slice(1)
                            ).join(' ')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {key}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Role Information' : 'معلومات الدور'}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Created' : 'تاريخ الإنشاء'}
            </p>
            <p className="text-sm font-medium">
              {new Date(role.created_at).toLocaleString(language === 'en' ? 'en-US' : 'ar-SA')}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Last Updated' : 'آخر تحديث'}
            </p>
            <p className="text-sm font-medium">
              {new Date(role.updated_at).toLocaleString(language === 'en' ? 'en-US' : 'ar-SA')}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Total Permissions' : 'إجمالي الصلاحيات'}
            </p>
            <p className="text-sm font-medium">
              {Object.values(role.permissions).filter(Boolean).length}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Role ID' : 'معرف الدور'}
            </p>
            <p className="text-sm font-mono">{role.id}</p>
          </div>
        </CardContent>
      </Card>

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
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
