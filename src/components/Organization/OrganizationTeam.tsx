import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Search, Users, UserCheck, UserX, Edit, Trash2, Mail, Ban, Clock, AlertCircle } from 'lucide-react';
import { useOrganizationTeam, OrganizationUser } from '@/hooks/useOrganizationTeam';
import { AddUserDialog } from './AddUserDialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function OrganizationTeam() {
  const { language } = useLanguage();
  const { 
    organizationUsers, 
    organizationRoles, 
    userProfile,
    isLoading, 
    updateUserRole, 
    updateUserStatus, 
    removeUser,
    cancelInvitation,
    resendInvitation
  } = useOrganizationTeam();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [userToDelete, setUserToDelete] = useState<OrganizationUser | null>(null);

  // Check if current user has admin permissions
  const isOrgAdmin = userProfile && organizationUsers.find(u => u.user_id === userProfile.user_id)?.user_roles.some(ur => ur.role.name === 'Org Admin');

  const filteredUsers = organizationUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.user_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || 
                       user.user_roles.some(ur => ur.role.id === roleFilter);
    
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-success border-success/20';
      case 'inactive': return 'bg-muted text-muted-foreground border-muted-foreground/20';
      case 'invited': return 'bg-warning/10 text-warning border-warning/20';
      default: return 'bg-muted text-muted-foreground border-muted-foreground/20';
    }
  };

  const getRoleColor = (roleName: string) => {
    switch (roleName) {
      case 'Org Admin': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'Finance Officer': return 'bg-primary/10 text-primary border-primary/20';
      case 'Monitoring Officer': return 'bg-secondary/10 text-secondary border-secondary/20';
      case 'Field Staff': return 'bg-accent/10 text-accent border-accent/20';
      default: return 'bg-muted text-muted-foreground border-muted-foreground/20';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleRoleChange = async (userId: string, roleId: string) => {
    if (!isOrgAdmin) return;
    await updateUserRole.mutateAsync({ userId, roleId });
  };

  const handleStatusToggle = async (userId: string, currentStatus: 'active' | 'inactive') => {
    if (!isOrgAdmin) return;
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await updateUserStatus.mutateAsync({ userId, status: newStatus });
  };

  const handleDeleteUser = async () => {
    if (!userToDelete || !isOrgAdmin) return;
    
    // If user is invited, cancel the invitation instead
    if (userToDelete.status === 'invited') {
      await cancelInvitation.mutateAsync(userToDelete.user_id);
    } else {
      await removeUser.mutateAsync(userToDelete.user_id);
    }
    setUserToDelete(null);
  };

  const handleResendInvitation = async (user: OrganizationUser) => {
    if (!isOrgAdmin) return;
    // Get user email from user_id - we need to fetch it
    const email = user.user_id; // This is actually stored but we need proper way to get it
    await resendInvitation.mutateAsync({
      userId: user.user_id,
      email: email,
      name: user.name
    });
  };

  const isInvitationExpired = (expiresAt?: string) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const getTimeRemaining = (expiresAt?: string) => {
    if (!expiresAt) return '';
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    
    if (diff < 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h`;
    return '< 1h';
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const activeUsers = organizationUsers.filter(u => u.status === 'active').length;
  const pendingInvites = organizationUsers.filter(u => u.status === 'invited');
  const invitedUsers = pendingInvites.length;
  const expiringInvites = pendingInvites.filter(u => {
    if (!u.invitation_expires_at) return false;
    const expires = new Date(u.invitation_expires_at);
    const oneDayFromNow = new Date();
    oneDayFromNow.setDate(oneDayFromNow.getDate() + 1);
    return expires <= oneDayFromNow && expires > new Date();
  }).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{organizationUsers.length}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Total Users' : 'إجمالي المستخدمين'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <UserCheck className="h-5 w-5 text-success" />
              <div>
                <p className="text-2xl font-bold">{activeUsers}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Active Users' : 'المستخدمون النشطون'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <UserX className="h-5 w-5 text-warning" />
                <div>
                  <p className="text-2xl font-bold">{invitedUsers}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'Pending Invites' : 'الدعوات المعلقة'}
                  </p>
                </div>
              </div>
              {expiringInvites > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {expiringInvites}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      {language === 'en' 
                        ? `${expiringInvites} invitation${expiringInvites > 1 ? 's' : ''} expiring within 24 hours`
                        : `${expiringInvites} دعوة تنتهي خلال 24 ساعة`
                      }
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <CardTitle>
              {language === 'en' ? 'Organization Team' : 'فريق المنظمة'}
            </CardTitle>
            {isOrgAdmin && (
              <AddUserDialog roles={organizationRoles} />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'en' ? 'Search users...' : 'البحث عن المستخدمين...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder={language === 'en' ? 'Filter by role' : 'تصفية حسب الدور'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {language === 'en' ? 'All Roles' : 'جميع الأدوار'}
                </SelectItem>
                {organizationRoles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder={language === 'en' ? 'Filter by status' : 'تصفية حسب الحالة'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {language === 'en' ? 'All Status' : 'جميع الحالات'}
                </SelectItem>
                <SelectItem value="active">
                  {language === 'en' ? 'Active' : 'نشط'}
                </SelectItem>
                <SelectItem value="inactive">
                  {language === 'en' ? 'Inactive' : 'غير نشط'}
                </SelectItem>
                <SelectItem value="invited">
                  {language === 'en' ? 'Invited' : 'مدعو'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Pending Invites Section */}
          {pendingInvites.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning" />
                {language === 'en' ? 'Pending Invitations' : 'الدعوات المعلقة'}
              </h3>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'en' ? 'User' : 'المستخدم'}</TableHead>
                      <TableHead>{language === 'en' ? 'Role' : 'الدور'}</TableHead>
                      <TableHead>{language === 'en' ? 'Sent' : 'تاريخ الإرسال'}</TableHead>
                      <TableHead>{language === 'en' ? 'Expires' : 'تنتهي'}</TableHead>
                      <TableHead>{language === 'en' ? 'Resent' : 'إعادة الإرسال'}</TableHead>
                      {isOrgAdmin && <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingInvites.map((user) => {
                      const expired = isInvitationExpired(user.invitation_expires_at);
                      return (
                        <TableRow key={user.user_id} className={expired ? 'opacity-60' : ''}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar>
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-sm text-muted-foreground">{user.user_id}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getRoleColor(user.user_roles[0]?.role.name || '')}>
                              {user.user_roles[0]?.role.name || 'No Role'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {user.invitation_sent_at 
                                ? new Date(user.invitation_sent_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')
                                : '-'
                              }
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {expired ? (
                                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  {language === 'en' ? 'Expired' : 'منتهية'}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  {getTimeRemaining(user.invitation_expires_at)}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {user.invitation_resent_count || 0}x
                            </Badge>
                          </TableCell>
                          {isOrgAdmin && (
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleResendInvitation(user)}
                                      >
                                        <Mail className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      {language === 'en' ? 'Resend Invitation' : 'إعادة إرسال الدعوة'}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setUserToDelete(user)}
                                      >
                                        <Ban className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      {language === 'en' ? 'Cancel Invitation' : 'إلغاء الدعوة'}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Active/Inactive Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'User' : 'المستخدم'}</TableHead>
                  <TableHead>{language === 'en' ? 'Role' : 'الدور'}</TableHead>
                  <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Language' : 'اللغة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Joined' : 'تاريخ الانضمام'}</TableHead>
                  {isOrgAdmin && <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.filter(u => u.status !== 'invited').map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.user_id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {isOrgAdmin ? (
                        <div className="flex items-center gap-2">
                          <Select
                            value={user.user_roles[0]?.role.id || ''}
                            onValueChange={(value) => handleRoleChange(user.user_id, value)}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder={user.user_roles.length === 0 ? (language === 'en' ? 'Assign Role' : 'تعيين دور') : undefined} />
                            </SelectTrigger>
                            <SelectContent>
                              {organizationRoles.map((role) => (
                                <SelectItem key={role.id} value={role.id}>
                                  {role.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {user.has_incomplete_setup && (
                            <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              {language === 'en' ? 'No Role' : 'بدون دور'}
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleColor(user.user_roles[0]?.role.name || '')}>
                            {user.user_roles[0]?.role.name || (language === 'en' ? 'No Role' : 'بدون دور')}
                          </Badge>
                          {user.has_incomplete_setup && (
                            <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                              <AlertCircle className="h-3 w-3 mr-1" />
                            </Badge>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(user.status)}>
                        {language === 'en' 
                          ? user.status.charAt(0).toUpperCase() + user.status.slice(1)
                          : user.status === 'active' ? 'نشط' 
                            : user.status === 'inactive' ? 'غير نشط' 
                            : 'مدعو'
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {user.language_preference === 'ar' ? 'العربية' : 'English'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(user.created_at).toLocaleDateString(
                        language === 'ar' ? 'ar-SA' : 'en-US'
                      )}
                    </TableCell>
                    {isOrgAdmin && (
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStatusToggle(user.user_id, user.status as 'active' | 'inactive')}
                            disabled={user.status === 'invited'}
                          >
                            {user.status === 'active' ? (
                              <UserX className="h-4 w-4" />
                            ) : (
                              <UserCheck className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setUserToDelete(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {language === 'en' ? 'No users found' : 'لم يتم العثور على مستخدمين'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'en' ? 'Remove User' : 'إزالة مستخدم'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete?.status === 'invited' ? (
                language === 'en' 
                  ? `Are you sure you want to cancel the invitation for ${userToDelete?.name}? They will no longer be able to join using this invitation.`
                  : `هل أنت متأكد من أنك تريد إلغاء دعوة ${userToDelete?.name}؟ لن يتمكنوا من الانضمام باستخدام هذه الدعوة.`
              ) : (
                language === 'en' 
                  ? `Are you sure you want to remove ${userToDelete?.name} from your organization? This action cannot be undone.`
                  : `هل أنت متأكد من أنك تريد إزالة ${userToDelete?.name} من منظمتك؟ لا يمكن التراجع عن هذا الإجراء.`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser}>
              {userToDelete?.status === 'invited' 
                ? (language === 'en' ? 'Cancel Invitation' : 'إلغاء الدعوة')
                : (language === 'en' ? 'Remove User' : 'إزالة مستخدم')
              }
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}