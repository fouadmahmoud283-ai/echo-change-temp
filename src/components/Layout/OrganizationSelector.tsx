import { Building2, Check, X } from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function OrganizationSelector() {
  const {
    selectedOrgId,
    userOrgId,
    activeOrgId,
    isSystemAdmin,
    organizations,
    setSelectedOrganization,
    clearSelection,
  } = useOrganization();

  // Only show for system admins
  if (!isSystemAdmin) {
    return null;
  }

  const activeOrg = organizations.find((org) => org.id === activeOrgId);
  const userOrg = organizations.find((org) => org.id === userOrgId);
  const isViewingDifferentOrg = selectedOrgId && selectedOrgId !== userOrgId;

  return (
    <div className="flex items-center gap-2">
      <Select
        value={activeOrgId || ''}
        onValueChange={(value) => setSelectedOrganization(value === userOrgId ? null : value)}
      >
        <SelectTrigger className="w-[240px] bg-background">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <SelectValue>
              {activeOrg?.name || 'Select organization'}
            </SelectValue>
          </div>
        </SelectTrigger>
        <SelectContent className="bg-background z-50">
          {organizations.map((org) => (
            <SelectItem key={org.id} value={org.id}>
              <div className="flex items-center justify-between w-full">
                <span>{org.name}</span>
                {org.id === userOrgId && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    My Org
                  </Badge>
                )}
                {org.id === activeOrgId && org.id !== userOrgId && (
                  <Check className="h-4 w-4 ml-2" />
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isViewingDifferentOrg && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearSelection}
          className="h-9"
          title="Reset to my organization"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
