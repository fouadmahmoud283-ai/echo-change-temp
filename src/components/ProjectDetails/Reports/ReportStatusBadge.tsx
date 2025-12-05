import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { FileEdit, Clock, CheckCircle, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReportStatusBadgeProps {
  status: string;
  className?: string;
}

export const ReportStatusBadge = ({ status, className }: ReportStatusBadgeProps) => {
  const { language } = useLanguage();
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;

  const statusConfig: Record<string, { 
    label: { en: string; ar: string }; 
    variant: 'default' | 'secondary' | 'outline' | 'destructive';
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }> = {
    draft: {
      label: { en: 'Draft', ar: 'مسودة' },
      variant: 'secondary',
      icon: FileEdit,
      className: 'bg-muted text-muted-foreground',
    },
    pending_review: {
      label: { en: 'Pending Review', ar: 'في انتظار المراجعة' },
      variant: 'outline',
      icon: Clock,
      className: 'border-orange-500 text-orange-500',
    },
    approved: {
      label: { en: 'Approved', ar: 'موافق عليه' },
      variant: 'outline',
      icon: CheckCircle,
      className: 'border-green-500 text-green-500',
    },
    published: {
      label: { en: 'Published', ar: 'منشور' },
      variant: 'default',
      icon: Globe,
      className: 'bg-primary text-primary-foreground',
    },
  };

  const config = statusConfig[status] || statusConfig.draft;
  const Icon = config.icon;

  return (
    <Badge 
      variant={config.variant} 
      className={cn('flex items-center gap-1', config.className, className)}
    >
      <Icon className="h-3 w-3" />
      {t(config.label.en, config.label.ar)}
    </Badge>
  );
};