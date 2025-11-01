import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, ChevronRight } from 'lucide-react';
import { getTranslation } from '@/translations/reports';

interface LogframeItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  parent_id?: string;
  linked_indicator_id?: string;
  linked_indicator_name?: string;
  means_of_verification?: string;
}

interface LogframeData {
  summary: {
    goals: number;
    outcomes: number;
    outputs: number;
    activities: number;
  };
  items: LogframeItem[];
  hierarchy: LogframeItemWithChildren[];
}

interface LogframeItemWithChildren extends LogframeItem {
  children?: LogframeItemWithChildren[];
}

interface ReportLogframeSectionProps {
  logframe: LogframeData;
  language: 'en' | 'ar';
}

export const ReportLogframeSection = ({ logframe, language }: ReportLogframeSectionProps) => {
  const t = (key: string) => getTranslation(key, language);
  const isRTL = language === 'ar';

  const getLogframeTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'goal':
        return 'hsl(var(--logframe-goal))';
      case 'outcome':
        return 'hsl(var(--logframe-outcome))';
      case 'output':
        return 'hsl(var(--logframe-output))';
      case 'activity':
        return 'hsl(var(--logframe-activity))';
      default:
        return 'hsl(var(--muted))';
    }
  };

  const getLogframeTypeBadge = (type: string) => {
    const typeKey = type.charAt(0).toUpperCase() + type.slice(1);
    return (
      <Badge 
        style={{ 
          backgroundColor: getLogframeTypeColor(type),
          color: 'white'
        }}
      >
        {t(typeKey)}
      </Badge>
    );
  };

  const renderLogframeItem = (item: LogframeItemWithChildren, level: number = 0) => {
    const indent = level * (isRTL ? -24 : 24);
    
    return (
      <div key={item.id} className="space-y-2">
        <div 
          className={`flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors`}
          style={{ [isRTL ? 'marginRight' : 'marginLeft']: `${indent}px` }}
        >
          <div className="flex-shrink-0 mt-1">
            <ChevronRight 
              className={`h-4 w-4 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`}
            />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {getLogframeTypeBadge(item.type)}
              <h4 className="font-semibold">{item.name}</h4>
            </div>
            
            {item.description && (
              <p className="text-sm text-muted-foreground">{item.description}</p>
            )}
            
            {item.linked_indicator_name && (
              <div className="flex items-center gap-2 text-sm">
                <Target className="h-3 w-3 text-primary" />
                <span className="text-muted-foreground">{t('Linked Indicator')}:</span>
                <span className="font-medium text-primary">{item.linked_indicator_name}</span>
              </div>
            )}
            
            {item.means_of_verification && (
              <div className="text-sm">
                <span className="text-muted-foreground font-medium">
                  {t('Means of Verification')}:
                </span>
                <p className="text-muted-foreground mt-1">{item.means_of_verification}</p>
              </div>
            )}
          </div>
        </div>
        
        {item.children && item.children.length > 0 && (
          <div className="space-y-2">
            {item.children.map(child => renderLogframeItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('Logframe Structure')}</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Summary Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 pb-6 border-b">
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: getLogframeTypeColor('goal') }}>
              {logframe.summary.goals}
            </div>
            <div className="text-sm text-muted-foreground">{t('Goals')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: getLogframeTypeColor('outcome') }}>
              {logframe.summary.outcomes}
            </div>
            <div className="text-sm text-muted-foreground">{t('Outcomes')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: getLogframeTypeColor('output') }}>
              {logframe.summary.outputs}
            </div>
            <div className="text-sm text-muted-foreground">{t('Outputs')}</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: getLogframeTypeColor('activity') }}>
              {logframe.summary.activities}
            </div>
            <div className="text-sm text-muted-foreground">{t('Activities')}</div>
          </div>
        </div>

        {/* Hierarchical Structure */}
        <div className="space-y-3">
          {logframe.hierarchy.length > 0 ? (
            logframe.hierarchy.map(item => renderLogframeItem(item, 0))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              {t('No logframe elements found')}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
