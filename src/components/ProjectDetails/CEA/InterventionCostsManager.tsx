import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, Link, DollarSign } from 'lucide-react';
import { useCEAInterventionCosts } from '@/hooks/useCEAInterventionCosts';
import { useFinancialExpenses } from '@/hooks/useFinancialExpenses';
import type { CEAInterventionCost } from '@/types/cea';

interface InterventionCostsManagerProps {
  interventionId: string;
  projectId: string;
}

export default function InterventionCostsManager({ interventionId, projectId }: InterventionCostsManagerProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCost, setEditingCost] = useState<CEAInterventionCost | null>(null);
  const [showExpenseLink, setShowExpenseLink] = useState(false);

  const { costs, isLoading, createCost, updateCost, deleteCost } = useCEAInterventionCosts(interventionId);
  const { expenses } = useFinancialExpenses(projectId);

  const [formData, setFormData] = useState<{
    cost_category: 'direct' | 'indirect' | 'capital' | 'operating';
    amount: string;
    time_period: 'one-time' | 'monthly' | 'annual';
    description: string;
    linked_expense_id: string;
  }>({
    cost_category: 'direct',
    amount: '',
    time_period: 'one-time',
    description: '',
    linked_expense_id: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const costData = {
      intervention_id: interventionId,
      cost_category: formData.cost_category,
      amount: parseFloat(formData.amount),
      time_period: formData.time_period,
      description: formData.description || undefined,
      linked_expense_id: formData.linked_expense_id || undefined,
    };

    if (editingCost) {
      updateCost.mutate({ id: editingCost.id, ...costData });
    } else {
      createCost.mutate(costData);
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      cost_category: 'direct',
      amount: '',
      time_period: 'one-time',
      description: '',
      linked_expense_id: '',
    });
    setEditingCost(null);
    setShowExpenseLink(false);
  };

  const handleEdit = (cost: CEAInterventionCost) => {
    setEditingCost(cost);
    setFormData({
      cost_category: cost.cost_category,
      amount: cost.amount.toString(),
      time_period: cost.time_period,
      description: cost.description || '',
      linked_expense_id: cost.linked_expense_id || '',
    });
    setShowExpenseLink(!!cost.linked_expense_id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(language === 'en' ? 'Are you sure you want to delete this cost?' : 'هل أنت متأكد من حذف هذه التكلفة؟')) {
      deleteCost.mutate(id);
    }
  };

  const calculateTotalCost = () => {
    if (!costs) return 0;
    return costs.reduce((total, cost) => {
      let amount = cost.amount;
      if (cost.time_period === 'monthly') amount *= 12;
      return total + amount;
    }, 0);
  };

  if (isLoading) {
    return <div>Loading costs...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {t.costs}
          </CardTitle>
          <Button onClick={() => setIsDialogOpen(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            {t.addCost}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-3 bg-muted rounded-lg">
          <p className="text-sm font-medium">
            {language === 'en' ? 'Total Annual Cost: ' : 'التكلفة السنوية الإجمالية: '}
            <span className="text-lg font-bold">${calculateTotalCost().toLocaleString()}</span>
          </p>
        </div>

        {costs && costs.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.costCategory}</TableHead>
                <TableHead>{t.amount}</TableHead>
                <TableHead>{t.timePeriod}</TableHead>
                <TableHead>{t.description}</TableHead>
                <TableHead className="text-right">{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costs.map((cost) => (
                <TableRow key={cost.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {cost.linked_expense_id && <Link className="h-3 w-3 text-muted-foreground" />}
                      {t.costCategories[cost.cost_category]}
                    </div>
                  </TableCell>
                  <TableCell>${cost.amount.toLocaleString()}</TableCell>
                  <TableCell>{t.timePeriods[cost.time_period]}</TableCell>
                  <TableCell className="max-w-xs truncate">{cost.description}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(cost)}>
                        {language === 'en' ? 'Edit' : 'تعديل'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(cost.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            {language === 'en' ? 'No costs added yet' : 'لم تتم إضافة تكاليف بعد'}
          </p>
        )}

        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCost ? (language === 'en' ? 'Edit Cost' : 'تعديل التكلفة') : t.addCost}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={showExpenseLink ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowExpenseLink(!showExpenseLink)}
                >
                  <Link className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Link Expense' : 'ربط مصروف'}
                </Button>
              </div>

              {showExpenseLink && (
                <div>
                  <Label>{language === 'en' ? 'Link to Financial Expense' : 'ربط بمصروف مالي'}</Label>
                  <Select value={formData.linked_expense_id} onValueChange={(value) => setFormData({ ...formData, linked_expense_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'en' ? 'Select expense' : 'اختر المصروف'} />
                    </SelectTrigger>
                    <SelectContent>
                      {expenses?.map((expense) => (
                        <SelectItem key={expense.id} value={expense.id}>
                          {expense.description} - ${expense.amount} ({new Date(expense.date).toLocaleDateString()})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cost_category">{t.costCategory}</Label>
                  <Select value={formData.cost_category} onValueChange={(value: any) => setFormData({ ...formData, cost_category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="direct">{t.costCategories.direct}</SelectItem>
                      <SelectItem value="indirect">{t.costCategories.indirect}</SelectItem>
                      <SelectItem value="capital">{t.costCategories.capital}</SelectItem>
                      <SelectItem value="operating">{t.costCategories.operating}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="time_period">{t.timePeriod}</Label>
                  <Select value={formData.time_period} onValueChange={(value: any) => setFormData({ ...formData, time_period: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="one-time">{t.timePeriods['one-time']}</SelectItem>
                      <SelectItem value="monthly">{t.timePeriods.monthly}</SelectItem>
                      <SelectItem value="annual">{t.timePeriods.annual}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="amount">{t.amount}</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">{t.description}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>
                  {language === 'en' ? 'Cancel' : 'إلغاء'}
                </Button>
                <Button type="submit">
                  {editingCost ? (language === 'en' ? 'Update' : 'تحديث') : (language === 'en' ? 'Add' : 'إضافة')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
