import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { DollarSign, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useFinancialExpenses } from '@/hooks/useFinancialExpenses';
import { useFinancialIncome } from '@/hooks/useFinancialIncome';

interface FinancialOverviewProps {
  project: any;
}

export default function FinancialOverview({ project }: FinancialOverviewProps) {
  const { language } = useLanguage();
  const { expenses } = useFinancialExpenses(project.id);
  const { income } = useFinancialIncome(project.id);

  const totalBudget = project.budget || 0;
  const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const totalIncome = income.reduce((sum, inc) => sum + Number(inc.amount), 0);
  const remainingBudget = totalBudget - totalExpenses;
  const budgetSpent = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;
  const transactionCount = expenses.length + income.length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: project.currency || 'USD',
    }).format(amount);
  };

  const metrics = [
    {
      title: language === 'en' ? 'Total Budget' : 'الميزانية الإجمالية',
      value: formatCurrency(totalBudget),
      icon: DollarSign,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: language === 'en' ? 'Total Expenses' : 'إجمالي المصروفات',
      value: formatCurrency(totalExpenses),
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: language === 'en' ? 'Total Income' : 'إجمالي الإيرادات',
      value: formatCurrency(totalIncome),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: language === 'en' ? 'Remaining Budget' : 'الميزانية المتبقية',
      value: formatCurrency(remainingBudget),
      icon: Wallet,
      color: remainingBudget >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: remainingBudget >= 0 ? 'bg-green-50' : 'bg-red-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Budget Utilization' : 'استخدام الميزانية'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{language === 'en' ? 'Budget Spent' : 'الميزانية المستخدمة'}</span>
              <span className="font-medium">{budgetSpent.toFixed(1)}%</span>
            </div>
            <Progress value={budgetSpent} className="h-2" />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'Transactions' : 'المعاملات'}
              </p>
              <p className="text-2xl font-bold">{transactionCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'Net Balance' : 'الرصيد الصافي'}
              </p>
              <p className={`text-2xl font-bold ${totalIncome - totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(totalIncome - totalExpenses)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}