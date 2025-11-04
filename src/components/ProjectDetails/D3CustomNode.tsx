import { Indicator } from '@/hooks/useIndicators';
import { 
  calculateProgress, 
  determineStatus, 
  getTypeColor, 
  getStatusColor, 
  getStatusIcon, 
  getTypeIcon 
} from '@/utils/treeDataTransform';
import { AlertTriangle, Link2, FileText } from 'lucide-react';

interface NodeAttributes {
  id: string;
  type: string;
  description?: string | null;
  assumptions?: string | null;
  means_of_verification?: string | null;
  linked_indicator_id?: string | null;
  order_index: number | null;
}

interface NodeDatum {
  name: string;
  attributes?: NodeAttributes;
  children?: NodeDatum[];
}

interface D3CustomNodeProps {
  nodeDatum: NodeDatum;
  toggleNode: () => void;
  indicators: Indicator[];
  language: 'en' | 'ar';
}

export default function D3CustomNode({ 
  nodeDatum, 
  toggleNode, 
  indicators,
  language 
}: D3CustomNodeProps) {
  const linkedIndicator = indicators.find(
    i => i.id === nodeDatum.attributes?.linked_indicator_id
  );
  
  const progress = calculateProgress(linkedIndicator);
  const status = determineStatus(progress);
  const typeColor = getTypeColor(nodeDatum.attributes?.type || '');
  const statusColor = getStatusColor(status);
  const childrenCount = nodeDatum.children?.length || 0;

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <g>
      {/* Main Node Card */}
      <foreignObject width="320" height="180" x="-160" y="-90">
        <div 
          className="w-full h-full p-4 rounded-lg border-2 shadow-lg bg-card text-card-foreground cursor-pointer transition-all hover:scale-105"
          style={{ borderColor: statusColor }}
          onClick={toggleNode}
        >
          {/* Header Section */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{getTypeIcon(nodeDatum.attributes?.type || '')}</span>
              <span 
                className="px-2 py-0.5 rounded text-xs font-semibold"
                style={{ 
                  backgroundColor: typeColor.bg, 
                  color: typeColor.text 
                }}
              >
                {nodeDatum.attributes?.type}
              </span>
            </div>
            <span className="text-sm">{getStatusIcon(status)}</span>
          </div>

          {/* Title Section */}
          <h3 className="font-semibold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">
            {nodeDatum.name}
          </h3>

          {/* Indicator Section */}
          {linkedIndicator && (
            <div className="mb-2 p-2 rounded bg-muted/50">
              <div className="flex items-center gap-1 mb-1">
                <Link2 className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground truncate">
                  {truncateText(linkedIndicator.name, 30)}
                </span>
              </div>
              {progress !== null && (
                <>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-1">
                    <div 
                      className="h-full transition-all duration-500"
                      style={{ 
                        width: `${progress}%`,
                        backgroundColor: statusColor
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium" style={{ color: statusColor }}>
                    {progress}%
                  </span>
                </>
              )}
            </div>
          )}

          {/* Metadata Section */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {childrenCount > 0 && (
              <span className="flex items-center gap-1">
                <span className="font-medium">{childrenCount}</span>
                <span>
                  {nodeDatum.attributes?.type === 'Goal' && (language === 'en' ? 'Outcomes' : 'نتائج')}
                  {nodeDatum.attributes?.type === 'Outcome' && (language === 'en' ? 'Outputs' : 'مخرجات')}
                  {nodeDatum.attributes?.type === 'Output' && (language === 'en' ? 'Activities' : 'أنشطة')}
                </span>
              </span>
            )}
            
            {nodeDatum.attributes?.assumptions && (
              <span className="flex items-center gap-1 text-warning">
                <AlertTriangle className="h-3 w-3" />
                <span>{language === 'en' ? 'Risks' : 'مخاطر'}</span>
              </span>
            )}
            
            {nodeDatum.attributes?.means_of_verification && (
              <span className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                <span>{language === 'en' ? 'MOV' : 'وسائل التحقق'}</span>
              </span>
            )}
          </div>
        </div>
      </foreignObject>

      {/* Click indicator for expand/collapse */}
      {childrenCount > 0 && (
        <circle
          cx="0"
          cy="95"
          r="8"
          fill={typeColor.bg}
          stroke="white"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={toggleNode}
        />
      )}
    </g>
  );
}
