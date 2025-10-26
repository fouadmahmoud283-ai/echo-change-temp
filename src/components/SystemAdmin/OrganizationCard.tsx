import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { Building2, Users, FolderKanban, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Organization } from '@/hooks/useSystemOrganizations';

interface OrganizationCardProps {
  organization: Organization;
  usersCount?: number;
  projectsCount?: number;
  onEdit: (org: Organization) => void;
  onToggleStatus: (params: { id: string; status: 'active' | 'suspended' }) => void;
  onDelete: (id: string) => void;
  onViewDetails: (org: Organization) => void;
}

export default function OrganizationCard({
  organization,
  usersCount = 0,
  projectsCount = 0,
  onEdit,
  onToggleStatus,
  onDelete,
  onViewDetails,
}: OrganizationCardProps) {
  const { language } = useLanguage();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'suspended':
        return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'inactive':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'enterprise':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'premium':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'basic':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-start space-x-3 rtl:space-x-reverse flex-1">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate">{organization.name}</CardTitle>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant="outline" className={getStatusColor(organization.status)}>
                {language === 'en' ? organization.status : 
                  organization.status === 'active' ? 'نشط' :
                  organization.status === 'suspended' ? 'معلق' : 'غير نشط'}
              </Badge>
              <Badge variant="outline" className={getTierColor(organization.subscription_tier)}>
                {organization.subscription_tier}
              </Badge>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onViewDetails(organization)}>
              {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(organization)}>
              {language === 'en' ? 'Edit' : 'تعديل'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {organization.status === 'active' ? (
              <DropdownMenuItem onClick={() => onToggleStatus({ id: organization.id, status: 'suspended' })}>
                {language === 'en' ? 'Suspend' : 'تعليق'}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => onToggleStatus({ id: organization.id, status: 'active' })}>
                {language === 'en' ? 'Activate' : 'تفعيل'}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDelete(organization.id)}
            >
              {language === 'en' ? 'Delete' : 'حذف'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'Users' : 'المستخدمون'}
              </p>
              <p className="text-lg font-semibold">
                {usersCount}/{organization.max_users}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'Projects' : 'المشاريع'}
              </p>
              <p className="text-lg font-semibold">
                {projectsCount}/{organization.max_projects}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => onViewDetails(organization)}
        >
          {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
        </Button>
      </CardFooter>
    </Card>
  );
}
