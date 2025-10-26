import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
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
import { Plus, Search, Grid, List } from 'lucide-react';
import OrganizationCard from '@/components/SystemAdmin/OrganizationCard';
import OrganizationFormDialog from '@/components/SystemAdmin/OrganizationFormDialog';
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
import type { Organization } from '@/hooks/useSystemOrganizations';

export default function SystemOrganizations() {
  const { language } = useLanguage();
  const {
    organizations,
    isLoading,
    createOrganization,
    updateOrganization,
    toggleStatus,
    deleteOrganization,
    isCreating,
    isUpdating,
  } = useSystemOrganizations();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orgToDelete, setOrgToDelete] = useState<string | null>(null);

  // Filter organizations
  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch = org.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || org.status === statusFilter;
    const matchesTier = tierFilter === 'all' || org.subscription_tier === tierFilter;
    return matchesSearch && matchesStatus && matchesTier;
  });

  const handleCreate = () => {
    setSelectedOrg(null);
    setIsFormOpen(true);
  };

  const handleEdit = (org: Organization) => {
    setSelectedOrg(org);
    setIsFormOpen(true);
  };

  const handleSubmit = (data: any) => {
    if (selectedOrg) {
      updateOrganization(data);
    } else {
      createOrganization(data);
    }
    setIsFormOpen(false);
  };

  const handleDeleteClick = (id: string) => {
    setOrgToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (orgToDelete) {
      deleteOrganization(orgToDelete);
      setDeleteDialogOpen(false);
      setOrgToDelete(null);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'Organizations' : 'المنظمات'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en'
              ? 'Manage system organizations and their settings'
              : 'إدارة منظمات النظام وإعداداتها'
            }
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Create Organization' : 'إنشاء منظمة'}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={language === 'en' ? 'Search organizations...' : 'البحث عن المنظمات...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={language === 'en' ? 'All Status' : 'جميع الحالات'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{language === 'en' ? 'All Status' : 'جميع الحالات'}</SelectItem>
            <SelectItem value="active">{language === 'en' ? 'Active' : 'نشط'}</SelectItem>
            <SelectItem value="suspended">{language === 'en' ? 'Suspended' : 'معلق'}</SelectItem>
            <SelectItem value="inactive">{language === 'en' ? 'Inactive' : 'غير نشط'}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={language === 'en' ? 'All Tiers' : 'جميع المستويات'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{language === 'en' ? 'All Tiers' : 'جميع المستويات'}</SelectItem>
            <SelectItem value="basic">Basic</SelectItem>
            <SelectItem value="premium">Premium</SelectItem>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Organizations List/Grid */}
      {isLoading ? (
        <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'space-y-4'}>
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : filteredOrgs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {language === 'en' ? 'No organizations found' : 'لم يتم العثور على منظمات'}
          </p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'space-y-4'}>
          {filteredOrgs.map((org) => (
            <OrganizationCard
              key={org.id}
              organization={org}
              usersCount={org.users_count || 0}
              projectsCount={org.projects_count || 0}
              onEdit={handleEdit}
              onToggleStatus={toggleStatus}
              onDelete={handleDeleteClick}
              onViewDetails={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <OrganizationFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        organization={selectedOrg}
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
                ? 'This will deactivate the organization. All users and data will be preserved but inaccessible.'
                : 'سيؤدي هذا إلى إلغاء تنشيط المنظمة. سيتم الحفاظ على جميع المستخدمين والبيانات ولكن لن يمكن الوصول إليها.'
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
    </div>
  );
}
