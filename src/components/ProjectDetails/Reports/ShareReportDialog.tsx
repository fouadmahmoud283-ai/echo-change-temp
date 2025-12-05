import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLanguage } from '@/contexts/LanguageContext';
import { useReportSharing, ReportShare } from '@/hooks/useReportSharing';
import { SavedReport } from '@/hooks/useSavedReports';
import { format } from 'date-fns';
import { Copy, Check, Link, Lock, Mail, Calendar as CalendarIcon, Eye, Trash2, QrCode, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ShareReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: SavedReport | null;
}

export const ShareReportDialog = ({ open, onOpenChange, report }: ShareReportDialogProps) => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  
  const { shares, sharesLoading, createShare, deleteShare, toggleShareActive } = useReportSharing(report?.id);
  
  const [shareType, setShareType] = useState<'public' | 'password_protected' | 'email_restricted'>('public');
  const [password, setPassword] = useState('');
  const [emails, setEmails] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | undefined>();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const activeShares = shares.filter(s => s.is_active);
  
  const getShareUrl = (token: string) => {
    return `${window.location.origin}/reports/public/${token}`;
  };

  const handleCopyLink = async (share: ReportShare) => {
    const url = getShareUrl(share.share_token);
    await navigator.clipboard.writeText(url);
    setCopiedId(share.id);
    toast.success(t('Link copied to clipboard', 'تم نسخ الرابط'));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateShare = async () => {
    if (!report) return;
    
    if (shareType === 'password_protected' && !password) {
      toast.error(t('Please enter a password', 'الرجاء إدخال كلمة مرور'));
      return;
    }

    setIsCreating(true);
    try {
      await createShare.mutateAsync({
        report_id: report.id,
        share_type: shareType,
        password: shareType === 'password_protected' ? password : undefined,
        allowed_emails: shareType === 'email_restricted' ? emails.split(',').map(e => e.trim()) : undefined,
        expires_at: expiresAt?.toISOString(),
      });
      
      // Reset form
      setPassword('');
      setEmails('');
      setExpiresAt(undefined);
      setShareType('public');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteShare = async (shareId: string) => {
    await deleteShare.mutateAsync(shareId);
  };

  const handleToggleActive = async (share: ReportShare) => {
    await toggleShareActive.mutateAsync({ id: share.id, is_active: !share.is_active });
  };

  if (!report) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-w-2xl ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            {t('Share Report', 'مشاركة التقرير')}
          </DialogTitle>
          <DialogDescription>
            {t('Create shareable links for external stakeholders', 'إنشاء روابط قابلة للمشاركة لأصحاب المصلحة الخارجيين')}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create">{t('Create Link', 'إنشاء رابط')}</TabsTrigger>
            <TabsTrigger value="manage">
              {t('Manage Links', 'إدارة الروابط')} 
              {activeShares.length > 0 && (
                <Badge variant="secondary" className="ms-2">{activeShares.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-4 mt-4">
            {/* Share Type Selection */}
            <div className="space-y-3">
              <Label>{t('Access Type', 'نوع الوصول')}</Label>
              
              <div 
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors",
                  shareType === 'public' ? "border-primary bg-primary/5" : "hover:bg-muted"
                )}
                onClick={() => setShareType('public')}
              >
                <div className="flex items-center gap-3">
                  <Link className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{t('Public Link', 'رابط عام')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('Anyone with the link can view', 'أي شخص لديه الرابط يمكنه العرض')}
                    </p>
                  </div>
                </div>
                <Switch checked={shareType === 'public'} />
              </div>

              <div 
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors",
                  shareType === 'password_protected' ? "border-primary bg-primary/5" : "hover:bg-muted"
                )}
                onClick={() => setShareType('password_protected')}
              >
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="font-medium">{t('Password Protected', 'محمي بكلمة مرور')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('Requires password to view', 'يتطلب كلمة مرور للعرض')}
                    </p>
                  </div>
                </div>
                <Switch checked={shareType === 'password_protected'} />
              </div>

              <div 
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors",
                  shareType === 'email_restricted' ? "border-primary bg-primary/5" : "hover:bg-muted"
                )}
                onClick={() => setShareType('email_restricted')}
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">{t('Email Restricted', 'مقيد بالبريد')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('Only specific emails can view', 'فقط رسائل بريد محددة يمكنها العرض')}
                    </p>
                  </div>
                </div>
                <Switch checked={shareType === 'email_restricted'} />
              </div>
            </div>

            {/* Password Input */}
            {shareType === 'password_protected' && (
              <div className="space-y-2">
                <Label htmlFor="password">{t('Password', 'كلمة المرور')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Enter a password...', 'أدخل كلمة مرور...')}
                />
              </div>
            )}

            {/* Email Input */}
            {shareType === 'email_restricted' && (
              <div className="space-y-2">
                <Label htmlFor="emails">{t('Allowed Emails', 'البريدات المسموحة')}</Label>
                <Input
                  id="emails"
                  value={emails}
                  onChange={(e) => setEmails(e.target.value)}
                  placeholder={t('email1@example.com, email2@example.com', 'email1@example.com, email2@example.com')}
                />
                <p className="text-xs text-muted-foreground">
                  {t('Separate multiple emails with commas', 'افصل بين عدة رسائل بريد بفواصل')}
                </p>
              </div>
            )}

            {/* Expiration Date */}
            <div className="space-y-2">
              <Label>{t('Expiration Date (Optional)', 'تاريخ انتهاء الصلاحية (اختياري)')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-start font-normal',
                      !expiresAt && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                    {expiresAt ? format(expiresAt, 'PPP') : t('Never expires', 'لا تنتهي صلاحيته')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={expiresAt}
                    onSelect={setExpiresAt}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <Button 
              onClick={handleCreateShare} 
              className="w-full"
              disabled={isCreating || (shareType === 'password_protected' && !password)}
            >
              {isCreating ? (
                <>
                  <Loader2 className={cn('h-4 w-4 animate-spin', isRTL ? 'ml-2' : 'mr-2')} />
                  {t('Creating...', 'جاري الإنشاء...')}
                </>
              ) : (
                <>
                  <Link className={cn('h-4 w-4', isRTL ? 'ml-2' : 'mr-2')} />
                  {t('Create Share Link', 'إنشاء رابط مشاركة')}
                </>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="manage" className="space-y-4 mt-4">
            {sharesLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : shares.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Link className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t('No share links yet', 'لا توجد روابط مشاركة حتى الآن')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {shares.map((share) => (
                  <div 
                    key={share.id} 
                    className={cn(
                      "p-4 rounded-lg border space-y-3",
                      !share.is_active && "opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {share.share_type === 'public' && <Link className="h-4 w-4 text-primary" />}
                        {share.share_type === 'password_protected' && <Lock className="h-4 w-4 text-orange-500" />}
                        {share.share_type === 'email_restricted' && <Mail className="h-4 w-4 text-blue-500" />}
                        <span className="font-medium text-sm">
                          {share.share_type === 'public' && t('Public', 'عام')}
                          {share.share_type === 'password_protected' && t('Password Protected', 'محمي')}
                          {share.share_type === 'email_restricted' && t('Email Restricted', 'مقيد')}
                        </span>
                        {!share.is_active && (
                          <Badge variant="secondary">{t('Disabled', 'معطل')}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {share.view_count}
                        </Badge>
                        <Switch 
                          checked={share.is_active} 
                          onCheckedChange={() => handleToggleActive(share)}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Input 
                        value={getShareUrl(share.share_token)} 
                        readOnly 
                        className="text-xs font-mono"
                      />
                      <Button 
                        size="icon" 
                        variant="outline"
                        onClick={() => handleCopyLink(share)}
                      >
                        {copiedId === share.id ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button 
                        size="icon" 
                        variant="outline"
                        onClick={() => window.open(getShareUrl(share.share_token), '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="outline"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteShare(share.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        {t('Created', 'أُنشئ')}: {format(new Date(share.created_at), 'PP')}
                      </span>
                      {share.expires_at && (
                        <span>
                          {t('Expires', 'ينتهي')}: {format(new Date(share.expires_at), 'PP')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};