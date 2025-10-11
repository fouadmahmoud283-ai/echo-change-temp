import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFinancialExpenses } from '@/hooks/useFinancialExpenses';
import { useFinancialIncome } from '@/hooks/useFinancialIncome';
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';

interface FinancialReportsProps {
  project: any;
}

export default function FinancialReports({ project }: FinancialReportsProps) {
  const { language } = useLanguage();
  const { expenses } = useFinancialExpenses(project.id);
  const { income } = useFinancialIncome(project.id);

  // Monthly expenses trend (last 6 months)
  const last6Months = eachMonthOfInterval({
    start: subMonths(new Date(), 5),
    end: new Date(),
  });

  const monthlyData = last6Months.map((month) => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    
    const monthExpenses = expenses
      .filter((exp) => {
        const expDate = new Date(exp.date);
        return expDate >= monthStart && expDate <= monthEnd;
      })
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    return {
      month: format(month, 'MMM'),
      amount: monthExpenses,
    };
  });

  // Expense distribution by category
  const categoryData = expenses.reduce((acc: any, exp) => {
    const existing = acc.find((item: any) => item.category === exp.category);
    if (existing) {
      existing.value += Number(exp.amount);
    } else {
      acc.push({ category: exp.category, value: Number(exp.amount) });
    }
    return acc;
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Monthly Expenses Trend' : 'اتجاه المصروفات الشهرية'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Expense Distribution by Category' : 'توزيع المصروفات حسب الفئة'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {categoryData.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              {language === 'en' ? 'No expense data available' : 'لا توجد بيانات مصروفات'}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Budget vs Actual' : 'الميزانية مقابل الفعلي'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                {
                  name: language === 'en' ? 'Budget' : 'الميزانية',
                  amount: project.budget || 0,
                },
                {
                  name: language === 'en' ? 'Expenses' : 'المصروفات',
                  amount: expenses.reduce((sum, exp) => sum + Number(exp.amount), 0),
                },
                {
                  name: language === 'en' ? 'Income' : 'الدخل',
                  amount: income.reduce((sum, inc) => sum + Number(inc.amount), 0),
                },
              ]}
            >
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}