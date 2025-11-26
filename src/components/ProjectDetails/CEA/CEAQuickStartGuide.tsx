import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle2,
  Circle,
  Plus,
  DollarSign,
  TrendingUp,
  BarChart3,
  ArrowRight,
  X,
} from 'lucide-react';

interface CEAQuickStartGuideProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateIntervention: () => void;
}

const steps = [
  {
    id: 1,
    titleEn: 'Create Your First Intervention',
    titleAr: 'إنشاء التدخل الأول',
    descriptionEn: 'Define the program, service, or activity you want to analyze',
    descriptionAr: 'حدد البرنامج أو الخدمة أو النشاط الذي تريد تحليله',
    icon: Plus,
    detailsEn: [
      'Click "Add Intervention" button',
      'Enter intervention name and description',
      'Select intervention type (program, service, activity, or policy)',
      'Set target population and dates',
      'Choose status (planned, active, or completed)',
    ],
    detailsAr: [
      'انقر فوق زر "إضافة تدخل"',
      'أدخل اسم التدخل ووصفه',
      'حدد نوع التدخل (برنامج، خدمة، نشاط، أو سياسة)',
      'حدد السكان المستهدفين والتواريخ',
      'اختر الحالة (مخطط، نشط، أو مكتمل)',
    ],
  },
  {
    id: 2,
    titleEn: 'Add Intervention Costs',
    titleAr: 'إضافة تكاليف التدخل',
    descriptionEn: 'Document all costs associated with your intervention',
    descriptionAr: 'وثق جميع التكاليف المرتبطة بتدخلك',
    icon: DollarSign,
    detailsEn: [
      'Open intervention details from the list',
      'Go to "Costs" tab',
      'Add costs by category: Direct, Indirect, Capital, or Operating',
      'Specify time period: one-time, monthly, or annual',
      'Link to existing financial expenses if available',
    ],
    detailsAr: [
      'افتح تفاصيل التدخل من القائمة',
      'انتقل إلى علامة تبويب "التكاليف"',
      'أضف التكاليف حسب الفئة: مباشرة، غير مباشرة، رأسمالية، أو تشغيلية',
      'حدد الفترة الزمنية: مرة واحدة، شهرية، أو سنوية',
      'اربط بالنفقات المالية الموجودة إن أمكن',
    ],
  },
  {
    id: 3,
    titleEn: 'Define Expected Outcomes',
    titleAr: 'تحديد النتائج المتوقعة',
    descriptionEn: 'Set measurable outcomes to track intervention effectiveness',
    descriptionAr: 'حدد النتائج القابلة للقياس لتتبع فعالية التدخل',
    icon: TrendingUp,
    detailsEn: [
      'Navigate to "Outcomes" tab',
      'Add outcome measures (health, education, economic, social, or other)',
      'Set baseline, target, and actual values',
      'Specify units of measurement',
      'Link to existing project indicators if available',
    ],
    detailsAr: [
      'انتقل إلى علامة تبويب "النتائج"',
      'أضف مقاييس النتائج (صحية، تعليمية، اقتصادية، اجتماعية، أو أخرى)',
      'حدد القيم الأساسية والمستهدفة والفعلية',
      'حدد وحدات القياس',
      'اربط بمؤشرات المشروع الموجودة إن أمكن',
    ],
  },
  {
    id: 4,
    titleEn: 'Run Cost-Effectiveness Analysis',
    titleAr: 'تشغيل تحليل فعالية التكلفة',
    descriptionEn: 'Analyze and compare intervention cost-effectiveness',
    descriptionAr: 'تحليل ومقارنة فعالية تكلفة التدخل',
    icon: BarChart3,
    detailsEn: [
      'Click "Run Analysis" button',
      'Select interventions to analyze (single or multiple)',
      'Choose analysis type: Single, Comparative, or Incremental',
      'Set time horizon and discount rate',
      'Review CER (Cost-Effectiveness Ratio) and ICER results',
      'Export reports and visualizations',
    ],
    detailsAr: [
      'انقر فوق زر "تشغيل التحليل"',
      'حدد التدخلات للتحليل (واحد أو متعددة)',
      'اختر نوع التحليل: واحد، مقارن، أو تدريجي',
      'حدد الأفق الزمني ومعدل الخصم',
      'راجع نتائج CER (نسبة فعالية التكلفة) و ICER',
      'تصدير التقارير والمرئيات',
    ],
  },
];

export default function CEAQuickStartGuide({
  open,
  onOpenChange,
  onCreateIntervention,
}: CEAQuickStartGuideProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (!open) {
      setCurrentStep(0);
    }
  }, [open]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('cea_guide_dismissed', 'true');
    onOpenChange(false);
  };

  const handleGetStarted = () => {
    localStorage.setItem('cea_guide_dismissed', 'true');
    onOpenChange(false);
    onCreateIntervention();
  };

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">
              {language === 'ar' ? 'دليل البداية السريعة لتحليل CEA' : 'CEA Quick Start Guide'}
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={handleSkip}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <DialogDescription>
            {language === 'ar'
              ? 'تعلم كيفية إنشاء تدخلك الأول وتشغيل تحليل فعالية التكلفة'
              : 'Learn how to create your first intervention and run cost-effectiveness analysis'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                {language === 'ar' ? 'التقدم' : 'Progress'}
              </span>
              <span>
                {currentStep + 1} / {steps.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Steps Navigation */}
          <div className="flex justify-between gap-2">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = completedSteps.includes(step.id);

              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(index)}
                  className={`flex-1 p-3 rounded-lg border transition-all ${
                    isActive
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`p-2 rounded-full ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <span className="text-xs font-medium text-center line-clamp-2">
                      {language === 'ar' ? step.titleAr : step.titleEn}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current Step Content */}
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-primary/10">
                  <currentStepData.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl">
                    {language === 'ar' ? currentStepData.titleAr : currentStepData.titleEn}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {language === 'ar'
                      ? currentStepData.descriptionAr
                      : currentStepData.descriptionEn}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {currentStep + 1}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(language === 'ar' ? currentStepData.detailsAr : currentStepData.detailsEn).map(
                  (detail, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="mt-0.5">
                        <Circle className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-foreground">{detail}</p>
                    </div>
                  )
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleSkip}>
              {language === 'ar' ? 'تخطي' : 'Skip Guide'}
            </Button>

            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <Button variant="outline" onClick={handlePrevious}>
                  {language === 'ar' ? 'السابق' : 'Previous'}
                </Button>
              )}

              {currentStep < steps.length - 1 ? (
                <Button onClick={handleNext}>
                  {language === 'ar' ? 'التالي' : 'Next'}
                  <ArrowRight className={`h-4 w-4 ${language === 'ar' ? 'mr-2' : 'ml-2'}`} />
                </Button>
              ) : (
                <Button onClick={handleGetStarted} className="bg-primary">
                  {language === 'ar' ? 'ابدأ الآن' : 'Get Started'}
                  <Plus className={`h-4 w-4 ${language === 'ar' ? 'mr-2' : 'ml-2'}`} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
