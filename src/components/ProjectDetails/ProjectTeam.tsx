import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Users, UserCheck, Mail, Phone, Search } from 'lucide-react';
import { DemoProject } from '@/data/demoProjects';

interface ProjectTeamProps {
  project: DemoProject;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'project_manager' | 'field_staff' | 'donor';
  responsibilities: string[];
  joinDate: string;
  status: 'active' | 'inactive';
  avatar?: string;
}

interface RACIEntry {
  task: string;
  responsible: string[];
  accountable: string;
  consulted: string[];
  informed: string[];
}

// Demo team members
const demoTeamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '+1-555-0101',
    role: 'project_manager',
    responsibilities: ['Project Planning', 'Team Coordination', 'Stakeholder Management'],
    joinDate: '2024-01-15',
    status: 'active'
  },
  {
    id: '2',
    name: 'Ahmed Hassan',
    email: 'ahmed.hassan@example.com',
    phone: '+20-555-0202',
    role: 'field_staff',
    responsibilities: ['Data Collection', 'Community Engagement', 'Beneficiary Support'],
    joinDate: '2024-02-01',
    status: 'active'
  },
  {
    id: '3',
    name: 'Maria Rodriguez',
    email: 'maria.rodriguez@donor.org',
    phone: '+34-555-0303',
    role: 'donor',
    responsibilities: ['Funding Oversight', 'Report Review', 'Policy Guidance'],
    joinDate: '2024-01-10',
    status: 'active'
  },
  {
    id: '4',
    name: 'Dr. Michael Chen',
    email: 'michael.chen@example.com',
    phone: '+86-555-0404',
    role: 'admin',
    responsibilities: ['System Administration', 'Data Security', 'Technical Support'],
    joinDate: '2024-01-05',
    status: 'active'
  }
];

// Demo RACI matrix
const demoRACIMatrix: RACIEntry[] = [
  {
    task: 'Project Planning',
    responsible: ['Sarah Johnson'],
    accountable: 'Sarah Johnson',
    consulted: ['Dr. Michael Chen', 'Maria Rodriguez'],
    informed: ['Ahmed Hassan']
  },
  {
    task: 'Data Collection',
    responsible: ['Ahmed Hassan'],
    accountable: 'Sarah Johnson',
    consulted: ['Dr. Michael Chen'],
    informed: ['Maria Rodriguez']
  },
  {
    task: 'Report Generation',
    responsible: ['Sarah Johnson', 'Ahmed Hassan'],
    accountable: 'Sarah Johnson',
    consulted: ['Dr. Michael Chen'],
    informed: ['Maria Rodriguez']
  },
  {
    task: 'Budget Management',
    responsible: ['Sarah Johnson'],
    accountable: 'Maria Rodriguez',
    consulted: ['Dr. Michael Chen'],
    informed: ['Ahmed Hassan']
  }
];

export default function ProjectTeam({ project }: ProjectTeamProps) {
  const { language } = useLanguage();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(demoTeamMembers);
  const [raciMatrix, setRaciMatrix] = useState<RACIEntry[]>(demoRACIMatrix);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('team');

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'project_manager':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'field_staff':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'donor':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getRoleLabel = (role: string) => {
    if (language === 'en') {
      return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    switch (role) {
      case 'admin': return 'مدير النظام';
      case 'project_manager': return 'مدير المشروع';
      case 'field_staff': return 'موظف ميداني';
      case 'donor': return 'مانح';
      default: return role;
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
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

  const handleDelete = (id: string) => {
    setTeamMembers(prev => prev.filter(m => m.id !== id));
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Statistics
  const totalMembers = teamMembers.length;
  const activeMembers = teamMembers.filter(m => m.status === 'active').length;
  const roleStats = teamMembers.reduce((acc, member) => {
    acc[member.role] = (acc[member.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
              {activeMembers} {language === 'en' ? 'active' : 'نشط'}
            </p>
          </CardContent>
        </Card>

        {Object.entries(roleStats).map(([role, count]) => (
          <Card key={role}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{getRoleLabel(role)}</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
              <Badge className={getRoleColor(role)}>
                {getRoleLabel(role)}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <CardHeader className="pb-0">
              <div className="flex justify-between items-center">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="team">
                    {language === 'en' ? 'Team Members' : 'أعضاء الفريق'}
                  </TabsTrigger>
                  <TabsTrigger value="raci">
                    {language === 'en' ? 'RACI Matrix' : 'مصفوفة RACI'}
                  </TabsTrigger>
                </TabsList>
              </div>
            </CardHeader>

            <TabsContent value="team" className="p-6">
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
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
                      <SelectItem value="admin">{getRoleLabel('admin')}</SelectItem>
                      <SelectItem value="project_manager">{getRoleLabel('project_manager')}</SelectItem>
                      <SelectItem value="field_staff">{getRoleLabel('field_staff')}</SelectItem>
                      <SelectItem value="donor">{getRoleLabel('donor')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAdd}>
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Add Member' : 'إضافة عضو'}
                </Button>
              </div>

              {/* Team Members Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'en' ? 'Member' : 'العضو'}</TableHead>
                      <TableHead>{language === 'en' ? 'Role' : 'الدور'}</TableHead>
                      <TableHead>{language === 'en' ? 'Contact' : 'التواصل'}</TableHead>
                      <TableHead>{language === 'en' ? 'Responsibilities' : 'المسؤوليات'}</TableHead>
                      <TableHead>{language === 'en' ? 'Status' : 'الحالة'}</TableHead>
                      <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarImage src={member.avatar} />
                              <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{member.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {language === 'en' ? 'Joined' : 'انضم'}: {new Date(member.joinDate).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoleColor(member.role)}>
                            {getRoleLabel(member.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-1" />
                              {member.email}
                            </div>
                            <div className="flex items-center text-sm">
                              <Phone className="h-3 w-3 mr-1" />
                              {member.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            {member.responsibilities.slice(0, 2).map((resp, index) => (
                              <Badge key={index} variant="outline" className="mr-1 mb-1">
                                {resp}
                              </Badge>
                            ))}
                            {member.responsibilities.length > 2 && (
                              <Badge variant="outline">
                                +{member.responsibilities.length - 2} {language === 'en' ? 'more' : 'أكثر'}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(member.status)}>
                            {language === 'en' ? member.status : member.status === 'active' ? 'نشط' : 'غير نشط'}
                          </Badge>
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
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(member.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="raci" className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {language === 'en' ? 'RACI Matrix' : 'مصفوفة RACI'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Responsible, Accountable, Consulted, Informed'
                        : 'مسؤول، مساءل، مستشار، مُطلع'
                      }
                    </p>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Add Task' : 'إضافة مهمة'}
                  </Button>
                </div>

                {/* RACI Legend */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                  <div className="text-center">
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">R</Badge>
                    <div className="text-sm mt-1">
                      {language === 'en' ? 'Responsible' : 'مسؤول'}
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">A</Badge>
                    <div className="text-sm mt-1">
                      {language === 'en' ? 'Accountable' : 'مساءل'}
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">C</Badge>
                    <div className="text-sm mt-1">
                      {language === 'en' ? 'Consulted' : 'مستشار'}
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">I</Badge>
                    <div className="text-sm mt-1">
                      {language === 'en' ? 'Informed' : 'مُطلع'}
                    </div>
                  </div>
                </div>

                {/* RACI Matrix Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-48">
                          {language === 'en' ? 'Task' : 'المهمة'}
                        </TableHead>
                        {teamMembers.map(member => (
                          <TableHead key={member.id} className="text-center min-w-32">
                            <div className="font-medium">{member.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {getRoleLabel(member.role)}
                            </div>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {raciMatrix.map((entry, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{entry.task}</TableCell>
                          {teamMembers.map(member => {
                            const roles = [];
                            if (entry.responsible.includes(member.name)) roles.push('R');
                            if (entry.accountable === member.name) roles.push('A');
                            if (entry.consulted.includes(member.name)) roles.push('C');
                            if (entry.informed.includes(member.name)) roles.push('I');
                            
                            return (
                              <TableCell key={member.id} className="text-center">
                                <div className="flex justify-center gap-1">
                                  {roles.map(role => (
                                    <Badge
                                      key={role}
                                      className={
                                        role === 'R' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                                        role === 'A' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                                        role === 'C' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                      }
                                    >
                                      {role}
                                    </Badge>
                                  ))}
                                </div>
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Add/Edit Member Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isEditing 
                ? (language === 'en' ? 'Edit Team Member' : 'تعديل عضو الفريق')
                : (language === 'en' ? 'Add Team Member' : 'إضافة عضو للفريق')
              }
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Enter the details for this team member.'
                : 'أدخل تفاصيل عضو الفريق هذا.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                {language === 'en' ? 'Full Name' : 'الاسم الكامل'}
              </Label>
              <Input
                id="name"
                defaultValue={selectedMember?.name || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Enter full name' : 'أدخل الاسم الكامل'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
              </Label>
              <Input
                id="email"
                type="email"
                defaultValue={selectedMember?.email || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Enter email address' : 'أدخل عنوان البريد الإلكتروني'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="role" className="text-right">
                {language === 'en' ? 'Role' : 'الدور'}
              </Label>
              <Select defaultValue={selectedMember?.role || 'field_staff'}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{getRoleLabel('admin')}</SelectItem>
                  <SelectItem value="project_manager">{getRoleLabel('project_manager')}</SelectItem>
                  <SelectItem value="field_staff">{getRoleLabel('field_staff')}</SelectItem>
                  <SelectItem value="donor">{getRoleLabel('donor')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Save' : 'حفظ'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}