import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFinancialIncome } from '@/hooks/useFinancialIncome';

interface AddIncomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

export default function AddIncomeDialog({ open, onOpenChange, projectId }: AddIncomeDialogProps) {
  const { language } = useLanguage();
  const { addIncome } = useFinancialIncome(projectId);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    source: '',
    description: '',
    amount: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addIncome.mutate(
      {
        project_id: projectId,
        ...formData,
        amount: parseFloat(formData.amount),
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setFormData({
            date: new Date().toISOString().split('T')[0],
            source: '',
            description: '',
            amount: '',
          });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Add Income' : 'إضافة دخل'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">{language === 'en' ? 'Date' : 'التاريخ'}</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="source">{language === 'en' ? 'Source' : 'المصدر'}</Label>
              <Input
                id="source"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                placeholder={language === 'en' ? 'e.g., Grant, Donor' : 'مثال: منحة، متبرع'}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{language === 'en' ? 'Description' : 'الوصف'}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">{language === 'en' ? 'Amount' : 'المبلغ'}</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={addIncome.isPending}>
              {language === 'en' ? 'Add Income' : 'إضافة الدخل'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}