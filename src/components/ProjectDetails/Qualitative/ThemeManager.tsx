import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, Tag, ChevronRight } from 'lucide-react';
import { useSurveyThemes } from '@/hooks/useSurveyThemes';
import type { SurveyTheme } from '@/types/qualitative';

interface ThemeManagerProps {
  surveyId: string;
}

const THEME_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
];

export default function ThemeManager({ surveyId }: ThemeManagerProps) {
  const { language } = useLanguage();
  const { themes, hierarchicalThemes, isLoading, createTheme, updateTheme, deleteTheme } = useSurveyThemes(surveyId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTheme, setEditingTheme] = useState<SurveyTheme | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    name_ar: '',
    description: '',
    description_ar: '',
    color: '#3b82f6',
    parent_id: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      name_ar: '',
      description: '',
      description_ar: '',
      color: '#3b82f6',
      parent_id: '',
    });
    setEditingTheme(null);
  };

  const handleOpenDialog = (theme?: SurveyTheme) => {
    if (theme) {
      setEditingTheme(theme);
      setFormData({
        name: theme.name,
        name_ar: theme.name_ar || '',
        description: theme.description || '',
        description_ar: theme.description_ar || '',
        color: theme.color,
        parent_id: theme.parent_id || '',
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) return;

    if (editingTheme) {
      await updateTheme.mutateAsync({
        id: editingTheme.id,
        name: formData.name,
        name_ar: formData.name_ar || undefined,
        description: formData.description || undefined,
        description_ar: formData.description_ar || undefined,
        color: formData.color,
        parent_id: formData.parent_id || undefined,
      });
    } else {
      await createTheme.mutateAsync({
        name: formData.name,
        name_ar: formData.name_ar || undefined,
        description: formData.description || undefined,
        description_ar: formData.description_ar || undefined,
        color: formData.color,
        parent_id: formData.parent_id || undefined,
      });
    }
    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = async (themeId: string) => {
    if (confirm(language === 'en' ? 'Delete this theme?' : 'حذف هذا الموضوع؟')) {
      await deleteTheme.mutateAsync(themeId);
    }
  };

  const renderTheme = (theme: SurveyTheme, level = 0) => (
    <div key={theme.id} className="space-y-2">
      <div 
        className={`flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors`}
        style={{ marginInlineStart: `${level * 24}px` }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-4 h-4 rounded-full" 
            style={{ backgroundColor: theme.color }}
          />
          <div>
            <span className="font-medium">
              {language === 'en' ? theme.name : (theme.name_ar || theme.name)}
            </span>
            {theme.description && (
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? theme.description : (theme.description_ar || theme.description)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(theme)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(theme.id)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
      {theme.children?.map(child => renderTheme(child, level + 1))}
    </div>
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-muted rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Tag className="h-5 w-5" />
          {language === 'en' ? 'Themes & Codes' : 'المواضيع والرموز'}
        </CardTitle>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 me-2" />
              {language === 'en' ? 'Add Theme' : 'إضافة موضوع'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingTheme 
                  ? (language === 'en' ? 'Edit Theme' : 'تعديل الموضوع')
                  : (language === 'en' ? 'Create Theme' : 'إنشاء موضوع')
                }
              </DialogTitle>
              <DialogDescription>
                {language === 'en' 
                  ? 'Define a theme or code to categorize qualitative responses.'
                  : 'حدد موضوعًا أو رمزًا لتصنيف الاستجابات النوعية.'
                }
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Name (English)' : 'الاسم (إنجليزي)'}</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder={language === 'en' ? 'Theme name' : 'اسم الموضوع'}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Name (Arabic)' : 'الاسم (عربي)'}</Label>
                  <Input
                    value={formData.name_ar}
                    onChange={(e) => setFormData(prev => ({ ...prev, name_ar: e.target.value }))}
                    placeholder={language === 'en' ? 'اسم الموضوع' : 'اسم الموضوع'}
                    dir="rtl"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Description (English)' : 'الوصف (إنجليزي)'}</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder={language === 'en' ? 'Brief description...' : 'وصف مختصر...'}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Description (Arabic)' : 'الوصف (عربي)'}</Label>
                  <Textarea
                    value={formData.description_ar}
                    onChange={(e) => setFormData(prev => ({ ...prev, description_ar: e.target.value }))}
                    placeholder={language === 'en' ? 'وصف مختصر...' : 'وصف مختصر...'}
                    rows={2}
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{language === 'en' ? 'Color' : 'اللون'}</Label>
                <div className="flex gap-2 flex-wrap">
                  {THEME_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        formData.color === color ? 'border-foreground scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                    />
                  ))}
                </div>
              </div>

              {themes.filter(t => !t.parent_id).length > 0 && (
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Parent Theme (Optional)' : 'الموضوع الأصلي (اختياري)'}</Label>
                  <Select
                    value={formData.parent_id}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, parent_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'en' ? 'Select parent theme...' : 'اختر الموضوع الأصلي...'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{language === 'en' ? 'None (Top Level)' : 'لا يوجد (مستوى أعلى)'}</SelectItem>
                      {themes.filter(t => !t.parent_id && t.id !== editingTheme?.id).map(theme => (
                        <SelectItem key={theme.id} value={theme.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.color }} />
                            {language === 'en' ? theme.name : (theme.name_ar || theme.name)}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.name.trim()}>
                {editingTheme 
                  ? (language === 'en' ? 'Update' : 'تحديث')
                  : (language === 'en' ? 'Create' : 'إنشاء')
                }
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {themes.length === 0 ? (
          <div className="text-center py-8">
            <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'en' ? 'No themes yet' : 'لا توجد مواضيع بعد'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {language === 'en' 
                ? 'Create themes to categorize and code your qualitative responses.'
                : 'أنشئ مواضيع لتصنيف وترميز استجاباتك النوعية.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {hierarchicalThemes.map(theme => renderTheme(theme))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
