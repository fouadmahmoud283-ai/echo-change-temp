import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2 } from 'lucide-react';
import { ceaTranslations } from '@/translations/cea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import type { CEAIntervention } from '@/types/cea';
import { format } from 'date-fns';

interface InterventionListProps {
  interventions: CEAIntervention[];
  onEdit: (intervention: CEAIntervention) => void;
  onDelete: (id: string) => void;
}

export default function InterventionList({ interventions, onEdit, onDelete }: InterventionListProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      planned: 'outline',
      active: 'default',
      completed: 'secondary',
    };
    return <Badge variant={variants[status] || 'default'}>{t[status as keyof typeof t] || status}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    return <Badge variant="outline">{t[type as keyof typeof t] || type}</Badge>;
  };

  if (interventions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-2">{t.noInterventions}</p>
        <p className="text-sm text-muted-foreground">{t.noInterventionsDescription}</p>
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.name}</TableHead>
              <TableHead>{t.type}</TableHead>
              <TableHead>{t.status}</TableHead>
              <TableHead>{t.population}</TableHead>
              <TableHead>{t.startDate}</TableHead>
              <TableHead className="text-right">{t.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {interventions.map((intervention) => (
              <TableRow key={intervention.id}>
                <TableCell className="font-medium">
                  <div>
                    <div>{language === 'ar' && intervention.name_ar ? intervention.name_ar : intervention.name}</div>
                    {intervention.description && (
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {language === 'ar' && intervention.description_ar ? intervention.description_ar : intervention.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>{getTypeBadge(intervention.intervention_type)}</TableCell>
                <TableCell>{getStatusBadge(intervention.status)}</TableCell>
                <TableCell>{intervention.target_population?.toLocaleString() || '-'}</TableCell>
                <TableCell>
                  {intervention.start_date ? format(new Date(intervention.start_date), 'MMM d, yyyy') : '-'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(intervention)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(intervention.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.delete}</AlertDialogTitle>
            <AlertDialogDescription>{t.deleteConfirmation}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  onDelete(deleteId);
                  setDeleteId(null);
                }
              }}
            >
              {t.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
