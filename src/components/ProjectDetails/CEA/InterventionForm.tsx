import { useForm } from 'react-hook-form';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { CEAIntervention } from '@/types/cea';

interface InterventionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intervention?: CEAIntervention;
  projectId: string;
  onSubmit: (data: any) => void;
}

export default function InterventionForm({
  open,
  onOpenChange,
  intervention,
  projectId,
  onSubmit,
}: InterventionFormProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  const form = useForm({
    defaultValues: {
      name: intervention?.name || '',
      name_ar: intervention?.name_ar || '',
      description: intervention?.description || '',
      description_ar: intervention?.description_ar || '',
      intervention_type: intervention?.intervention_type || 'program',
      target_population: intervention?.target_population || undefined,
      status: intervention?.status || 'planned',
      start_date: intervention?.start_date || '',
      end_date: intervention?.end_date || '',
    },
  });

  const handleSubmit = (data: any) => {
    onSubmit({
      ...data,
      project_id: projectId,
      target_population: data.target_population ? parseInt(data.target_population) : null,
    });
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {intervention ? t.editIntervention : t.addIntervention}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                rules={{ required: 'Name is required' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.interventionName} (EN)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., School Nutrition Program" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name_ar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.interventionName} (AR)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="مثال: برنامج التغذية المدرسية" dir="rtl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="intervention_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.interventionType}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="program">{t.types.program}</SelectItem>
                        <SelectItem value="service">{t.types.service}</SelectItem>
                        <SelectItem value="activity">{t.types.activity}</SelectItem>
                        <SelectItem value="policy">{t.types.policy}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.status}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="planned">{t.statuses.planned}</SelectItem>
                        <SelectItem value="active">{t.statuses.active}</SelectItem>
                        <SelectItem value="completed">{t.statuses.completed}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="target_population"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.targetPopulation}</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder="e.g., 500" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.startDate}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.endDate}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.description} (EN)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="Describe the intervention..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description_ar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.description} (AR)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="وصف التدخل..." dir="rtl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t.cancel}
              </Button>
              <Button type="submit">{t.save}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
