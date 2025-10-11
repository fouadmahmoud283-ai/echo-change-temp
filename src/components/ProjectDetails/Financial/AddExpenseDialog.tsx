import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFinancialExpenses } from '@/hooks/useFinancialExpenses';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Upload } from 'lucide-react';

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

const EXPENSE_CATEGORIES = [
  'Equipment',
  'Travel',
  'Operations',
  'Training',
  'Salaries',
  'Supplies',
  'Utilities',
  'Marketing',
  'Other',
];

const PAYMENT_TYPES = ['Cash', 'Bank Transfer', 'Check', 'Credit Card', 'Mobile Money', 'Other'];

export default function AddExpenseDialog({ open, onOpenChange, projectId }: AddExpenseDialogProps) {
  const { language } = useLanguage();
  const { addExpense } = useFinancialExpenses(projectId);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category: '',
    description: '',
    amount: '',
    payment_type: '',
    receipt_url: '',
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${projectId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('financial-receipts')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('financial-receipts').getPublicUrl(filePath);
      
      setFormData((prev) => ({ ...prev, receipt_url: data.publicUrl }));
      toast({ title: language === 'en' ? 'Receipt uploaded' : 'تم رفع الإيصال' });
    } catch (error: any) {
      toast({
        title: language === 'en' ? 'Upload failed' : 'فشل الرفع',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense.mutate(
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
            category: '',
            description: '',
            amount: '',
            payment_type: '',
            receipt_url: '',
          });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Add Expense' : 'إضافة مصروف'}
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
              <Label htmlFor="category">{language === 'en' ? 'Category' : 'الفئة'}</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'en' ? 'Select category' : 'اختر الفئة'} />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

          <div className="grid grid-cols-2 gap-4">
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
            <div className="space-y-2">
              <Label htmlFor="payment_type">{language === 'en' ? 'Payment Type' : 'نوع الدفع'}</Label>
              <Select value={formData.payment_type} onValueChange={(value) => setFormData({ ...formData, payment_type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'en' ? 'Select type' : 'اختر النوع'} />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="receipt">{language === 'en' ? 'Receipt (optional)' : 'الإيصال (اختياري)'}</Label>
            <div className="flex items-center gap-2">
              <Input
                id="receipt"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploading}
                className="flex-1"
              />
              <Upload className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button type="submit" disabled={addExpense.isPending || uploading}>
              {language === 'en' ? 'Add Expense' : 'إضافة المصروف'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}