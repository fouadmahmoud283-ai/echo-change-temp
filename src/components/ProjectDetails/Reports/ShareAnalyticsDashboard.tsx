import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReportSharing } from '@/hooks/useReportSharing';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Eye, TrendingUp, Calendar, Globe, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface ShareAnalyticsDashboardProps {
  reportId: string;
}

export const ShareAnalyticsDashboard = ({ reportId }: ShareAnalyticsDashboardProps) => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  
  const { shares, shareAnalytics, analyticsLoading } = useReportSharing(reportId);

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!shareAnalytics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>{t('No analytics data available', 'لا تتوفر بيانات تحليلية')}</p>
      </div>
    );
  }

  const activeShares = shares.filter(s => s.is_active);

  return (
    <div className={`space-y-6 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Eye className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{shareAnalytics.totalViews}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Total Views', 'إجمالي المشاهدات')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-500/10">
                <Globe className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{activeShares.length}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Active Links', 'الروابط النشطة')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <TrendingUp className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {shareAnalytics.viewsByDay.length > 0 
                    ? shareAnalytics.viewsByDay[shareAnalytics.viewsByDay.length - 1]?.count || 0
                    : 0}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t('Views Today', 'مشاهدات اليوم')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <Calendar className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {shares.length > 0 
                    ? format(new Date(shares[0].created_at), 'MMM d')
                    : '-'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t('First Shared', 'أول مشاركة')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Views Over Time Chart */}
      {shareAnalytics.viewsByDay.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              {t('Views Over Time', 'المشاهدات عبر الزمن')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={shareAnalytics.viewsByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => format(new Date(value), 'MMM d')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => format(new Date(value), 'PPP')}
                  formatter={(value) => [value, t('Views', 'المشاهدات')]}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Views */}
      {shareAnalytics.recentViews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="h-5 w-5" />
              {t('Recent Views', 'المشاهدات الأخيرة')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {shareAnalytics.recentViews.slice(0, 10).map((view) => (
                <div 
                  key={view.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <Eye className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {view.viewer_email || t('Anonymous Visitor', 'زائر مجهول')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(view.viewed_at), 'PPp')}
                      </p>
                    </div>
                  </div>
                  {view.user_agent && (
                    <Badge variant="outline" className="text-xs">
                      {view.user_agent.includes('Mobile') ? 'Mobile' : 'Desktop'}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Share Links Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-5 w-5" />
            {t('Share Links Performance', 'أداء روابط المشاركة')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {shares.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              {t('No share links created yet', 'لم يتم إنشاء روابط مشاركة بعد')}
            </p>
          ) : (
            <div className="space-y-3">
              {shares.map((share) => (
                <div 
                  key={share.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant={share.is_active ? 'default' : 'secondary'}>
                      {share.is_active ? t('Active', 'نشط') : t('Disabled', 'معطل')}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">
                        {share.share_type === 'public' && t('Public Link', 'رابط عام')}
                        {share.share_type === 'password_protected' && t('Password Protected', 'محمي بكلمة مرور')}
                        {share.share_type === 'email_restricted' && t('Email Restricted', 'مقيد بالبريد')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t('Created', 'أُنشئ')}: {format(new Date(share.created_at), 'PP')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {share.view_count} {t('views', 'مشاهدات')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};