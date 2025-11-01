import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Download, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { LogframeItem } from '@/hooks/useLogframe';
import { toast } from '@/hooks/use-toast';

interface LogframeVisualizerProps {
  logframeItems: LogframeItem[];
  indicators: any[];
}

export default function LogframeVisualizer({ logframeItems, indicators }: LogframeVisualizerProps) {
  const { language } = useLanguage();
  const mermaidRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<LogframeItem | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [svgContent, setSvgContent] = useState<string>('');

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: 'basis',
        padding: 20,
      },
    });
  }, []);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Goal':
        return '#1e3a8a'; // Dark Blue
      case 'Outcome':
        return '#16a34a'; // Green
      case 'Output':
        return '#ea580c'; // Orange
      case 'Activity':
        return '#6b7280'; // Gray
      default:
        return '#6b7280';
    }
  };

  const getTypeLabel = (type: string) => {
    if (language === 'en') {
      return type;
    }
    switch (type) {
      case 'Goal': return 'الهدف';
      case 'Outcome': return 'النتيجة';
      case 'Output': return 'المخرج';
      case 'Activity': return 'النشاط';
      default: return type;
    }
  };

  const sanitizeNodeId = (id: string) => {
    return `node_${id.replace(/-/g, '_')}`;
  };

  const sanitizeLabel = (text: string) => {
    // Escape special characters for Mermaid
    return text
      .replace(/"/g, '#quot;')
      .replace(/\n/g, ' ')
      .replace(/\[/g, '(')
      .replace(/]/g, ')')
      .substring(0, 50); // Limit length for readability
  };

  // Generate Mermaid diagram syntax from logframe hierarchy
  const generateMermaidDiagram = () => {
    if (logframeItems.length === 0) return '';

    const direction = language === 'ar' ? 'BT' : 'TD'; // Bottom-to-top for RTL
    let diagram = `graph ${direction}\n`;
    
    // Add style classes for each type
    diagram += `    classDef goalStyle fill:${getTypeColor('Goal')},stroke:#1e3a8a,stroke-width:3px,color:#fff\n`;
    diagram += `    classDef outcomeStyle fill:${getTypeColor('Outcome')},stroke:#16a34a,stroke-width:3px,color:#fff\n`;
    diagram += `    classDef outputStyle fill:${getTypeColor('Output')},stroke:#ea580c,stroke-width:3px,color:#fff\n`;
    diagram += `    classDef activityStyle fill:${getTypeColor('Activity')},stroke:#6b7280,stroke-width:2px,color:#fff\n`;

    // Build hierarchy map
    const itemMap = new Map<string, LogframeItem>();
    logframeItems.forEach(item => itemMap.set(item.id, item));

    // Add nodes and connections
    logframeItems.forEach(item => {
      const nodeId = sanitizeNodeId(item.id);
      const label = sanitizeLabel(item.name);
      
      // Add node with label
      diagram += `    ${nodeId}["${label}"]\n`;
      
      // Apply style based on type
      const styleClass = item.type.toLowerCase() + 'Style';
      diagram += `    class ${nodeId} ${styleClass}\n`;
      
      // Add connection to parent
      if (item.parent_id) {
        const parentId = sanitizeNodeId(item.parent_id);
        diagram += `    ${parentId} --> ${nodeId}\n`;
      }
      
      // Add click event
      diagram += `    click ${nodeId} call handleNodeClick('${item.id}')\n`;
    });

    return diagram;
  };

  // Render Mermaid diagram
  useEffect(() => {
    const renderDiagram = async () => {
      if (!mermaidRef.current || logframeItems.length === 0) return;

      const diagramDefinition = generateMermaidDiagram();
      
      try {
        const { svg } = await mermaid.render('mermaid-diagram', diagramDefinition);
        setSvgContent(svg);
        
        if (mermaidRef.current) {
          mermaidRef.current.innerHTML = svg;
          
          // Add click handlers to nodes
          const nodes = mermaidRef.current.querySelectorAll('.node');
          nodes.forEach(node => {
            const nodeElement = node as HTMLElement;
            nodeElement.style.cursor = 'pointer';
            nodeElement.addEventListener('click', (e) => {
              e.stopPropagation();
              const nodeId = nodeElement.id;
              // Extract original ID from sanitized ID
              const originalId = nodeId.replace('node_', '').replace(/_/g, '-').replace('flowchart-', '').replace('-', '');
              const item = logframeItems.find(i => sanitizeNodeId(i.id) === nodeId.split('-')[1]);
              if (item) {
                setSelectedNode(item);
                setIsSheetOpen(true);
              }
            });
          });
        }
      } catch (error) {
        console.error('Failed to render Mermaid diagram:', error);
        toast({
          title: language === 'en' ? 'Error' : 'خطأ',
          description: language === 'en' 
            ? 'Failed to render diagram. Please try again.'
            : 'فشل عرض الرسم البياني. يرجى المحاولة مرة أخرى.',
          variant: 'destructive',
        });
      }
    };

    renderDiagram();
  }, [logframeItems, language]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  const handleExportSVG = () => {
    if (!svgContent) return;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'toc-diagram.svg';
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: language === 'en' ? 'Success' : 'نجاح',
      description: language === 'en' ? 'Diagram exported as SVG' : 'تم تصدير الرسم البياني بصيغة SVG',
    });
  };

  const handleExportPNG = async () => {
    if (!mermaidRef.current) return;

    try {
      const svgElement = mermaidRef.current.querySelector('svg');
      if (!svgElement) return;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const svgData = new XMLSerializer().serializeToString(svgElement);
      const img = new Image();
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) {
            const pngUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = 'toc-diagram.png';
            link.click();
            URL.revokeObjectURL(pngUrl);
            
            toast({
              title: language === 'en' ? 'Success' : 'نجاح',
              description: language === 'en' ? 'Diagram exported as PNG' : 'تم تصدير الرسم البياني بصيغة PNG',
            });
          }
        });

        URL.revokeObjectURL(url);
      };

      img.src = url;
    } catch (error) {
      console.error('Failed to export PNG:', error);
      toast({
        title: language === 'en' ? 'Error' : 'خطأ',
        description: language === 'en' ? 'Failed to export PNG' : 'فشل تصدير PNG',
        variant: 'destructive',
      });
    }
  };

  const handlePrint = () => {
    window.print();
    toast({
      title: language === 'en' ? 'Print' : 'طباعة',
      description: language === 'en' ? 'Opening print dialog...' : 'فتح نافذة الطباعة...',
    });
  };

  const getLinkedIndicator = (indicatorId?: string | null) => {
    if (!indicatorId) return null;
    return indicators.find(ind => ind.id === indicatorId);
  };

  if (logframeItems.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
              <Maximize2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {language === 'en' ? 'No data to visualize' : 'لا توجد بيانات للعرض'}
              </h3>
              <p className="text-muted-foreground">
                {language === 'en' 
                  ? 'Add logframe items to see the Theory of Change visualization.'
                  : 'أضف عناصر الإطار المنطقي لرؤية تصور نظرية التغيير.'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {language === 'en' ? 'Theory of Change Map' : 'خريطة نظرية التغيير'}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleResetZoom}>
                {Math.round(zoom * 100)}%
              </Button>
              <Button variant="outline" size="sm" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportSVG}>
                <Download className="h-4 w-4 mr-2" />
                SVG
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportPNG}>
                <Download className="h-4 w-4 mr-2" />
                PNG
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Download className="h-4 w-4 mr-2" />
                {language === 'en' ? 'PDF' : 'PDF'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getTypeColor('Goal') }}></div>
              <span>{getTypeLabel('Goal')}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getTypeColor('Outcome') }}></div>
              <span>{getTypeLabel('Outcome')}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getTypeColor('Output') }}></div>
              <span>{getTypeLabel('Output')}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: getTypeColor('Activity') }}></div>
              <span>{getTypeLabel('Activity')}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Diagram */}
      <Card>
        <CardContent className="p-6">
          <div 
            className="overflow-auto bg-background rounded-lg border"
            style={{ 
              minHeight: '600px',
              maxHeight: '800px',
            }}
          >
            <div
              ref={mermaidRef}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
                transition: 'transform 0.2s ease',
                padding: '20px',
              }}
              className="mermaid-container"
            />
          </div>
        </CardContent>
      </Card>

      {/* Node Details Sheet */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent side={language === 'ar' ? 'left' : 'right'} className="w-[400px] sm:w-[540px]">
          {selectedNode && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Badge 
                    style={{ 
                      backgroundColor: getTypeColor(selectedNode.type),
                      color: 'white'
                    }}
                  >
                    {getTypeLabel(selectedNode.type)}
                  </Badge>
                  {selectedNode.name}
                </SheetTitle>
                <SheetDescription>
                  {language === 'en' ? 'Logframe item details' : 'تفاصيل عنصر الإطار المنطقي'}
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-6">
                {/* Description */}
                {selectedNode.description && (
                  <div>
                    <h4 className="font-semibold mb-2">
                      {language === 'en' ? 'Description' : 'الوصف'}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedNode.description}
                    </p>
                  </div>
                )}

                {/* Linked Indicator */}
                <div>
                  <h4 className="font-semibold mb-2">
                    {language === 'en' ? 'Linked Indicator' : 'المؤشر المرتبط'}
                  </h4>
                  {selectedNode.linked_indicator_id ? (
                    <div className="text-sm">
                      <Badge variant="outline">
                        {getLinkedIndicator(selectedNode.linked_indicator_id)?.name || 
                          (language === 'en' ? 'Unknown Indicator' : 'مؤشر غير معروف')}
                      </Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' ? 'No indicator linked' : 'لا يوجد مؤشر مرتبط'}
                    </p>
                  )}
                </div>

                {/* Means of Verification */}
                {selectedNode.means_of_verification && (
                  <div>
                    <h4 className="font-semibold mb-2">
                      {language === 'en' ? 'Means of Verification' : 'وسائل التحقق'}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedNode.means_of_verification}
                    </p>
                  </div>
                )}

                {/* Assumptions */}
                {selectedNode.assumptions && (
                  <div>
                    <h4 className="font-semibold mb-2">
                      {language === 'en' ? 'Assumptions & Risks' : 'الافتراضات والمخاطر'}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedNode.assumptions}
                    </p>
                  </div>
                )}

                {/* Metadata */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-2">
                    {language === 'en' ? 'Metadata' : 'بيانات وصفية'}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Created' : 'تم الإنشاء'}:
                      </span>
                      <span>{new Date(selectedNode.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Updated' : 'تم التحديث'}:
                      </span>
                      <span>{new Date(selectedNode.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <style>{`
        @media print {
          .mermaid-container {
            transform: scale(1) !important;
          }
        }
      `}</style>
    </div>
  );
}
