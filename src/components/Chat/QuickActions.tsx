import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  BarChart3, 
  Users, 
  Target, 
  DollarSign, 
  TrendingUp,
  FileText 
} from 'lucide-react';

interface QuickActionsProps {
  onSelect: (question: string) => void;
  disabled?: boolean;
}

export const QuickActions = ({ onSelect, disabled }: QuickActionsProps) => {
  const { language } = useLanguage();

  const actions = [
    {
      icon: BarChart3,
      label: language === 'en' ? 'Project summary' : 'ملخص المشروع',
      question: language === 'en' 
        ? 'Give me a summary of this project including its status, budget, and timeline.'
        : 'أعطني ملخصاً عن هذا المشروع بما في ذلك حالته وميزانيته والجدول الزمني.',
    },
    {
      icon: Users,
      label: language === 'en' ? 'Beneficiaries' : 'المستفيدون',
      question: language === 'en'
        ? 'How many beneficiaries does this project have and what are the categories?'
        : 'كم عدد المستفيدين في هذا المشروع وما هي الفئات؟',
    },
    {
      icon: Target,
      label: language === 'en' ? 'Indicators progress' : 'تقدم المؤشرات',
      question: language === 'en'
        ? 'What is the progress on the project indicators? Which ones are on track?'
        : 'ما هو التقدم في مؤشرات المشروع؟ أي منها على المسار الصحيح؟',
    },
    {
      icon: DollarSign,
      label: language === 'en' ? 'Budget status' : 'حالة الميزانية',
      question: language === 'en'
        ? 'What is the current budget status? How much has been spent vs remaining?'
        : 'ما هي حالة الميزانية الحالية؟ كم تم إنفاقه مقابل المتبقي؟',
    },
    {
      icon: TrendingUp,
      label: language === 'en' ? 'Key insights' : 'رؤى رئيسية',
      question: language === 'en'
        ? 'What are the key insights and recommendations for this project?'
        : 'ما هي الرؤى والتوصيات الرئيسية لهذا المشروع؟',
    },
    {
      icon: FileText,
      label: language === 'en' ? 'Survey results' : 'نتائج الاستبيانات',
      question: language === 'en'
        ? 'Summarize the survey responses and results for this project.'
        : 'لخص استجابات ونتائج الاستبيانات لهذا المشروع.',
    },
  ];

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground text-center">
        {language === 'en' ? 'Quick questions:' : 'أسئلة سريعة:'}
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {actions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            size="sm"
            onClick={() => onSelect(action.question)}
            disabled={disabled}
            className="text-xs h-8"
          >
            <action.icon className="h-3 w-3 me-1" />
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
