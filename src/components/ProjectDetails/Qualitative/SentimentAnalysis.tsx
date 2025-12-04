import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { SmilePlus, Meh, Frown, Sparkles, Loader2 } from 'lucide-react';
import { useQualitativeInsights } from '@/hooks/useQualitativeInsights';

interface SentimentAnalysisProps {
  surveyId: string;
  textResponses: string[];
  questionId?: string;
}

const SENTIMENT_COLORS = {
  positive: '#22c55e',
  neutral: '#f59e0b',
  negative: '#ef4444',
};

const SENTIMENT_ICONS = {
  positive: SmilePlus,
  neutral: Meh,
  negative: Frown,
};

export default function SentimentAnalysis({ surveyId, textResponses, questionId }: SentimentAnalysisProps) {
  const { language } = useLanguage();
  const { insights, analyzeWithAI, isAnalyzing, getInsightsByType } = useQualitativeInsights(surveyId);
  
  const sentimentInsights = getInsightsByType('sentiment');
  const latestSentiment = sentimentInsights[0]?.content;

  const handleAnalyze = () => {
    analyzeWithAI.mutate({
      analysisType: 'sentiment',
      textResponses,
      questionId,
    });
  };

  const chartData = latestSentiment?.breakdown ? [
    { name: language === 'en' ? 'Positive' : 'إيجابي', value: latestSentiment.breakdown.positive },
    { name: language === 'en' ? 'Neutral' : 'محايد', value: latestSentiment.breakdown.neutral },
    { name: language === 'en' ? 'Negative' : 'سلبي', value: latestSentiment.breakdown.negative },
  ] : [];

  const getSentimentLabel = (sentiment: string) => {
    const labels = {
      positive: { en: 'Positive', ar: 'إيجابي' },
      neutral: { en: 'Neutral', ar: 'محايد' },
      negative: { en: 'Negative', ar: 'سلبي' },
    };
    return labels[sentiment as keyof typeof labels]?.[language] || sentiment;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <SmilePlus className="h-5 w-5" />
          {language === 'en' ? 'Sentiment Analysis' : 'تحليل المشاعر'}
        </CardTitle>
        <Button 
          onClick={handleAnalyze} 
          disabled={isAnalyzing || textResponses.length === 0}
          size="sm"
        >
          {isAnalyzing ? (
            <Loader2 className="h-4 w-4 me-2 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 me-2" />
          )}
          {language === 'en' ? 'Analyze with AI' : 'تحليل بالذكاء الاصطناعي'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {!latestSentiment ? (
          <div className="text-center py-12">
            <SmilePlus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'en' ? 'No sentiment analysis yet' : 'لا يوجد تحليل للمشاعر بعد'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {language === 'en' 
                ? 'Click "Analyze with AI" to detect sentiment in responses.'
                : 'انقر على "تحليل بالذكاء الاصطناعي" لاكتشاف المشاعر في الاستجابات.'
              }
            </p>
          </div>
        ) : (
          <>
            {/* Overall Sentiment */}
            <div className="flex items-center justify-center gap-4 p-4 bg-muted/50 rounded-lg">
              {(() => {
                const Icon = SENTIMENT_ICONS[latestSentiment.overall as keyof typeof SENTIMENT_ICONS];
                return Icon ? (
                  <Icon 
                    className="h-12 w-12" 
                    style={{ color: SENTIMENT_COLORS[latestSentiment.overall as keyof typeof SENTIMENT_COLORS] }}
                  />
                ) : null;
              })()}
              <div>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Overall Sentiment' : 'المشاعر العامة'}
                </p>
                <p className="text-2xl font-bold capitalize">
                  {getSentimentLabel(latestSentiment.overall)}
                </p>
              </div>
            </div>

            {/* Breakdown Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={Object.values(SENTIMENT_COLORS)[index]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                {Object.entries(latestSentiment.breakdown || {}).map(([sentiment, percentage]) => {
                  const Icon = SENTIMENT_ICONS[sentiment as keyof typeof SENTIMENT_ICONS];
                  return (
                    <div key={sentiment} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {Icon && <Icon className="h-4 w-4" style={{ color: SENTIMENT_COLORS[sentiment as keyof typeof SENTIMENT_COLORS] }} />}
                          <span className="capitalize">{getSentimentLabel(sentiment)}</span>
                        </div>
                        <span className="font-medium">{String(percentage)}%</span>
                      </div>
                      <Progress 
                        value={percentage as number} 
                        className="h-2"
                        style={{ 
                          '--progress-foreground': SENTIMENT_COLORS[sentiment as keyof typeof SENTIMENT_COLORS] 
                        } as any}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Individual Response Sentiments */}
            {latestSentiment.details && latestSentiment.details.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">
                  {language === 'en' ? 'Response Details' : 'تفاصيل الاستجابات'}
                </h4>
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {latestSentiment.details.slice(0, 20).map((detail: any, index: number) => (
                    <div 
                      key={index} 
                      className="p-3 border rounded-lg bg-card"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm flex-1 line-clamp-2">{detail.text}</p>
                        <Badge 
                          variant="outline"
                          style={{ 
                            borderColor: SENTIMENT_COLORS[detail.sentiment as keyof typeof SENTIMENT_COLORS],
                            color: SENTIMENT_COLORS[detail.sentiment as keyof typeof SENTIMENT_COLORS],
                          }}
                        >
                          {getSentimentLabel(detail.sentiment)}
                        </Badge>
                      </div>
                      {detail.confidence && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {language === 'en' ? 'Confidence:' : 'الثقة:'} {(Number(detail.confidence) * 100).toFixed(0)}%
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
