import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Edit, Trash2, Plus, GripVertical, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LogframeItem } from '@/hooks/useLogframe';
import LogframeNodeMetadata from './LogframeNodeMetadata';
import LogframeNodeContextMenu from './LogframeNodeContextMenu';

interface LogframeAccordionCardProps {
  item: LogframeItem & { children?: any[] };
  depth: number;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddChild: () => void;
  linkedIndicatorName?: string;
  renderChildren: () => React.ReactNode;
}

export default function LogframeAccordionCard({
  item,
  depth,
  isExpanded,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
  linkedIndicatorName,
  renderChildren,
}: LogframeAccordionCardProps) {
  const { language } = useLanguage();
  const [showActions, setShowActions] = useState(false);
  const isRTL = language === 'ar';
  const hasChildren = (item.children?.length || 0) > 0;

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Goal':
        return 'hsl(var(--logframe-goal))';
      case 'Outcome':
        return 'hsl(var(--logframe-outcome))';
      case 'Output':
        return 'hsl(var(--logframe-output))';
      case 'Activity':
        return 'hsl(var(--logframe-activity))';
      default:
        return 'hsl(var(--muted))';
    }
  };

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'Goal':
        return 'bg-[hsl(var(--logframe-goal))] text-[hsl(var(--logframe-goal-foreground))]';
      case 'Outcome':
        return 'bg-[hsl(var(--logframe-outcome))] text-[hsl(var(--logframe-outcome-foreground))]';
      case 'Output':
        return 'bg-[hsl(var(--logframe-output))] text-[hsl(var(--logframe-output-foreground))]';
      case 'Activity':
        return 'bg-[hsl(var(--logframe-activity))] text-[hsl(var(--logframe-activity-foreground))]';
      default:
        return '';
    }
  };

  const getTypeLabel = (type: string) => {
    if (language === 'en') return type;
    switch (type) {
      case 'Goal': return 'الهدف';
      case 'Outcome': return 'النتيجة';
      case 'Output': return 'المخرج';
      case 'Activity': return 'النشاط';
      default: return type;
    }
  };

  const getChildrenLabel = () => {
    const count = item.children?.length || 0;
    if (count === 0) return '';
    
    const childType = item.type === 'Goal' ? 'Outcomes' : 
                      item.type === 'Outcome' ? 'Outputs' : 
                      item.type === 'Output' ? 'Activities' : '';
    
    if (language === 'ar') {
      return item.type === 'Goal' ? 'نتائج' : 
             item.type === 'Outcome' ? 'مخرجات' : 
             item.type === 'Output' ? 'أنشطة' : '';
    }
    return childType;
  };

  const canAddChild = item.type !== 'Activity';

  return (
    <div
      className="relative"
      style={{
        marginLeft: !isRTL ? `${depth * 2}rem` : undefined,
        marginRight: isRTL ? `${depth * 2}rem` : undefined,
      }}
    >
      {/* Connector line for hierarchy */}
      {depth > 0 && (
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-border"
          style={{
            left: isRTL ? undefined : '-1rem',
            right: isRTL ? '-1rem' : undefined,
          }}
        />
      )}

      {/* Depth indicator badge */}
      {depth > 0 && (
        <div
          className="absolute -top-2 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground"
          style={{
            left: isRTL ? undefined : '-1.75rem',
            right: isRTL ? '-1.75rem' : undefined,
          }}
        >
          {depth}
        </div>
      )}

      <LogframeNodeContextMenu
        item={item}
        onEdit={onEdit}
        onDelete={onDelete}
        onAddChild={onAddChild}
      >
        <div
          className="group mb-4 rounded-lg border-l-4 bg-card shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.01]"
          style={{
            borderLeftColor: !isRTL ? getTypeColor(item.type) : undefined,
            borderRightColor: isRTL ? getTypeColor(item.type) : undefined,
            borderLeftWidth: !isRTL ? '4px' : undefined,
            borderRightWidth: isRTL ? '4px' : undefined,
          }}
          onMouseEnter={() => setShowActions(true)}
          onMouseLeave={() => setShowActions(false)}
        >
          {hasChildren ? (
            <Accordion type="single" collapsible value={isExpanded ? item.id : undefined}>
              <AccordionItem value={item.id} className="border-0">
                <div className="flex items-start gap-3 p-4">
                  {/* Drag handle */}
                  <div className="shrink-0 cursor-grab opacity-0 group-hover:opacity-40 transition-opacity">
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                  </div>

                  <AccordionTrigger
                    className="flex-1 hover:no-underline py-0"
                    onClick={onToggle}
                  >
                    <div className="flex flex-col items-start gap-3 w-full text-left">
                      {/* Header */}
                      <div className="flex items-center gap-2 flex-wrap w-full">
                        <Badge className={getTypeBadgeClass(item.type)}>
                          {getTypeLabel(item.type)}
                        </Badge>
                        <h3 className="text-base font-semibold flex-1">{item.name}</h3>
                      </div>

                      {/* Metadata */}
                      <LogframeNodeMetadata
                        linkedIndicatorName={linkedIndicatorName}
                        hasAssumptions={!!item.assumptions}
                        childrenCount={item.children?.length || 0}
                        childrenLabel={getChildrenLabel()}
                      />

                      {/* Description */}
                      {item.description && (
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      )}

                      {/* Means of Verification */}
                      {item.means_of_verification && (
                        <div className="w-full">
                          <p className="text-xs font-medium text-muted-foreground mb-1">
                            {language === 'en' ? 'Means of Verification:' : 'وسائل التحقق:'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {item.means_of_verification}
                          </p>
                        </div>
                      )}

                      {/* Assumptions */}
                      {item.assumptions && (
                        <div className="w-full">
                          <p className="text-xs font-medium text-muted-foreground mb-1">
                            {language === 'en' ? 'Assumptions & Risks:' : 'الافتراضات والمخاطر:'}
                          </p>
                          <p className="text-sm text-muted-foreground italic">
                            {item.assumptions}
                          </p>
                        </div>
                      )}
                    </div>
                  </AccordionTrigger>

                  {/* Action buttons */}
                  <div
                    className={`shrink-0 flex items-center gap-1 transition-opacity duration-200 ${
                      showActions ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {canAddChild && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddChild();
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <AccordionContent className="pb-0">
                  {renderChildren()}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ) : (
            <div className="flex items-start gap-3 p-4">
              {/* Drag handle */}
              <div className="shrink-0 cursor-grab opacity-0 group-hover:opacity-40 transition-opacity">
                <GripVertical className="h-5 w-5 text-muted-foreground" />
              </div>

              <div className="flex-1 space-y-3">
                {/* Header */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getTypeBadgeClass(item.type)}>
                    {getTypeLabel(item.type)}
                  </Badge>
                  <h3 className="text-base font-semibold flex-1">{item.name}</h3>
                </div>

                {/* Metadata */}
                <LogframeNodeMetadata
                  linkedIndicatorName={linkedIndicatorName}
                  hasAssumptions={!!item.assumptions}
                  childrenCount={0}
                />

                {/* Description */}
                {item.description && (
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                )}

                {/* Means of Verification */}
                {item.means_of_verification && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      {language === 'en' ? 'Means of Verification:' : 'وسائل التحقق:'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.means_of_verification}
                    </p>
                  </div>
                )}

                {/* Assumptions */}
                {item.assumptions && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      {language === 'en' ? 'Assumptions & Risks:' : 'الافتراضات والمخاطر:'}
                    </p>
                    <p className="text-sm text-muted-foreground italic">
                      {item.assumptions}
                    </p>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div
                className={`shrink-0 flex items-center gap-1 transition-opacity duration-200 ${
                  showActions ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {canAddChild && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onAddChild}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onEdit}
                  className="h-8 w-8 p-0"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDelete}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </LogframeNodeContextMenu>
    </div>
  );
}
