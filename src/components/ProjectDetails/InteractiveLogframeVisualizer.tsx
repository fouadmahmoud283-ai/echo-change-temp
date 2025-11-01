import { useCallback, useEffect, useState, useMemo } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MiniMap,
  Panel,
  NodeTypes,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useLanguage } from '@/contexts/LanguageContext';
import { LogframeItem } from '@/hooks/useLogframe';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Download, 
  Trash2, 
  Edit,
  Grid3x3,
  Save
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface InteractiveLogframeVisualizerProps {
  logframeItems: LogframeItem[];
  indicators: any[];
  onUpdateItem: (id: string, updates: Partial<LogframeItem>) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (type: string) => void;
  onEditItem: (item: LogframeItem) => void;
}

// Custom node component
const CustomNode = ({ data }: any) => {
  const { language } = useLanguage();
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Goal': return 'hsl(217, 91%, 60%)'; // Blue
      case 'Outcome': return 'hsl(142, 76%, 36%)'; // Green
      case 'Output': return 'hsl(25, 95%, 53%)'; // Orange
      case 'Activity': return 'hsl(var(--muted))'; // Gray
      default: return 'hsl(var(--muted))';
    }
  };

  return (
    <div
      style={{
        background: getTypeColor(data.type),
        border: '2px solid hsl(var(--border))',
        borderRadius: '8px',
        padding: '12px 16px',
        minWidth: '200px',
        maxWidth: '300px',
        color: data.type === 'Activity' ? 'hsl(var(--foreground))' : 'white',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.2s ease-in-out',
      }}
      className="hover:scale-105 cursor-pointer"
    >
      {/* Target handle (receives connections from parent nodes) */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: 'hsl(var(--primary))',
          width: '12px',
          height: '12px',
          border: '2px solid white',
          boxShadow: '0 0 0 2px hsl(var(--primary))',
        }}
      />
      
      <div className="font-semibold mb-1">{data.label}</div>
      <div className="text-xs opacity-90">
        {language === 'en' ? data.type : 
          data.type === 'Goal' ? 'هدف' :
          data.type === 'Outcome' ? 'نتيجة' :
          data.type === 'Output' ? 'مخرج' : 'نشاط'}
      </div>
      
      {/* Source handle (sends connections to child nodes) */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: 'hsl(var(--primary))',
          width: '12px',
          height: '12px',
          border: '2px solid white',
          boxShadow: '0 0 0 2px hsl(var(--primary))',
        }}
      />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

export default function InteractiveLogframeVisualizer({
  logframeItems,
  indicators,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onEditItem,
}: InteractiveLogframeVisualizerProps) {
  const { language } = useLanguage();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<LogframeItem | null>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Convert logframe items to nodes
  useEffect(() => {
    const newNodes: Node[] = logframeItems.map((item, index) => {
      // Calculate default position if not set
      const defaultX = item.position_x ?? (index % 4) * 350;
      const defaultY = item.position_y ?? Math.floor(index / 4) * 150;

      return {
        id: item.id,
        type: 'custom',
        position: { x: defaultX, y: defaultY },
        data: {
          label: item.name,
          type: item.type,
          item: item,
        },
      };
    });

    setNodes(newNodes);

    // Create edges based on parent-child relationships
    const newEdges: Edge[] = logframeItems
      .filter(item => item.parent_id)
      .map(item => ({
        id: `${item.parent_id}-${item.id}`,
        source: item.parent_id!,
        target: item.id,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 25,
          height: 25,
          color: 'hsl(var(--muted-foreground))',
        },
        style: { 
          stroke: 'hsl(var(--muted-foreground))',
          strokeWidth: 2.5,
        },
      }));

    setEdges(newEdges);
  }, [logframeItems, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 25,
          height: 25,
          color: 'hsl(var(--muted-foreground))',
        },
        style: { 
          stroke: 'hsl(var(--muted-foreground))',
          strokeWidth: 2.5,
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      
      // Update parent_id in the database
      if (params.target && params.source) {
        onUpdateItem(params.target, { parent_id: params.source });
        toast({
          title: language === 'en' ? 'Connection created' : 'تم إنشاء الارتباط',
          description: language === 'en' ? 'Relationship saved successfully' : 'تم حفظ العلاقة بنجاح',
        });
      }
    },
    [setEdges, onUpdateItem, language]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    const item = logframeItems.find(i => i.id === node.id);
    if (item) {
      setSelectedNode(item);
    }
  }, [logframeItems]);

  const onNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    setHasUnsavedChanges(true);
  }, []);

  const handleSavePositions = useCallback(() => {
    nodes.forEach(node => {
      onUpdateItem(node.id, {
        position_x: node.position.x,
        position_y: node.position.y,
      });
    });
    setHasUnsavedChanges(false);
    toast({
      title: language === 'en' ? 'Positions saved' : 'تم حفظ المواضع',
      description: language === 'en' ? 'All node positions saved successfully' : 'تم حفظ جميع مواضع العقد بنجاح',
    });
  }, [nodes, onUpdateItem, language]);

  const handleAutoArrange = useCallback(() => {
    // Group nodes by type
    const nodesByType: Record<string, Node[]> = {
      Goal: [],
      Outcome: [],
      Output: [],
      Activity: [],
    };

    nodes.forEach(node => {
      const type = node.data.type;
      if (nodesByType[type]) {
        nodesByType[type].push(node);
      }
    });

    // Arrange nodes in layers
    let yOffset = 50;
    const layerSpacing = 200;
    const nodeSpacing = 300;

    ['Goal', 'Outcome', 'Output', 'Activity'].forEach(type => {
      const typeNodes = nodesByType[type];
      typeNodes.forEach((node, index) => {
        const xOffset = (index - (typeNodes.length - 1) / 2) * nodeSpacing;
        node.position = { x: 400 + xOffset, y: yOffset };
      });
      if (typeNodes.length > 0) {
        yOffset += layerSpacing;
      }
    });

    setNodes([...nodes]);
    setHasUnsavedChanges(true);
    toast({
      title: language === 'en' ? 'Auto-arranged' : 'ترتيب تلقائي',
      description: language === 'en' ? 'Nodes arranged automatically' : 'تم ترتيب العقد تلقائياً',
    });
  }, [nodes, setNodes, language]);

  const handleFitView = useCallback(() => {
    if (reactFlowInstance) {
      reactFlowInstance.fitView({ padding: 0.2, duration: 800 });
    }
  }, [reactFlowInstance]);

  const handleZoomIn = useCallback(() => {
    if (reactFlowInstance) {
      reactFlowInstance.zoomIn({ duration: 300 });
    }
  }, [reactFlowInstance]);

  const handleZoomOut = useCallback(() => {
    if (reactFlowInstance) {
      reactFlowInstance.zoomOut({ duration: 300 });
    }
  }, [reactFlowInstance]);

  const handleExport = useCallback((format: 'png' | 'svg') => {
    // Implementation would use html-to-image or similar library
    toast({
      title: language === 'en' ? 'Export' : 'تصدير',
      description: language === 'en' ? `Exporting as ${format.toUpperCase()}...` : `جاري التصدير بصيغة ${format.toUpperCase()}...`,
    });
  }, [language]);

  const handleDeleteNode = useCallback((nodeId: string) => {
    onDeleteItem(nodeId);
    setSelectedNode(null);
  }, [onDeleteItem]);

  const linkedIndicator = selectedNode?.linked_indicator_id
    ? indicators.find(ind => ind.id === selectedNode.linked_indicator_id)
    : null;

  return (
    <div className="h-[calc(100vh-300px)] min-h-[600px] relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDragStop={onNodeDragStop}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        fitView
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        connectionLineStyle={{ 
          stroke: 'hsl(var(--muted-foreground))',
          strokeWidth: 2.5,
        }}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { 
            stroke: 'hsl(var(--muted-foreground))',
            strokeWidth: 2.5,
          },
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            const type = node.data.type;
            switch (type) {
              case 'Goal': return 'hsl(217, 91%, 60%)'; // Blue
              case 'Outcome': return 'hsl(142, 76%, 36%)'; // Green
              case 'Output': return 'hsl(25, 95%, 53%)'; // Orange
              case 'Activity': return 'hsl(var(--muted))'; // Gray
              default: return 'hsl(var(--muted))';
            }
          }}
          maskColor="hsl(var(--background) / 0.8)"
        />
        
        <Panel position="top-left" className="space-y-2">
          <div className="bg-card border rounded-lg p-2 space-y-2 shadow-lg">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Add Node' : 'إضافة عقدة'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onAddItem('Goal')}>
                  {language === 'en' ? 'Goal' : 'هدف'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAddItem('Outcome')}>
                  {language === 'en' ? 'Outcome' : 'نتيجة'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAddItem('Output')}>
                  {language === 'en' ? 'Output' : 'مخرج'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAddItem('Activity')}>
                  {language === 'en' ? 'Activity' : 'نشاط'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleAutoArrange}>
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={handleFitView}>
                <Maximize className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleZoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" onClick={handleZoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Export' : 'تصدير'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleExport('png')}>
                  {language === 'en' ? 'Export as PNG' : 'تصدير بصيغة PNG'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('svg')}>
                  {language === 'en' ? 'Export as SVG' : 'تصدير بصيغة SVG'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {hasUnsavedChanges && (
              <Button size="sm" onClick={handleSavePositions} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Save Positions' : 'حفظ المواضع'}
              </Button>
            )}
          </div>
        </Panel>

        <Panel position="top-right">
          <div className="bg-card border rounded-lg p-3 shadow-lg">
            <div className="text-sm font-semibold mb-2">
              {language === 'en' ? 'Legend' : 'وسيلة الإيضاح'}
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ background: 'hsl(217, 91%, 60%)' }} />
                <span>{language === 'en' ? 'Goal' : 'هدف'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ background: 'hsl(142, 76%, 36%)' }} />
                <span>{language === 'en' ? 'Outcome' : 'نتيجة'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ background: 'hsl(25, 95%, 53%)' }} />
                <span>{language === 'en' ? 'Output' : 'مخرج'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-muted" />
                <span>{language === 'en' ? 'Activity' : 'نشاط'}</span>
              </div>
            </div>
          </div>
        </Panel>
      </ReactFlow>

      {/* Node Details Sheet */}
      <Sheet open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedNode?.name}
            </SheetTitle>
            <SheetDescription>
              <Badge className="mt-2">
                {selectedNode?.type === 'Goal' && (language === 'en' ? 'Goal' : 'هدف')}
                {selectedNode?.type === 'Outcome' && (language === 'en' ? 'Outcome' : 'نتيجة')}
                {selectedNode?.type === 'Output' && (language === 'en' ? 'Output' : 'مخرج')}
                {selectedNode?.type === 'Activity' && (language === 'en' ? 'Activity' : 'نشاط')}
              </Badge>
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            {selectedNode?.description && (
              <div>
                <h4 className="font-semibold mb-2">
                  {language === 'en' ? 'Description' : 'الوصف'}
                </h4>
                <p className="text-sm text-muted-foreground">{selectedNode.description}</p>
              </div>
            )}

            {linkedIndicator && (
              <div>
                <h4 className="font-semibold mb-2">
                  {language === 'en' ? 'Linked Indicator' : 'المؤشر المرتبط'}
                </h4>
                <div className="text-sm">
                  <p className="font-medium">{linkedIndicator.name}</p>
                  <p className="text-muted-foreground">{linkedIndicator.description}</p>
                </div>
              </div>
            )}

            {selectedNode?.means_of_verification && (
              <div>
                <h4 className="font-semibold mb-2">
                  {language === 'en' ? 'Means of Verification' : 'وسائل التحقق'}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedNode.means_of_verification}</p>
              </div>
            )}

            {selectedNode?.assumptions && (
              <div>
                <h4 className="font-semibold mb-2">
                  {language === 'en' ? 'Assumptions' : 'الافتراضات'}
                </h4>
                <p className="text-sm text-muted-foreground">{selectedNode.assumptions}</p>
              </div>
            )}

            <div className="pt-4 space-y-2">
              <Button
                className="w-full"
                onClick={() => selectedNode && onEditItem(selectedNode)}
              >
                <Edit className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Edit Node' : 'تحرير العقدة'}
              </Button>
              <Button
                variant="destructive"
                className="w-full"
                onClick={() => selectedNode && handleDeleteNode(selectedNode.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Delete Node' : 'حذف العقدة'}
              </Button>
            </div>

            <div className="pt-4 text-xs text-muted-foreground">
              <p>
                {language === 'en' ? 'Created: ' : 'تاريخ الإنشاء: '}
                {new Date(selectedNode?.created_at || '').toLocaleDateString()}
              </p>
              <p>
                {language === 'en' ? 'Last updated: ' : 'آخر تحديث: '}
                {new Date(selectedNode?.updated_at || '').toLocaleDateString()}
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
