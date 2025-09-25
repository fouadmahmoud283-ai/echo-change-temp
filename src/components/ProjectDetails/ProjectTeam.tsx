import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Users, UserCheck, Clock, Search } from 'lucide-react';
import { useTeam, TeamMember, Role, AddTeamMemberData } from '@/hooks/useTeam';
import TeamMemberForm from './TeamMemberForm';

interface ProjectTeamProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

export default function ProjectTeam({ project }: ProjectTeamProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Use the database hook
  const {
    teamMembers,
    roles,
    availableUsers,
    isLoading,
    error,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember
  } = useTeam(project.id);

  const filteredMembers = teamMembers.filter(member => {
    const memberName = member.profile?.name || '';
    const matchesSearch = memberName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || member.role_id === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case 'project manager':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'field officer':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'data analyst':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'viewer':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const handleAdd = () => {
    setSelectedMember(null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (member: TeamMember) => {
    setSelectedMember(member);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleAddMember = (data: AddTeamMemberData) => {
    addTeamMember.mutate(data);
  };

  const handleUpdateRole = (data: AddTeamMemberData) => {
    if (selectedMember) {
      updateTeamMemberRole.mutate({
        memberId: selectedMember.id,
        roleId: data.role_id
      });
    }
  };

  const handleRemoveMember = (memberId: string) => {
    removeTeamMember.mutate(memberId);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Statistics
  const totalMembers = teamMembers.length;
  const roleStats = teamMembers.reduce((acc, member) => {
    const roleName = member.role.name;
    acc[roleName] = (acc[roleName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg"></div>
          ))}
        </div>
        <div className="h-96 bg-muted rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Members' : 'إجمالي الأعضاء'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active team members' : 'أعضاء الفريق النشطون'}
            </p>
          </CardContent>
        </Card>

        {Object.entries(roleStats).map(([roleName, count]) => (
          <Card key={roleName}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{roleName}</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
              <Badge className={getRoleColor(roleName)}>
                {roleName}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Team Members Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>
              {language === 'en' ? 'Team Members' : 'أعضاء الفريق'}
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={language === 'en' ? 'Search team members...' : 'البحث في أعضاء الفريق...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder={language === 'en' ? 'Filter by role' : 'تصفية حسب الدور'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'en' ? 'All Roles' : 'جميع الأدوار'}</SelectItem>
                  {roles.map(role => (
                    <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Add Member' : 'إضافة عضو'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Team Members Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Member' : 'العضو'}</TableHead>
                  <TableHead>{language === 'en' ? 'Role' : 'الدور'}</TableHead>
                  <TableHead>{language === 'en' ? 'Joined' : 'تاريخ الانضمام'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      {language === 'en' ? 'No team members found' : 'لا يوجد أعضاء فريق'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMembers.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback>
                              {getInitials(member.profile?.name || 'Unknown')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{member.profile?.name || 'Unknown User'}</div>
                            <div className="text-sm text-muted-foreground">
                              {language === 'en' ? 'User ID:' : 'معرف المستخدم:'} {member.user_id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRoleColor(member.role.name)}>
                          {member.role.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(member.joined_at).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(member)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {language === 'en' ? 'Remove Team Member' : 'إزالة عضو الفريق'}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {language === 'en' 
                                    ? 'Are you sure you want to remove this team member? This action cannot be undone.'
                                    : 'هل أنت متأكد من إزالة عضو الفريق هذا؟ لا يمكن التراجع عن هذا الإجراء.'
                                  }
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {language === 'en' ? 'Cancel' : 'إلغاء'}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleRemoveMember(member.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  {language === 'en' ? 'Remove' : 'إزالة'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Team Member Form Dialog */}
      <TeamMemberForm
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={isEditing ? handleUpdateRole : handleAddMember}
        member={selectedMember}
        roles={roles}
        availableUsers={availableUsers}
        isLoading={addTeamMember.isPending || updateTeamMemberRole.isPending}
        isEditing={isEditing}
      />
    </div>
  );
}