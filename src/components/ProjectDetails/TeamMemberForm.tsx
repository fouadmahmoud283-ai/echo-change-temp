import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { TeamMember, Role, AddTeamMemberData } from '@/hooks/useTeam';

interface TeamMemberFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AddTeamMemberData) => void;
  member?: TeamMember | null;
  roles: Role[];
  availableUsers: Array<{ user_id: string; name: string }>;
  isLoading?: boolean;
  isEditing?: boolean;
}

export default function TeamMemberForm({
  isOpen,
  onClose,
  onSubmit,
  member,
  roles,
  availableUsers,
  isLoading = false,
  isEditing = false
}: TeamMemberFormProps) {
  const { language } = useLanguage();
  const [selectedUserId, setSelectedUserId] = useState(member?.user_id || '');
  const [selectedRoleId, setSelectedRoleId] = useState(member?.role_id || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUserId || !selectedRoleId) return;

    onSubmit({
      user_id: selectedUserId,
      role_id: selectedRoleId
    });

    if (!isEditing) {
      setSelectedUserId('');
      setSelectedRoleId('');
    }
    onClose();
  };

  const handleClose = () => {
    if (!isEditing) {
      setSelectedUserId('');
      setSelectedRoleId('');
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing 
              ? (language === 'en' ? 'Edit Team Member' : 'تعديل عضو الفريق')
              : (language === 'en' ? 'Add Team Member' : 'إضافة عضو فريق')
            }
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? (language === 'en' ? 'Update the team member\'s role.' : 'تحديث دور عضو الفريق.')
              : (language === 'en' ? 'Add a new member to the project team.' : 'إضافة عضو جديد إلى فريق المشروع.')
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEditing && (
            <div className="space-y-2">
              <Label htmlFor="user">
                {language === 'en' ? 'Team Member' : 'عضو الفريق'}
              </Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId} required>
                <SelectTrigger>
                  <SelectValue 
                    placeholder={language === 'en' ? 'Select a user' : 'اختر مستخدم'} 
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.map((user) => (
                    <SelectItem key={user.user_id} value={user.user_id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="role">
              {language === 'en' ? 'Role' : 'الدور'}
            </Label>
            <Select value={selectedRoleId} onValueChange={setSelectedRoleId} required>
              <SelectTrigger>
                <SelectValue 
                  placeholder={language === 'en' ? 'Select a role' : 'اختر دور'} 
                />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !selectedUserId || !selectedRoleId}
            >
              {isLoading 
                ? (language === 'en' ? 'Saving...' : 'جاري الحفظ...')
                : isEditing
                  ? (language === 'en' ? 'Update' : 'تحديث')
                  : (language === 'en' ? 'Add Member' : 'إضافة عضو')
              }
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}