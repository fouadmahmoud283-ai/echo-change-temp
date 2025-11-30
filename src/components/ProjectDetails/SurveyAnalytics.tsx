import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Download, Filter, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import type { Survey, SurveyResponse, SurveyQuestion } from '@/types/survey';
import * as XLSX from 'xlsx';

interface SurveyAnalyticsProps {
  survey: Survey;
  responses: SurveyResponse[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function SurveyAnalytics({ survey, responses }: SurveyAnalyticsProps) {
  const { language } = useLanguage();
  const [selectedQuestion, setSelectedQuestion] = useState<string>('');
  const [chartType, setChartType] = useState<'bar' | 'pie' | 'line'>('bar');
  const [filterCriteria, setFilterCriteria] = useState<Record<string, any>>({});

  const filteredResponses = useMemo(() => {
    if (Object.keys(filterCriteria).length === 0) return responses;
    
    return responses.filter(response => {
      return Object.entries(filterCriteria).every(([questionId, value]) => {
        const answer = response.survey_answers?.find(a => a.question_id === questionId);
        return answer?.answer_value === value;
      });
    });
  }, [responses, filterCriteria]);

  const getQuestionAnalytics = (question: SurveyQuestion) => {
    const questionResponses = filteredResponses
      .map(response => response.survey_answers?.find(answer => answer.question_id === question.id))
      .filter(Boolean);

    switch (question.question_type) {
      case 'multiple_choice':
      case 'yes_no':
      case 'likert_scale': {
        const counts: Record<string, number> = {};
        questionResponses.forEach(answer => {
          const value = String(answer?.answer_value || 'No Answer');
          counts[value] = (counts[value] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
      }

      case 'checkbox': {
        const counts: Record<string, number> = {};
        questionResponses.forEach(answer => {
          const values = Array.isArray(answer?.answer_value) ? answer.answer_value : [];
          values.forEach(val => {
            counts[val] = (counts[val] || 0) + 1;
          });
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
      }

      case 'numeric':
      case 'decimal':
      case 'percentage': {
        const values = questionResponses
          .map(answer => parseFloat(answer?.answer_value) || 0)
          .filter(val => !isNaN(val));

        if (values.length === 0) return null;

        const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
        const sortedValues = [...values].sort((a, b) => a - b);
        const median = sortedValues[Math.floor(sortedValues.length / 2)];
        const min = Math.min(...values);
        const max = Math.max(...values);
        const stdDev = Math.sqrt(
          values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length
        );

        return {
          average: avg.toFixed(2),
          median: median.toFixed(2),
          min,
          max,
          stdDev: stdDev.toFixed(2),
          count: values.length,
          distribution: createDistribution(values)
        };
      }

      case 'rating': {
        const maxRating = question.metadata?.ratingMax || 5;
        const counts: Record<number, number> = {};
        
        for (let i = 1; i <= maxRating; i++) {
          counts[i] = 0;
        }

        questionResponses.forEach(answer => {
          const rating = parseInt(String(answer?.answer_value)) || 0;
          if (rating >= 1 && rating <= maxRating) {
            counts[rating] = (counts[rating] || 0) + 1;
          }
        });

        const data = Object.entries(counts).map(([rating, count]) => ({
          name: `${rating} ⭐`,
          value: count
        }));

        const totalRatings = Object.values(counts).reduce((sum, count) => sum + count, 0);
        const avgRating = totalRatings > 0
          ? Object.entries(counts).reduce((sum, [rating, count]) => sum + (parseInt(rating) * count), 0) / totalRatings
          : 0;

        return { data, average: avgRating.toFixed(2), total: totalRatings };
      }

      case 'matrix': {
        const matrixRows = question.metadata?.matrixRows || [];
        const matrixColumns = question.metadata?.matrixColumns || [];
        const matrixData: Record<string, Record<string, number>> = {};

        matrixRows.forEach((row: string) => {
          matrixData[row] = {};
          matrixColumns.forEach((col: string) => {
            matrixData[row][col] = 0;
          });
        });

        questionResponses.forEach(answer => {
          const matrixValue = answer?.answer_value || {};
          Object.entries(matrixValue).forEach(([row, value]) => {
            if (typeof value === 'string' && matrixData[row]) {
              matrixData[row][value] = (matrixData[row][value] || 0) + 1;
            }
          });
        });

        return { matrixRows, matrixColumns, matrixData };
      }

      default:
        return null;
    }
  };

  const createDistribution = (values: number[]) => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;
    const bucketSize = range / 10;
    
    const buckets: Record<string, number> = {};
    for (let i = 0; i < 10; i++) {
      const start = min + (i * bucketSize);
      const end = start + bucketSize;
      buckets[`${start.toFixed(1)}-${end.toFixed(1)}`] = 0;
    }

    values.forEach(val => {
      const bucketIndex = Math.min(Math.floor((val - min) / bucketSize), 9);
      const start = min + (bucketIndex * bucketSize);
      const end = start + bucketSize;
      const key = `${start.toFixed(1)}-${end.toFixed(1)}`;
      buckets[key] = (buckets[key] || 0) + 1;
    });

    return Object.entries(buckets).map(([name, value]) => ({ name, value }));
  };

  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();
    
    // Summary sheet
    const summaryData = [
      ['Survey Title', survey.title],
      ['Total Responses', responses.length],
      ['Filtered Responses', filteredResponses.length],
      ['Generated On', new Date().toLocaleString()],
      [],
      ['Question', 'Type', 'Total Responses']
    ];

    survey.questions?.forEach(question => {
      const responseCount = filteredResponses.filter(r => 
        r.survey_answers?.some(a => a.question_id === question.id)
      ).length;
      summaryData.push([
        question.question_text,
        question.question_type,
        responseCount.toString()
      ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Individual responses sheet
    const responseData = [
      ['Response ID', 'Submitted At', ...survey.questions?.map(q => q.question_text) || []]
    ];

    filteredResponses.forEach(response => {
      const row = [
        response.id,
        new Date(response.submitted_at).toLocaleString(),
        ...survey.questions?.map(q => {
          const answer = response.survey_answers?.find(a => a.question_id === q.id);
          return JSON.stringify(answer?.answer_value || '');
        }) || []
      ];
      responseData.push(row);
    });

    const responseSheet = XLSX.utils.aoa_to_sheet(responseData);
    XLSX.utils.book_append_sheet(workbook, responseSheet, 'Responses');

    // Export
    XLSX.writeFile(workbook, `${survey.title}_analytics_${Date.now()}.xlsx`);
  };

  const renderChart = (question: SurveyQuestion, data: any) => {
    if (!data) return null;

    if (Array.isArray(data)) {
      if (chartType === 'bar') {
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        );
      } else if (chartType === 'pie') {
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      }
    }

    if (data.distribution) {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold">{data.average}</div>
              <div className="text-sm text-muted-foreground">
                {language === 'en' ? 'Average' : 'المتوسط'}
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold">{data.median}</div>
              <div className="text-sm text-muted-foreground">
                {language === 'en' ? 'Median' : 'الوسيط'}
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold">{data.min}</div>
              <div className="text-sm text-muted-foreground">
                {language === 'en' ? 'Min' : 'الأدنى'}
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold">{data.max}</div>
              <div className="text-sm text-muted-foreground">
                {language === 'en' ? 'Max' : 'الأعلى'}
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold">{data.stdDev}</div>
              <div className="text-sm text-muted-foreground">
                {language === 'en' ? 'Std Dev' : 'الانحراف المعياري'}
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.distribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (data.data && data.average) {
      return (
        <div className="space-y-4">
          <div className="text-center p-6 border rounded-lg bg-primary/5">
            <div className="text-4xl font-bold text-primary">{data.average} / {question.metadata?.ratingMax || 5}</div>
            <div className="text-sm text-muted-foreground mt-2">
              {language === 'en' ? 'Average Rating' : 'متوسط التقييم'} ({data.total} {language === 'en' ? 'responses' : 'استجابات'})
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (data.matrixData) {
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border p-3 bg-muted text-start"></th>
                {data.matrixColumns.map((col: string, idx: number) => (
                  <th key={idx} className="border p-3 bg-muted text-center">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.matrixRows.map((row: string, rowIdx: number) => (
                <tr key={rowIdx}>
                  <td className="border p-3 font-medium bg-muted/50">{row}</td>
                  {data.matrixColumns.map((col: string, colIdx: number) => (
                    <td key={colIdx} className="border p-3 text-center">
                      <div className="font-bold text-lg">{data.matrixData[row]?.[col] || 0}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header with Export */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {language === 'en' ? 'Advanced Analytics' : 'التحليلات المتقدمة'}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {filteredResponses.length} / {responses.length} {language === 'en' ? 'responses' : 'استجابات'}
              </p>
            </div>
            <div className="flex gap-2">
              <Select value={chartType} onValueChange={(value: any) => setChartType(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                  <SelectItem value="line">Line Chart</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportToExcel} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Export' : 'تصدير'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Question Analytics */}
      <div className="space-y-6">
        {survey.questions?.map((question, index) => {
          const analyticsData = getQuestionAnalytics(question);
          
          return (
            <Card key={question.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{index + 1}</Badge>
                      <Badge variant="secondary">{question.question_type}</Badge>
                    </div>
                    <CardTitle className="text-lg">{question.question_text}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!analyticsData ? (
                  <p className="text-center text-muted-foreground py-8">
                    {language === 'en' ? 'No data available for this question' : 'لا توجد بيانات متاحة لهذا السؤال'}
                  </p>
                ) : (
                  renderChart(question, analyticsData)
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
