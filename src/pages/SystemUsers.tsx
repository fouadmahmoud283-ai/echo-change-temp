import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemUsers } from '@/hooks/useSystemUsers';
import { useSystemOrganizations } from '@/hooks/useSystemOrganizations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Download, UserPlus } from 'lucide-react';
import SystemUsersTable from '@/components/SystemAdmin/SystemUsersTable';
import UserDetailsDialog from '@/components/SystemAdmin/UserDetailsDialog';
import InviteUserDialog from '@/components/SystemAdmin/InviteUserDialog';
import { Skeleton } from '@/components/ui/skeleton';

export default function SystemUsers() {
  const { language } = useLanguage();
  const { users, isLoading, deleteUser, inviteUser, isInvitingUser } = useSystemUsers();
  const { organizations } = useSystemOrganizations();

  const [searchQuery, setSearchQuery] = useState('');
  const [organizationFilter, setOrganizationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.user_id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOrg = organizationFilter === 'all' || user.organization_id === organizationFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesOrg && matchesStatus && matchesRole;
  });

  const handleViewDetails = (userId: string) => {
    setSelectedUserId(userId);
    setIsDetailsOpen(true);
  };

  const handleExport = () => {
    // Simple CSV export
    const headers = ['Name', 'Organization', 'Role', 'Status', 'Joined'];
    const rows = filteredUsers.map(user => [
      user.name,
      user.organizations?.name || 'N/A',
      user.role,
      user.status,
      new Date(user.created_at).toLocaleDateString(),
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString()}.csv`;
    a.click();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'System Users' : 'مستخدمو النظام'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'View and manage all users across organizations'
              : 'عرض وإدارة جميع المستخدمين عبر المنظمات'
            }
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsInviteOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Invite User' : 'دعوة مستخدم'}
          </Button>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Export' : 'تصدير'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={language === 'en' ? 'Search users...' : 'البحث عن المستخدمين...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={organizationFilter} onValueChange={setOrganizationFilter}>
          <SelectTrigger>
            <SelectValue placeholder={language === 'en' ? 'All Organizations' : 'جميع المنظمات'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {language === 'en' ? 'All Organizations' : 'جميع المنظمات'}
            </SelectItem>
            {organizations.map((org) => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder={language === 'en' ? 'All Status' : 'جميع الحالات'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {language === 'en' ? 'All Status' : 'جميع الحالات'}
            </SelectItem>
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

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 border rounded-lg">
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Total Users' : 'إجمالي المستخدمين'}
          </p>
          <p className="text-2xl font-bold">{users.length}</p>
        </div>
        <div className="p-4 border rounded-lg">
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Active' : 'نشط'}
          </p>
          <p className="text-2xl font-bold text-green-600">
            {users.filter(u => u.status === 'active').length}
          </p>
        </div>
        <div className="p-4 border rounded-lg">
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Invited' : 'مدعو'}
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {users.filter(u => u.status === 'invited').length}
          </p>
        </div>
        <div className="p-4 border rounded-lg">
          <p className="text-sm text-muted-foreground">
            {language === 'en' ? 'Suspended' : 'معلق'}
          </p>
          <p className="text-2xl font-bold text-orange-600">
            {users.filter(u => u.status === 'suspended').length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <SystemUsersTable
          users={filteredUsers}
          onViewDetails={handleViewDetails}
          onDeleteUser={deleteUser}
        />
      )}

      {/* User Details Dialog */}
      <UserDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        userId={selectedUserId}
      />

      {/* Invite User Dialog */}
      <InviteUserDialog
        open={isInviteOpen}
        onOpenChange={setIsInviteOpen}
        onInvite={(data) => {
          inviteUser({
            email: data.email,
            name: data.name,
            organization_id: data.organization_id,
            role: data.role,
            job_title: data.job_title,
          });
          setIsInviteOpen(false);
        }}
        isInviting={isInvitingUser}
      />
    </div>
  );
}
