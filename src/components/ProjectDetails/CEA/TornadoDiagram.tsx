import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import type { SensitivityResult } from '@/utils/ceaCalculations';

interface TornadoDiagramProps {
  results: SensitivityResult[];
}

export default function TornadoDiagram({ results }: TornadoDiagramProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  if (!results || results.length === 0) {
    return null;
  }

  // Transform data for tornado diagram
  const tornadoData = results.map((result) => {
    const baselineCER = result.baseCER;
    const lowDiff = result.lowCER - baselineCER;
    const highDiff = result.highCER - baselineCER;

    return {
      name: result.parameterName.length > 30 
        ? result.parameterName.substring(0, 27) + '...' 
        : result.parameterName,
      fullName: result.parameterName,
      low: lowDiff,
      high: highDiff,
      baseline: baselineCER,
      impact: result.impact,
    };
  });

  const formatCurrency = (value: number) => {
    return `$${Math.abs(value).toFixed(0)}`;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg shadow-lg p-4 space-y-2">
          <p className="font-semibold">{data.fullName}</p>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">
              {language === 'ar' ? 'CER الأساسي:' : 'Baseline CER:'} ${data.baseline.toFixed(2)}
            </p>
            <p className="text-red-500">
              {language === 'ar' ? 'عند القيمة المنخفضة:' : 'At Low Value:'} {formatCurrency(data.low)} 
              {data.low < 0 ? ' ↓' : ' ↑'}
            </p>
            <p className="text-green-500">
              {language === 'ar' ? 'عند القيمة العالية:' : 'At High Value:'} {formatCurrency(data.high)}
              {data.high > 0 ? ' ↑' : ' ↓'}
            </p>
            <p className="font-semibold pt-2 border-t">
              {language === 'ar' ? 'التأثير الإجمالي:' : 'Total Impact:'} ${data.impact.toFixed(2)}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.tornadoDiagram}</CardTitle>
        <CardDescription>
          {language === 'ar'
            ? 'يوضح تأثير التباينات في المعاملات على نسبة فعالية التكلفة (CER). المعاملات ذات التأثير الأكبر في الأعلى.'
            : 'Shows the impact of parameter variations on the Cost-Effectiveness Ratio (CER). Parameters with the greatest impact are at the top.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={tornadoData}
            layout="vertical"
            margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              label={{
                value: language === 'ar' ? 'التغير في CER ($)' : 'Change in CER ($)',
                position: 'insideBottom',
                offset: -10,
              }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={90}
              style={{ fontSize: '12px' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <ReferenceLine x={0} stroke="hsl(var(--border))" strokeWidth={2} />
            <Bar
              dataKey="low"
              fill="hsl(var(--destructive))"
              name={language === 'ar' ? 'قيمة منخفضة' : 'Low Value'}
              stackId="stack"
            />
            <Bar
              dataKey="high"
              fill="hsl(var(--chart-2))"
              name={language === 'ar' ? 'قيمة عالية' : 'High Value'}
              stackId="stack"
            />
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {language === 'ar' ? 'المعامل الأكثر تأثيراً' : 'Most Influential Parameter'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  {results[0]?.parameterName}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {language === 'ar' ? 'التأثير:' : 'Impact:'} ${results[0]?.impact.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {language === 'ar' ? 'متوسط التأثير' : 'Average Impact'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  ${(results.reduce((sum, r) => sum + r.impact, 0) / results.length).toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {language === 'ar' ? 'عبر جميع المعاملات' : 'Across all parameters'}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
