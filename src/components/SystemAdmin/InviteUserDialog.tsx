import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSystemOrganizations } from '@/hooks/useSystemOrganizations';
import { Loader2 } from 'lucide-react';

const inviteUserSchema = z.object({
  email: z.string().email('Invalid email address').max(255, 'Email too long'),
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
  organization_id: z.string().uuid('Organization is required'),
  role: z.enum(['field_staff', 'project_manager', 'org_admin']),
  job_title: z.string().trim().max(100, 'Job title too long').optional(),
});

type InviteUserFormValues = z.infer<typeof inviteUserSchema>;

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (data: InviteUserFormValues) => void;
  isInviting: boolean;
}

export default function InviteUserDialog({
  open,
  onOpenChange,
  onInvite,
  isInviting,
}: InviteUserDialogProps) {
  const { language } = useLanguage();
  const { organizations } = useSystemOrganizations();

  const form = useForm<InviteUserFormValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      email: '',
      name: '',
      organization_id: '',
      role: 'field_staff',
      job_title: '',
    },
  });

  const handleSubmit = (data: InviteUserFormValues) => {
    onInvite(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Invite New User' : 'دعوة مستخدم جديد'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Send an invitation email to a new user to join the system.'
              : 'إرسال بريد إلكتروني دعوة إلى مستخدم جديد للانضمام إلى النظام.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'en' ? 'Name' : 'الاسم'}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={language === 'en' ? 'John Doe' : 'أحمد محمد'}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {language === 'en' ? 'Email' : 'البريد الإلكتروني'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={language === 'en' ? 'john@example.com' : 'أحمد@مثال.com'}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="organization_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {language === 'en' ? 'Organization' : 'المنظمة'}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            language === 'en'
                              ? 'Select organization'
                              : 'اختر المنظمة'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {organizations.map((org) => (
                        <SelectItem key={org.id} value={org.id}>
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'en' ? 'Role' : 'الدور'}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="field_staff">
                        {language === 'en' ? 'Field Staff' : 'موظف ميداني'}
                      </SelectItem>
                      <SelectItem value="project_manager">
                        {language === 'en' ? 'Project Manager' : 'مدير مشروع'}
                      </SelectItem>
                      <SelectItem value="org_admin">
                        {language === 'en' ? 'Organization Admin' : 'مسؤول المنظمة'}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="job_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {language === 'en' ? 'Job Title (Optional)' : 'المسمى الوظيفي (اختياري)'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={language === 'en' ? 'Project Coordinator' : 'منسق مشروع'}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isInviting}
              >
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </Button>
              <Button type="submit" disabled={isInviting}>
                {isInviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {language === 'en' ? 'Send Invitation' : 'إرسال الدعوة'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
