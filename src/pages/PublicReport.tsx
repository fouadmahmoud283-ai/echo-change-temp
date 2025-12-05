import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { usePublicReport, verifySharePassword } from '@/hooks/useReportSharing';
import { FileText, Lock, AlertCircle, Calendar, Users, Target, Download, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function PublicReport() {
  const { token } = useParams<{ token: string }>();
  const { data, isLoading, error } = usePublicReport(token || '');
  
  const [password, setPassword] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedReport, setVerifiedReport] = useState<any>(null);

  const report = verifiedReport || data?.report;
  const requiresPassword = data?.requiresPassword && !verifiedReport;

  const handleVerifyPassword = async () => {
    if (!token || !password) return;
    
    setIsVerifying(true);
    try {
      const result = await verifySharePassword(token, password);
      if (result.verified) {
        setVerifiedReport(result.report);
        toast.success('Access granted');
      }
    } catch (err: any) {
      toast.error(err.message || 'Invalid password');
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto py-12 px-4">
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (error || (!data && !isLoading)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Report Not Found</h1>
            <p className="text-muted-foreground">
              This report link may be invalid, expired, or the report may have been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader className="text-center">
            <div className="mx-auto p-4 rounded-full bg-primary/10 w-fit mb-4">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Password Protected Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="password">Enter Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter the password to view this report"
                onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
              />
            </div>
            <Button 
              onClick={handleVerifyPassword} 
              className="w-full"
              disabled={isVerifying || !password}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                'View Report'
              )}
            </Button>
            {data?.expiresAt && (
              <p className="text-xs text-muted-foreground text-center">
                This link expires on {format(new Date(data.expiresAt), 'PPP')}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="min-h-screen bg-background print:bg-white">
      {/* Header */}
      <header className="border-b bg-card print:hidden">
        <div className="container max-w-4xl mx-auto py-4 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-primary" />
            <span className="font-semibold">Shared Report</span>
          </div>
          <Button onClick={handlePrint} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Print / Save PDF
          </Button>
        </div>
      </header>

      {/* Report Content */}
      <main className="container max-w-4xl mx-auto py-8 px-4 space-y-6">
        {/* Title Section */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{report.title}</h1>
          {report.description && (
            <p className="text-muted-foreground text-lg">{report.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Generated: {format(new Date(report.created_at), 'PPP')}
            </div>
            {report.filters?.dateRange?.from && (
              <div>
                Data from: {format(new Date(report.filters.dateRange.from), 'PP')}
                {report.filters?.dateRange?.to && (
                  <> to {format(new Date(report.filters.dateRange.to), 'PP')}</>
                )}
              </div>
            )}
          </div>
        </div>

        {/* AI Narrative */}
        {report.ai_narrative && (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap leading-relaxed">
                {report.ai_narrative}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Filters Applied */}
        {report.filters && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Report Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.filters.dateRange && (
                <div>
                  <Label className="text-muted-foreground">Date Range</Label>
                  <p>
                    {report.filters.dateRange.from && format(new Date(report.filters.dateRange.from), 'PPP')}
                    {report.filters.dateRange.to && <> to {format(new Date(report.filters.dateRange.to), 'PPP')}</>}
                  </p>
                </div>
              )}
              
              {report.filters.sdgs && report.filters.sdgs.length > 0 && (
                <div>
                  <Label className="text-muted-foreground">SDG Goals</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {report.filters.sdgs.map((sdg: string) => (
                      <Badge key={sdg} variant="secondary">{sdg}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {report.filters.indicators && report.filters.indicators.length > 0 && (
                <div>
                  <Label className="text-muted-foreground">Indicators</Label>
                  <p>{report.filters.indicators.length} indicators included</p>
                </div>
              )}

              {report.filters.beneficiaries && report.filters.beneficiaries.length > 0 && (
                <div>
                  <Label className="text-muted-foreground">Beneficiaries</Label>
                  <p>{report.filters.beneficiaries.length} beneficiary groups included</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="pt-8 border-t text-center text-sm text-muted-foreground print:mt-8">
          <p>This report was shared via InPakt</p>
          {data?.share?.expiresAt && (
            <p>Link expires: {format(new Date(data.share.expiresAt), 'PPP')}</p>
          )}
        </div>
      </main>
    </div>
  );
}