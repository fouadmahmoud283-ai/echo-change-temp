import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/contexts/LanguageContext';
import { SystemUser, useSystemUsers } from '@/hooks/useSystemUsers';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  User, 
  Building2, 
  Shield, 
  Calendar, 
  Mail, 
  Phone, 
  Briefcase,
  Globe,
  X
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | null;
}

export default function UserDetailsDialog({
  open,
  onOpenChange,
  userId,
}: UserDetailsDialogProps) {
  const { language } = useLanguage();
  const { 
    getUserDetails, 
    updateStatus, 
    assignSystemRole, 
    removeSystemRole,
    systemRoles,
    isUpdatingStatus,
    isAssigningRole,
    isRemovingRole
  } = useSystemUsers();
  
  const [userDetails, setUserDetails] = useState<any>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [selectedSystemRole, setSelectedSystemRole] = useState('');

  useEffect(() => {
    if (userId && open) {
      setIsLoadingDetails(true);
      getUserDetails(userId)
        .then(setUserDetails)
        .catch(console.error)
        .finally(() => setIsLoadingDetails(false));
    }
  }, [userId, open]);

  const handleStatusChange = (status: string) => {
    if (userId) {
      updateStatus({ user_id: userId, status });
    }
  };

  const handleAssignSystemRole = () => {
    if (userId && selectedSystemRole) {
      assignSystemRole({ 
        user_id: userId, 
        system_role_id: selectedSystemRole 
      });
      setSelectedSystemRole('');
    }
  };

  const handleRemoveSystemRole = (roleAssignmentId: string) => {
    removeSystemRole(roleAssignmentId);
  };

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

  if (isLoadingDetails) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </DialogHeader>
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!userDetails) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {userDetails.name}
          </DialogTitle>
          <DialogDescription>
            {language === 'en' ? 'User details and role management' : 'تفاصيل المستخدم وإدارة الأدوار'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{userDetails.user_id}</span>
              </div>
              <Badge className={getStatusColor(userDetails.status)}>
                {userDetails.status}
              </Badge>
            </div>

            {userDetails.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{userDetails.phone}</span>
              </div>
            )}

            {userDetails.job_title && (
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>{userDetails.job_title}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>{userDetails.language_preference === 'en' ? 'English' : 'العربية'}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                {language === 'en' ? 'Joined' : 'انضم'}{' '}
                {formatDistanceToNow(new Date(userDetails.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>

          <Separator />

          {/* Organization */}
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {language === 'en' ? 'Organization' : 'المنظمة'}
            </h3>
            {userDetails.organizations ? (
              <div className="text-sm">
                <p className="font-medium">{userDetails.organizations.name}</p>
                <p className="text-muted-foreground">
                  {userDetails.organizations.subscription_tier}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'No organization' : 'لا توجد منظمة'}
              </p>
            )}
          </div>

          <Separator />

          {/* System Roles */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4" />
              {language === 'en' ? 'System Roles' : 'أدوار النظام'}
            </h3>
            
            {userDetails.system_user_roles && userDetails.system_user_roles.length > 0 ? (
              <div className="space-y-2">
                {userDetails.system_user_roles.map((roleAssignment: any) => (
                  <div key={roleAssignment.id} className="flex items-center justify-between p-2 border rounded-lg">
                    <div>
                      <p className="font-medium">{roleAssignment.system_roles.name}</p>
                      {roleAssignment.system_roles.description && (
                        <p className="text-xs text-muted-foreground">
                          {roleAssignment.system_roles.description}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveSystemRole(roleAssignment.id)}
                      disabled={isRemovingRole}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'No system roles assigned' : 'لم يتم تعيين أدوار النظام'}
              </p>
            )}

            <div className="flex gap-2">
              <Select value={selectedSystemRole} onValueChange={setSelectedSystemRole}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={language === 'en' ? 'Select role' : 'اختر الدور'} />
                </SelectTrigger>
                <SelectContent>
                  {systemRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAssignSystemRole}
                disabled={!selectedSystemRole || isAssigningRole}
              >
                {language === 'en' ? 'Assign' : 'تعيين'}
              </Button>
            </div>
          </div>

          <Separator />

          {/* Status Management */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'User Status' : 'حالة المستخدم'}</Label>
            <Select value={userDetails.status} onValueChange={handleStatusChange} disabled={isUpdatingStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">
                  {language === 'en' ? 'Active' : 'نشط'}
                </SelectItem>
                <SelectItem value="invited">
                  {language === 'en' ? 'Invited' : 'مدعو'}
                </SelectItem>
                <SelectItem value="suspended">
                  {language === 'en' ? 'Suspended' : 'معلق'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
