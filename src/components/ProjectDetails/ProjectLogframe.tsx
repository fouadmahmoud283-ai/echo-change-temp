import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Bot, Eye, Network, Workflow, ChevronRight, ChevronDown, Maximize2, Minimize2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useLogframe, LogframeItem } from '@/hooks/useLogframe';
import { useIndicators } from '@/hooks/useIndicators';
import LogframeForm from './LogframeForm';
import LogframeVisualizer from './LogframeVisualizer';
import InteractiveLogframeVisualizer from './InteractiveLogframeVisualizer';
import { toast } from '@/hooks/use-toast';

interface ProjectLogframeProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

export default function ProjectLogframe({ project }: ProjectLogframeProps) {
  const { language } = useLanguage();
  const { 
    logframeItems, 
    isLoading, 
    createLogframeItem, 
    updateLogframeItem, 
    deleteLogframeItemCascade,
    getHierarchy 
  } = useLogframe(project.id);
  
  const { indicators } = useIndicators(project.id);
  const [selectedItem, setSelectedItem] = useState<LogframeItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'table' | 'visualizer'>('tree');
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Load expanded state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`logframe-expanded-${project.id}`);
    if (saved) {
      try {
        setExpandedNodes(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error('Failed to parse expanded nodes', e);
      }
    } else {
      // Default: expand all Goals
      const goalIds = logframeItems.filter(item => item.type === 'Goal').map(item => item.id);
      setExpandedNodes(new Set(goalIds));
    }
  }, [project.id, logframeItems]);

  // Save expanded state to localStorage
  useEffect(() => {
    localStorage.setItem(`logframe-expanded-${project.id}`, JSON.stringify(Array.from(expandedNodes)));
  }, [expandedNodes, project.id]);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    const allIds = logframeItems.map(item => item.id);
    setExpandedNodes(new Set(allIds));
  };

  const collapseAll = () => {
    setExpandedNodes(new Set());
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Goal':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'Outcome':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Output':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Activity':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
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

  const handleAdd = (type?: string) => {
    setSelectedItem(type ? { type } as any : null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: LogframeItem) => {
    setSelectedItem(item);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = async (item: LogframeItem) => {
    if (window.confirm(
      language === 'en' 
        ? `Are you sure you want to delete "${item.name}" and all its children?`
        : `هل أنت متأكد من أنك تريد حذف "${item.name}" وجميع العناصر الفرعية؟`
    )) {
      try {
        await deleteLogframeItemCascade.mutateAsync(item.id);
      } catch (error) {
        console.error('Failed to delete logframe item:', error);
      }
    }
  };

  const handleSave = async (data: any) => {
    try {
      if (isEditing && selectedItem) {
        await updateLogframeItem.mutateAsync({ id: selectedItem.id, ...data });
      } else {
        await createLogframeItem.mutateAsync(data);
      }
      setIsDialogOpen(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Failed to save logframe item:', error);
    }
  };

  const getLinkedIndicator = (indicatorId?: string) => {
    return indicators.find(ind => ind.id === indicatorId);
  };

  const renderTreeNode = (item: LogframeItem & { children?: any[] }, depth: number = 0) => {
    const children = item.children || [];
    const linkedIndicator = getLinkedIndicator(item.linked_indicator_id);
    const isExpanded = expandedNodes.has(item.id);
    const hasChildren = children.length > 0;
    const isRTL = language === 'ar';
    
    return (
      <div 
        key={item.id} 
        className={`${depth > 0 ? (isRTL ? 'mr-8' : 'ml-8') : ''} mb-3 relative`}
        style={{
          borderLeft: depth > 0 && !isRTL ? '2px solid hsl(var(--muted))' : undefined,
          borderRight: depth > 0 && isRTL ? '2px solid hsl(var(--muted))' : undefined,
          paddingLeft: depth > 0 && !isRTL ? '1rem' : undefined,
          paddingRight: depth > 0 && isRTL ? '1rem' : undefined,
        }}
      >
        <Collapsible open={isExpanded} onOpenChange={() => hasChildren && toggleNode(item.id)}>
          <Card className="transition-all hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  {hasChildren && (
                    <CollapsibleTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0 shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNode(item.id);
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  )}
                  {!hasChildren && <div className="w-8 shrink-0" />}
                  
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={getTypeColor(item.type)}>
                        {getTypeLabel(item.type)}
                      </Badge>
                      <h3 className="text-base font-semibold break-words">{item.name}</h3>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground break-words">{item.description}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleDelete(item)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm mb-2">
                    {language === 'en' ? 'Linked Indicator' : 'المؤشر المرتبط'}
                  </h4>
                  {linkedIndicator ? (
                    <div className="text-sm">
                      <Badge variant="outline">{linkedIndicator.name}</Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' ? 'No indicator linked' : 'لا يوجد مؤشر مرتبط'}
                    </p>
                  )}
                </div>
                {item.assumptions && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      {language === 'en' ? 'Assumptions & Risks' : 'الافتراضات والمخاطر'}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {item.assumptions}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          {hasChildren && (
            <CollapsibleContent className="mt-3 animate-accordion-down data-[state=closed]:animate-accordion-up">
              {children.map(child => renderTreeNode(child, depth + 1))}
            </CollapsibleContent>
          )}
        </Collapsible>
      </div>
    );
  };

  const hierarchyData = getHierarchy();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">
            {language === 'en' ? 'Loading logframe...' : 'جاري تحميل الإطار المنطقي...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            {language === 'en' ? 'Logical Framework / Theory of Change' : 'الإطار المنطقي / نظرية التغيير'}
          </h2>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Visual representation of project logic and causal relationships'
              : 'التمثيل البصري لمنطق المشروع والعلاقات السببية'
            }
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant={viewMode === 'tree' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('tree')}
                >
                  <Network className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'Tree View' : 'عرض الشجرة'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant={viewMode === 'table' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'Table View' : 'عرض الجدول'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant={viewMode === 'visualizer' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('visualizer')}
                >
                  <Workflow className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'TOC Visualizer' : 'مصور نظرية التغيير'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <Button variant="outline" size="sm" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Suggestions' : 'اقتراحات الذكاء الاصطناعي'}
          </Button>
          <Button onClick={() => handleAdd()}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Item' : 'إضافة عنصر'}
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Goal', 'Outcome', 'Output', 'Activity'].map(type => {
          const count = logframeItems.filter(item => item.type === type).length;
          return (
            <Card key={type}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{getTypeLabel(type)}</p>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                  <Badge className={getTypeColor(type)}>
                    {getTypeLabel(type)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Logframe Visualization */}
      {logframeItems.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Network className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {language === 'en' ? 'No logframe items yet' : 'لا توجد عناصر إطار منطقي بعد'}
                </h3>
                <p className="text-muted-foreground">
                  {language === 'en' 
                    ? 'Start building your Theory of Change by adding your first logframe item.'
                    : 'ابدأ ببناء نظرية التغيير الخاصة بك عن طريق إضافة أول عنصر في الإطار المنطقي.'
                  }
                </p>
              </div>
              <Button onClick={() => handleAdd()}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Add First Item' : 'إضافة العنصر الأول'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'visualizer' ? (
        <InteractiveLogframeVisualizer 
          logframeItems={logframeItems}
          indicators={indicators}
          onUpdateItem={(id, updates) => updateLogframeItem.mutate({ id, ...updates })}
          onDeleteItem={(id) => deleteLogframeItemCascade.mutate(id)}
          onAddItem={(type) => handleAdd(type)}
          onEditItem={(item) => handleEdit(item)}
        />
      ) : viewMode === 'tree' ? (
        <div className="space-y-4">
          <div className="flex justify-end gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={expandAll}>
              <Maximize2 className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Expand All' : 'توسيع الكل'}
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll}>
              <Minimize2 className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Collapse All' : 'طي الكل'}
            </Button>
          </div>
          {hierarchyData.map(item => renderTreeNode(item))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Logframe Matrix' : 'مصفوفة الإطار المنطقي'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Type' : 'النوع'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Name & Description' : 'الاسم والوصف'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Indicator' : 'المؤشر'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Assumptions' : 'الافتراضات'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Actions' : 'الإجراءات'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logframeItems.map(item => {
                    const linkedIndicator = getLinkedIndicator(item.linked_indicator_id);
                    return (
                      <tr key={item.id}>
                        <td className="border border-gray-300 p-3">
                          <Badge className={getTypeColor(item.type)}>
                            {getTypeLabel(item.type)}
                          </Badge>
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="font-medium">{item.name}</div>
                          {item.description && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {item.description}
                            </div>
                          )}
                        </td>
                        <td className="border border-gray-300 p-3">
                          {linkedIndicator ? (
                            <Badge variant="outline">{linkedIndicator.name}</Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              {language === 'en' ? 'No indicator' : 'لا يوجد مؤشر'}
                            </span>
                          )}
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="text-sm whitespace-pre-wrap">
                            {item.assumptions || '-'}
                          </div>
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleDelete(item)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Suggestions Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              {language === 'en' ? 'Theory of Change AI Assistant' : 'مساعد نظرية التغيير بالذكاء الاصطناعي'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Get AI-powered suggestions for your Theory of Change based on best practices and similar projects.'
                : 'احصل على اقتراحات مدعومة بالذكاء الاصطناعي لنظرية التغيير الخاصة بك بناءً على أفضل الممارسات والمشاريع المماثلة.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Suggested Improvements' : 'التحسينات المقترحة'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 border rounded bg-blue-50 dark:bg-blue-950">
                  <div className="font-medium">
                    {language === 'en' ? 'Consider adding more outcome indicators' : 'فكر في إضافة المزيد من مؤشرات النتائج'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? 'Link your outcomes to specific indicators for better impact measurement.'
                      : 'اربط النتائج بمؤشرات محددة لقياس التأثير بشكل أفضل.'
                    }
                  </div>
                  <Button size="sm" className="mt-2" disabled>
                    {language === 'en' ? 'Apply Suggestion' : 'تطبيق الاقتراح'}
                  </Button>
                </div>
                <div className="p-3 border rounded bg-green-50 dark:bg-green-950">
                  <div className="font-medium">
                    {language === 'en' ? 'Strengthen assumptions documentation' : 'تعزيز توثيق الافتراضات'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? 'Document key assumptions and risks for each logframe level.'
                      : 'وثق الافتراضات والمخاطر الرئيسية لكل مستوى في الإطار المنطقي.'
                    }
                  </div>
                  <Button size="sm" className="mt-2" disabled>
                    {language === 'en' ? 'Apply Suggestion' : 'تطبيق الاقتراح'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <LogframeForm
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        item={selectedItem}
        onSave={handleSave}
        isLoading={createLogframeItem.isPending || updateLogframeItem.isPending}
        projectId={project.id}
        availableParents={logframeItems}
      />
    </div>
  );
}