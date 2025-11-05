import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import Tree from 'react-d3-tree';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Download,
  Layout,
  Info
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LogframeItem } from '@/hooks/useLogframe';
import { Indicator } from '@/hooks/useIndicators';
import { transformToD3TreeData, getTypeColor, getStatusColor } from '@/utils/treeDataTransform';
import { useD3TreeExport } from '@/hooks/useD3TreeExport';
import D3CustomNode from './D3CustomNode';
import { toast } from '@/hooks/use-toast';

interface D3LogframeTreeProps {
  logframeItems: LogframeItem[];
  indicators: Indicator[];
}

type OrientationType = 'vertical' | 'horizontal';

export default function D3LogframeTree({ 
  logframeItems, 
  indicators 
}: D3LogframeTreeProps) {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.8);
  const [orientation, setOrientation] = useState<OrientationType>('vertical');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const { exportToPNG, exportToSVG, exportToPDF } = useD3TreeExport();

  // Transform data to D3 tree format
  const treeData = useMemo(() => {
    const transformed = transformToD3TreeData(logframeItems);
    return transformed.length > 0 ? transformed[0] : { name: 'No Data', children: [] };
  }, [logframeItems]);

  // Center the tree on mount
  const centerTree = useCallback(() => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      setTranslate({
        x: orientation === 'vertical' ? width / 2 : 100,
        y: orientation === 'vertical' ? 100 : height / 2,
      });
    }
  }, [orientation]);

  // Center tree on mount and orientation change
  useEffect(() => {
    centerTree();
  }, [centerTree]);

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.3));
  const handleResetView = () => {
    setZoom(0.8);
    centerTree();
  };

  // Expand/Collapse all
  const handleExpandAll = () => {
    const allNodeIds = new Set<string>();
    const collectIds = (node: any) => {
      if (node.attributes?.id) allNodeIds.add(node.attributes.id);
      if (node.children) node.children.forEach(collectIds);
    };
    collectIds(treeData);
    setExpandedNodes(allNodeIds);
  };

  const handleCollapseAll = () => {
    setExpandedNodes(new Set());
  };

  // Export handlers
  const handleExport = async (format: 'png' | 'svg' | 'pdf') => {
    try {
      const filename = `logframe-tree-${new Date().toISOString().split('T')[0]}`;
      
      if (format === 'png') {
        await exportToPNG('d3-tree-container', filename);
      } else if (format === 'svg') {
        await exportToSVG('d3-tree-container', filename);
      } else {
        await exportToPDF('d3-tree-container', filename);
      }

      toast({
        title: language === 'en' ? 'Export Successful' : 'تم التصدير بنجاح',
        description: language === 'en' 
          ? `Tree exported as ${format.toUpperCase()}` 
          : `تم تصدير الشجرة بتنسيق ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: language === 'en' ? 'Export Failed' : 'فشل التصدير',
        description: language === 'en' 
          ? 'Failed to export tree' 
          : 'فشل تصدير الشجرة',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <Card className="p-2 flex gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleExpandAll}
            title={language === 'en' ? 'Expand All' : 'توسيع الكل'}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleCollapseAll}
            title={language === 'en' ? 'Collapse All' : 'طي الكل'}
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleZoomIn}
            title={language === 'en' ? 'Zoom In' : 'تكبير'}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleZoomOut}
            title={language === 'en' ? 'Zoom Out' : 'تصغير'}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleResetView}
            title={language === 'en' ? 'Reset View' : 'إعادة تعيين العرض'}
          >
            <Maximize className="h-4 w-4" />
          </Button>
        </Card>

        {/* Layout and Export Controls */}
        <Card className="p-2 flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                <Layout className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Layout' : 'تخطيط'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setOrientation('vertical')}>
                {language === 'en' ? 'Vertical' : 'عمودي'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setOrientation('horizontal')}>
                {language === 'en' ? 'Horizontal' : 'أفقي'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Export' : 'تصدير'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('png')}>
                {language === 'en' ? 'Export as PNG' : 'تصدير كـ PNG'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('svg')}>
                {language === 'en' ? 'Export as SVG' : 'تصدير كـ SVG'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                {language === 'en' ? 'Export as PDF' : 'تصدير كـ PDF'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Card>
      </div>

      {/* Legend Panel */}
      <div className="absolute top-4 right-4 z-10">
        <Card className="p-3 space-y-3 max-w-xs">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Info className="h-4 w-4" />
            {language === 'en' ? 'Legend' : 'وسيلة الإيضاح'}
          </div>
          
          {/* Type Legend */}
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground">
              {language === 'en' ? 'Types' : 'الأنواع'}
            </div>
            {['Goal', 'Outcome', 'Output', 'Activity'].map(type => {
              const color = getTypeColor(type);
              return (
                <div key={type} className="flex items-center gap-2 text-xs">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: color.bg }}
                  />
                  <span>{type}</span>
                </div>
              );
            })}
          </div>

          {/* Status Legend */}
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground">
              {language === 'en' ? 'Status' : 'الحالة'}
            </div>
            {[
              { key: 'on_track', label: language === 'en' ? 'On Track' : 'على المسار', icon: '✅' },
              { key: 'at_risk', label: language === 'en' ? 'At Risk' : 'في خطر', icon: '⚠️' },
              { key: 'off_track', label: language === 'en' ? 'Off Track' : 'خارج المسار', icon: '❌' },
              { key: 'not_started', label: language === 'en' ? 'Not Started' : 'لم يبدأ', icon: '⏸️' },
            ].map(status => (
              <div key={status.key} className="flex items-center gap-2 text-xs">
                <span>{status.icon}</span>
                <span>{status.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tree Stats */}
      <div className="absolute bottom-4 left-4 z-10">
        <Card className="p-2 flex gap-3 text-xs">
          <Badge variant="secondary">
            {language === 'en' ? 'Total Items' : 'إجمالي العناصر'}: {logframeItems.length}
          </Badge>
          <Badge variant="secondary">
            {language === 'en' ? 'Zoom' : 'التكبير'}: {Math.round(zoom * 100)}%
          </Badge>
        </Card>
      </div>

      {/* D3 Tree Container */}
      <div 
        id="d3-tree-container"
        ref={containerRef} 
        className="w-full h-[calc(100vh-300px)] min-h-[600px] bg-background rounded-lg border"
        style={{ direction: 'ltr' }}
      >
        {logframeItems.length > 0 ? (
          <Tree
            data={treeData}
            translate={translate}
            zoom={zoom}
            orientation={orientation}
            pathFunc="step"
            collapsible={true}
            nodeSize={{ x: 350, y: 200 }}
            separation={{ siblings: 1.2, nonSiblings: 1.5 }}
            renderCustomNodeElement={(rd3tProps) => {
              const nodeDatum = rd3tProps.nodeDatum as any as {
                name: string;
                attributes?: {
                  id: string;
                  type: string;
                  description?: string | null;
                  assumptions?: string | null;
                  means_of_verification?: string | null;
                  linked_indicator_id?: string | null;
                  order_index: number | null;
                };
                children?: any[];
              };
              
              return (
                <D3CustomNode 
                  nodeDatum={nodeDatum}
                  toggleNode={rd3tProps.toggleNode}
                  indicators={indicators}
                  language={language}
                />
              );
            }}
            enableLegacyTransitions={true}
            transitionDuration={500}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            {language === 'en' 
              ? 'No logframe items to display. Add items to see the tree visualization.' 
              : 'لا توجد عناصر إطار منطقي لعرضها. أضف عناصر لرؤية تصور الشجرة.'}
          </div>
        )}
      </div>
    </div>
  );
}
