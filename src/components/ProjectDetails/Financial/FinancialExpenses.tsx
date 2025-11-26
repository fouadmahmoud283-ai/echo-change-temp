import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFinancialExpenses } from '@/hooks/useFinancialExpenses';
import AddExpenseDialog from './AddExpenseDialog';
import BulkUploadFinancialsDialog from '../BulkUploadFinancialsDialog';
import { Plus, Search, Download, Trash2, FileText, Upload } from 'lucide-react';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

interface FinancialExpensesProps {
  project: any;
}

export default function FinancialExpenses({ project }: FinancialExpensesProps) {
  const { language } = useLanguage();
  const { expenses, addExpense, deleteExpense } = useFinancialExpenses(project.id);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredExpenses = expenses.filter((exp) =>
    exp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: project.currency || 'USD',
    }).format(amount);
  };

  const handleExport = () => {
    const data = expenses.map((exp) => ({
      Date: format(new Date(exp.date), 'yyyy-MM-dd'),
      Category: exp.category,
      Description: exp.description,
      Amount: exp.amount,
      'Payment Type': exp.payment_type,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Expenses');
    XLSX.writeFile(wb, `${project.name}_expenses.xlsx`);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{language === 'en' ? 'Expenses' : 'المصروفات'}</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Export' : 'تصدير'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setBulkUploadOpen(true)}>
                <Upload className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Bulk Upload' : 'تحميل بالجملة'}
              </Button>
              <Button size="sm" onClick={() => setAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Add Expense' : 'إضافة مصروف'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'en' ? 'Search expenses...' : 'البحث في المصروفات...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Date' : 'التاريخ'}</TableHead>
                  <TableHead>{language === 'en' ? 'Category' : 'الفئة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Description' : 'الوصف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Amount' : 'المبلغ'}</TableHead>
                  <TableHead>{language === 'en' ? 'Payment Type' : 'نوع الدفع'}</TableHead>
                  <TableHead>{language === 'en' ? 'Receipt' : 'الإيصال'}</TableHead>
                  <TableHead className="text-right">{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      {language === 'en' ? 'No expenses found' : 'لا توجد مصروفات'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>{format(new Date(expense.date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-primary/10 text-primary">
                          {expense.category}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{expense.description}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(Number(expense.amount))}</TableCell>
                      <TableCell>{expense.payment_type}</TableCell>
                      <TableCell>
                        {expense.receipt_url ? (
                          <a
                            href={expense.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            <FileText className="h-4 w-4" />
                          </a>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteExpense.mutate(expense.id)}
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
            {language === 'en' ? 'Total Expenses:' : 'إجمالي المصروفات:'}{' '}
            <span className="font-bold text-foreground">
              {formatCurrency(filteredExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0))}
            </span>
          </div>
        </CardContent>
      </Card>

      <AddExpenseDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} projectId={project.id} />
      
      <BulkUploadFinancialsDialog
        open={bulkUploadOpen}
        onOpenChange={setBulkUploadOpen}
        mode="expenses"
        onUpload={async (expenses) => {
          for (const expense of expenses) {
            await addExpense.mutateAsync({ ...expense, project_id: project.id });
          }
        }}
      />
    </div>
  );
}