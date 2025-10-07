import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Link2, FolderTree } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LogframeNodeMetadataProps {
  linkedIndicatorName?: string;
  hasAssumptions: boolean;
  childrenCount: number;
  childrenLabel?: string;
}

export default function LogframeNodeMetadata({
  linkedIndicatorName,
  hasAssumptions,
  childrenCount,
  childrenLabel,
}: LogframeNodeMetadataProps) {
  const { language } = useLanguage();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {linkedIndicatorName && (
        <Badge variant="outline" className="gap-1 text-xs">
          <Link2 className="h-3 w-3" />
          {linkedIndicatorName}
        </Badge>
      )}
      
      {hasAssumptions && (
        <Badge variant="secondary" className="gap-1 text-xs bg-warning/10 text-warning-foreground">
          <AlertTriangle className="h-3 w-3" />
          {language === 'en' ? 'Has Risks' : 'يحتوي مخاطر'}
        </Badge>
      )}
      
      {childrenCount > 0 && (
        <Badge variant="secondary" className="gap-1 text-xs">
          <FolderTree className="h-3 w-3" />
          {childrenCount} {childrenLabel || (language === 'en' ? 'items' : 'عناصر')}
        </Badge>
      )}
    </div>
  );
}
