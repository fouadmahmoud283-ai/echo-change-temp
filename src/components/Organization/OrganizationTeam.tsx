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
import { Search, Users, UserCheck, UserX, Edit, Trash2 } from 'lucide-react';
import { useOrganizationTeam, OrganizationUser } from '@/hooks/useOrganizationTeam';
import { AddUserDialog } from './AddUserDialog';

export function OrganizationTeam() {
  const { language } = useLanguage();
  const { 
    organizationUsers, 
    organizationRoles, 
    userProfile,
    isLoading, 
    updateUserRole, 
    updateUserStatus, 
    removeUser 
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
    await removeUser.mutateAsync(userToDelete.user_id);
    setUserToDelete(null);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  const activeUsers = organizationUsers.filter(u => u.status === 'active').length;
  const invitedUsers = organizationUsers.filter(u => u.status === 'invited').length;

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
            <div className="flex items-center space-x-2">
              <UserX className="h-5 w-5 text-warning" />
              <div>
                <p className="text-2xl font-bold">{invitedUsers}</p>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Pending Invites' : 'الدعوات المعلقة'}
                </p>
              </div>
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

          {/* Users Table */}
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
                {filteredUsers.map((user) => (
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
                        <Select
                          value={user.user_roles[0]?.role.id || ''}
                          onValueChange={(value) => handleRoleChange(user.user_id, value)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {organizationRoles.map((role) => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge className={getRoleColor(user.user_roles[0]?.role.name || '')}>
                          {user.user_roles[0]?.role.name || 'No Role'}
                        </Badge>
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
              {language === 'en' 
                ? `Are you sure you want to remove ${userToDelete?.name} from your organization? This action cannot be undone.`
                : `هل أنت متأكد من أنك تريد إزالة ${userToDelete?.name} من منظمتك؟ لا يمكن التراجع عن هذا الإجراء.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser}>
              {language === 'en' ? 'Remove User' : 'إزالة مستخدم'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}