import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFinancialIncome } from '@/hooks/useFinancialIncome';
import AddIncomeDialog from './AddIncomeDialog';
import BulkUploadFinancialsDialog from '../BulkUploadFinancialsDialog';
import { Plus, Trash2, Upload } from 'lucide-react';
import { format } from 'date-fns';

interface FinancialIncomeProps {
  project: any;
}

export default function FinancialIncome({ project }: FinancialIncomeProps) {
  const { language } = useLanguage();
  const { income, addIncome, deleteIncome } = useFinancialIncome(project.id);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: project.currency || 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{language === 'en' ? 'Income / Funding' : 'الدخل / التمويل'}</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setBulkUploadOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Bulk Upload' : 'تحميل بالجملة'}
              </Button>
              <Button size="sm" onClick={() => setAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Add Income' : 'إضافة دخل'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Date' : 'التاريخ'}</TableHead>
                  <TableHead>{language === 'en' ? 'Source' : 'المصدر'}</TableHead>
                  <TableHead>{language === 'en' ? 'Description' : 'الوصف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Amount' : 'المبلغ'}</TableHead>
                  <TableHead className="text-right">{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {income.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      {language === 'en' ? 'No income records found' : 'لا توجد سجلات دخل'}
                    </TableCell>
                  </TableRow>
                ) : (
                  income.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{format(new Date(item.date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-green-50 text-green-700">
                          {item.source}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.description}</TableCell>
                      <TableCell className="font-medium text-green-600">
                        +{formatCurrency(Number(item.amount))}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteIncome.mutate(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            {language === 'en' ? 'Total Income:' : 'إجمالي الدخل:'}{' '}
            <span className="font-bold text-green-600">
              {formatCurrency(income.reduce((sum, item) => sum + Number(item.amount), 0))}
            </span>
          </div>
        </CardContent>
      </Card>

      <AddIncomeDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} projectId={project.id} />
      
      <BulkUploadFinancialsDialog
        open={bulkUploadOpen}
        onOpenChange={setBulkUploadOpen}
        mode="income"
        onUpload={async (incomeItems) => {
          for (const incomeItem of incomeItems) {
            await addIncome.mutateAsync({ ...incomeItem, project_id: project.id });
          }
        }}
      />
    </div>
  );
}