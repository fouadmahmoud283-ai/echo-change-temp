import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Eye, BarChart3, FileText, Users, Calendar } from 'lucide-react';
import { useSurvey, useSurveyResponses } from '@/hooks/useSurveys';

interface SurveyResponsesProps {
  surveyId: string;
}

export default function SurveyResponses({ surveyId }: SurveyResponsesProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);

  const { survey, isLoading: surveyLoading } = useSurvey(surveyId);
  const { responses, isLoading: responsesLoading } = useSurveyResponses(surveyId);

  const isLoading = surveyLoading || responsesLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-lg"></div>
          ))}
        </div>
        <div className="h-96 bg-muted rounded-lg"></div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          {language === 'en' ? 'Survey not found' : 'لم يتم العثور على الاستطلاع'}
        </p>
      </div>
    );
  }

  const totalResponses = responses.length;
  const completionRate = totalResponses > 0 ? 100 : 0; // Simplified for now
  const averageTime = '5 min'; // Mock data

  const getAnalyticsData = (questionId: string) => {
    const question = survey.questions?.find(q => q.id === questionId);
    if (!question) return null;

    const questionResponses = responses
      .map(response => response.survey_answers?.find(answer => answer.question_id === questionId))
      .filter(Boolean);

    if (question.question_type === 'multiple_choice' || question.question_type === 'yes_no') {
      const counts: Record<string, number> = {};
      questionResponses.forEach(answer => {
        const value = answer?.answer_value || 'No Answer';
        counts[value] = (counts[value] || 0) + 1;
      });

      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }

    if (question.question_type === 'numeric' || question.question_type === 'percentage') {
      const values = questionResponses
        .map(answer => parseFloat(answer?.answer_value) || 0)
        .filter(val => !isNaN(val));

      if (values.length === 0) return null;

      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      const min = Math.min(...values);
      const max = Math.max(...values);

      return { average: avg.toFixed(2), min, max, count: values.length };
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {/* Survey Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{survey.title}</h2>
              <p className="text-muted-foreground font-normal">{survey.description}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Export' : 'تصدير'}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Responses' : 'إجمالي الاستجابات'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalResponses}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Submissions received' : 'مشاركات مستلمة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Completion Rate' : 'معدل الإكمال'}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Of started surveys' : 'من الاستطلاعات المبدوءة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Avg. Time' : 'الوقت المتوسط'}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageTime}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'To complete' : 'للإكمال'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="overview">
            {language === 'en' ? 'Overview' : 'نظرة عامة'}
          </TabsTrigger>
          <TabsTrigger value="analytics">
            {language === 'en' ? 'Analytics' : 'التحليلات'}
          </TabsTrigger>
          <TabsTrigger value="responses">
            {language === 'en' ? 'Individual' : 'فردية'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {language === 'en' ? 'Response Summary' : 'ملخص الاستجابات'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {totalResponses === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    {language === 'en' ? 'No responses yet' : 'لا توجد استجابات بعد'}
                  </h3>
                  <p className="text-muted-foreground">
                    {language === 'en' 
                      ? 'Share your survey to start collecting responses.'
                      : 'شارك الاستطلاع لبدء جمع الاستجابات.'
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p>
                    {language === 'en' 
                      ? `Survey has received ${totalResponses} response${totalResponses !== 1 ? 's' : ''}.`
                      : `تلقى الاستطلاع ${totalResponses} استجابة.`
                    }
                  </p>
                  {/* Add basic response timeline chart here */}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {survey.questions && survey.questions.length > 0 ? (
            <div className="space-y-6">
              {survey.questions.map((question, index) => {
                const analyticsData = getAnalyticsData(question.id);
                
                return (
                  <Card key={question.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {index + 1}. {question.question_text}
                      </CardTitle>
                      <Badge variant="secondary">
                        {question.question_type}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      {!analyticsData ? (
                        <p className="text-muted-foreground">
                          {language === 'en' ? 'No data available' : 'لا توجد بيانات متاحة'}
                        </p>
                      ) : Array.isArray(analyticsData) ? (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="value" fill="#3b82f6" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold">{analyticsData.average}</div>
                            <div className="text-sm text-muted-foreground">
                              {language === 'en' ? 'Average' : 'المتوسط'}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">{analyticsData.min}</div>
                            <div className="text-sm text-muted-foreground">
                              {language === 'en' ? 'Minimum' : 'الأدنى'}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">{analyticsData.max}</div>
                            <div className="text-sm text-muted-foreground">
                              {language === 'en' ? 'Maximum' : 'الأعلى'}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">{analyticsData.count}</div>
                            <div className="text-sm text-muted-foreground">
                              {language === 'en' ? 'Responses' : 'استجابات'}
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">
                  {language === 'en' ? 'No questions in this survey' : 'لا توجد أسئلة في هذا الاستطلاع'}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="responses" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {language === 'en' ? 'Individual Responses' : 'الاستجابات الفردية'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {responses.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    {language === 'en' ? 'No individual responses to display' : 'لا توجد استجابات فردية للعرض'}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        {language === 'en' ? 'Response ID' : 'معرف الاستجابة'}
                      </TableHead>
                      <TableHead>
                        {language === 'en' ? 'Submitted At' : 'تاريخ الإرسال'}
                      </TableHead>
                      <TableHead>
                        {language === 'en' ? 'Respondent' : 'المستجيب'}
                      </TableHead>
                      <TableHead>
                        {language === 'en' ? 'Actions' : 'الإجراءات'}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {responses.map((response) => (
                      <TableRow key={response.id}>
                        <TableCell className="font-mono text-sm">
                          {response.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell>
                          {new Date(response.submitted_at).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {response.submitted_by ? 'Registered User' : 'Anonymous'}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                {language === 'en' ? 'View' : 'عرض'}
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>
                                  {language === 'en' ? 'Response Details' : 'تفاصيل الاستجابة'}
                                </DialogTitle>
                                <DialogDescription>
                                  {language === 'en' 
                                    ? 'Submitted on '
                                    : 'تم الإرسال في '
                                  }
                                  {new Date(response.submitted_at).toLocaleString()}
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                {survey.questions?.map((question, index) => {
                                  const answer = response.survey_answers?.find(a => a.question_id === question.id);
                                  
                                  // Extract the actual answer value from JSONB or direct value
                                  let displayValue = null;
                                  if (answer?.answer_value) {
                                    if (typeof answer.answer_value === 'object') {
                                      displayValue = JSON.stringify(answer.answer_value, null, 2);
                                    } else {
                                      displayValue = String(answer.answer_value);
                                    }
                                  }
                                  
                                  return (
                                    <div key={question.id} className="border rounded-lg p-4">
                                      <h4 className="font-medium mb-2">
                                        {index + 1}. {question.question_text}
                                      </h4>
                                      <div className="text-sm text-muted-foreground mb-2">
                                        <Badge variant="outline">
                                          {question.question_type}
                                        </Badge>
                                      </div>
                                      <div className="font-medium">
                                        {displayValue ? (
                                          <div className="bg-muted p-3 rounded">
                                            {displayValue}
                                          </div>
                                        ) : (
                                          <span className="text-muted-foreground italic">
                                            {language === 'en' ? 'No answer provided' : 'لم يتم تقديم إجابة'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}