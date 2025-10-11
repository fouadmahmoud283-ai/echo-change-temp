import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import { BarChart3, TrendingDown, TrendingUp, FileText } from 'lucide-react';
import FinancialOverview from './Financial/FinancialOverview';
import FinancialExpenses from './Financial/FinancialExpenses';
import FinancialIncome from './Financial/FinancialIncome';
import FinancialReports from './Financial/FinancialReports';

interface ProjectFinancialsProps {
  project: any;
}

export default function ProjectFinancials({ project }: ProjectFinancialsProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    {
      id: 'overview',
      label: language === 'en' ? 'Overview' : 'نظرة عامة',
      icon: BarChart3,
      component: FinancialOverview,
    },
    {
      id: 'expenses',
      label: language === 'en' ? 'Expenses' : 'المصروفات',
      icon: TrendingDown,
      component: FinancialExpenses,
    },
    {
      id: 'income',
      label: language === 'en' ? 'Income' : 'الدخل',
      icon: TrendingUp,
      component: FinancialIncome,
    },
    {
      id: 'reports',
      label: language === 'en' ? 'Reports' : 'التقارير',
      icon: FileText,
      component: FinancialReports,
    },
  ];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid grid-cols-4 w-full">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2">
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>

      {tabs.map((tab) => {
        const Component = tab.component;
        return (
          <TabsContent key={tab.id} value={tab.id} className="mt-6">
            <Component project={project} />
          </TabsContent>
        );
      })}
    </Tabs>
  );
}