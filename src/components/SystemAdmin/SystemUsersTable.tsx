import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { useLanguage } from '@/contexts/LanguageContext';
import { SystemUser } from '@/hooks/useSystemUsers';
import { Eye, Shield, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SystemUsersTableProps {
  users: SystemUser[];
  onViewDetails: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
}

export default function SystemUsersTable({
  users,
  onViewDetails,
  onDeleteUser,
}: SystemUsersTableProps) {
  const { language } = useLanguage();
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'invited':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'suspended':
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{language === 'en' ? 'Name' : 'الاسم'}</TableHead>
            <TableHead>{language === 'en' ? 'Organization' : 'المنظمة'}</TableHead>
            <TableHead>{language === 'en' ? 'Role' : 'الدور'}</TableHead>
            <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
            <TableHead>{language === 'en' ? 'Joined' : 'تاريخ الانضمام'}</TableHead>
            <TableHead className="text-right">{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                {language === 'en' ? 'No users found' : 'لم يتم العثور على مستخدمين'}
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.user_id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {user.name}
                    {user.system_user_roles && user.system_user_roles.length > 0 && (
                      <Shield className="h-3 w-3 text-primary" />
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {user.organizations?.name || (
                    <span className="text-muted-foreground">
                      {language === 'en' ? 'No organization' : 'لا توجد منظمة'}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.system_user_roles && user.system_user_roles.length > 0 ? (
                      user.system_user_roles.map((sur, idx) => (
                        <Badge key={`${user.user_id}-${idx}`} variant="default" className="text-xs">
                          {sur.system_roles?.name || 'N/A'}
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        {language === 'en' ? 'No System Role' : 'لا يوجد دور نظام'}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(user.status)}>
                    {language === 'en' ? user.status : 
                      user.status === 'active' ? 'نشط' :
                      user.status === 'invited' ? 'مدعو' :
                      user.status === 'suspended' ? 'معلق' : user.status
                    }
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(user.user_id)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteUserId(user.user_id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <AlertDialog open={!!deleteUserId} onOpenChange={() => setDeleteUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Delete User' : 'حذف المستخدم'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'en'
                ? 'Are you sure you want to delete this user? This action cannot be undone and will permanently remove the user and all their data.'
                : 'هل أنت متأكد أنك تريد حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء وسيتم حذف المستخدم وجميع بياناته نهائيًا.'
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteUserId) {
                  onDeleteUser(deleteUserId);
                  setDeleteUserId(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {language === 'en' ? 'Delete' : 'حذف'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
