import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, DollarSign, TrendingUp, Award } from 'lucide-react';
import { ceaTranslations } from '@/translations/cea';
import type { CEAIntervention } from '@/types/cea';

interface CEADashboardProps {
  interventions: CEAIntervention[];
}

export default function CEADashboard({ interventions }: CEADashboardProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  const stats = [
    {
      title: t.totalInterventions,
      value: interventions.length,
      icon: Activity,
      color: 'text-blue-500',
    },
    {
      title: t.totalCostAnalyzed,
      value: '$0', // Will be calculated from costs in Phase 2
      icon: DollarSign,
      color: 'text-green-500',
    },
    {
      title: t.averageCER,
      value: '-', // Will be calculated in Phase 3
      icon: TrendingUp,
      color: 'text-purple-500',
    },
    {
      title: t.mostCostEffective,
      value: '-', // Will be determined in Phase 3
      icon: Award,
      color: 'text-yellow-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => {
        const IconComponent = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <IconComponent className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
