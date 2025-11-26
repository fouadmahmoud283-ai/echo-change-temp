import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Bot, Eye, Network, Maximize2, Minimize2, Edit, Trash2, Download, FileSpreadsheet, FileText, Sparkles, Upload } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useLogframe, LogframeItem } from '@/hooks/useLogframe';
import { useIndicators } from '@/hooks/useIndicators';
import LogframeForm from './LogframeForm';
import D3LogframeTree from './D3LogframeTree';
import LogframeAccordionCard from './LogframeAccordionCard';
import BulkUploadLogframeDialog from './BulkUploadLogframeDialog';
import { toast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface ProjectLogframeProps {
  project: {
    id: string;
    name: string;
    [key: string]: any;
  };
}

export default function ProjectLogframe({ project }: ProjectLogframeProps) {
  const { language } = useLanguage();
  const queryClient = useQueryClient();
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
  const [viewMode, setViewMode] = useState<'tree' | 'table' | 'd3tree'>('tree');
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);

  // Load expanded state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`logframe-expanded-${project.id}`);
    if (saved) {
      try {
        setExpandedNodes(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error('Failed to parse expanded nodes', e);
      }
    } else if (logframeItems.length > 0) {
      // Default: expand all Goals (only on first load)
      const goalIds = logframeItems.filter(item => item.type === 'Goal').map(item => item.id);
      if (goalIds.length > 0) {
        setExpandedNodes(new Set(goalIds));
      }
    }
    // Only run on project.id change, not on logframeItems change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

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

  const getChildType = (parentType: string): string | null => {
    switch (parentType) {
      case 'Goal': return 'Outcome';
      case 'Outcome': return 'Output';
      case 'Output': return 'Activity';
      default: return null;
    }
  };

  const handleAddChild = (parentItem: LogframeItem) => {
    const childType = getChildType(parentItem.type);
    if (childType) {
      setSelectedItem({ 
        type: childType, 
        parent_id: parentItem.id,
        project_id: project.id 
      } as any);
      setIsEditing(false);
      setIsDialogOpen(true);
    }
  };

  const handleBulkUpload = async (items: any[]) => {
    try {
      // Phase 1: Create all items without parent_id
      const itemsMap = new Map<string, string>(); // name -> id
      
      for (const item of items) {
        const { data, error } = await supabase
          .from('logframe')
          .insert({
            project_id: project.id,
            type: item.type,
            name: item.name,
            description: item.description,
            assumptions: item.assumptions,
            means_of_verification: item.meansOfVerification
          })
          .select()
          .single();

        if (error) throw error;
        itemsMap.set(item.name, data.id);
      }

      // Phase 2: Update items with parent_id
      for (const item of items) {
        if (item.parent_name) {
          const parentId = itemsMap.get(item.parent_name);
          if (parentId) {
            const itemId = itemsMap.get(item.name);
            if (itemId) {
              const { error } = await supabase
                .from('logframe')
                .update({ parent_id: parentId })
                .eq('id', itemId);

              if (error) throw error;
            }
          }
        }
      }

      // Refresh logframe
      queryClient.invalidateQueries({ queryKey: ['logframe', project.id] });

      toast({
        title: language === 'en' ? 'Upload successful' : 'نجح التحميل',
        description: language === 'en' 
          ? `Successfully uploaded ${items.length} logframe items` 
          : `تم تحميل ${items.length} عنصر إطار منطقي بنجاح`
      });
    } catch (error) {
      console.error('Failed to upload logframe items:', error);
      throw error;
    }
  };

  const handleExportMatrix = async (format: 'pdf' | 'excel') => {
    if (format === 'excel') {
      exportToExcel();
    } else {
      exportToPDF();
    }
  };

  const exportToExcel = () => {
    // Prepare data structure for Excel
    const data: any[] = [];
    
    // Add header row
    data.push([
      language === 'en' ? 'Level' : 'المستوى',
      language === 'en' ? 'Intervention Logic' : 'المنطق التدخلي',
      language === 'en' ? 'Description' : 'الوصف',
      language === 'en' ? 'Indicators' : 'المؤشرات',
      language === 'en' ? 'Means of Verification' : 'وسائل التحقق',
      language === 'en' ? 'Assumptions' : 'الافتراضات'
    ]);

    // Add empty row for spacing
    data.push([]);

    // Recursive function to add items hierarchically
    const addItemToData = (item: any, level: number = 0) => {
      const indent = '  '.repeat(level);
      const indicator = getLinkedIndicator(item.linked_indicator_id);
      
      data.push([
        getTypeLabel(item.type),
        indent + item.name,
        item.description || '',
        indicator?.name || '',
        item.means_of_verification || '',
        item.assumptions || ''
      ]);

      // Add children recursively
      if (item.children && item.children.length > 0) {
        item.children.forEach((child: any) => addItemToData(child, level + 1));
      }
    };

    // Add all hierarchy items
    hierarchyData.forEach((goal: any) => {
      addItemToData(goal, 0);
    });

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(data);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 12 },  // Level
      { wch: 35 },  // Intervention Logic
      { wch: 40 },  // Description
      { wch: 25 },  // Indicators
      { wch: 30 },  // Means of Verification
      { wch: 30 }   // Assumptions
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Logframe Matrix');

    // Add project info sheet
    const projectInfo = [
      [language === 'en' ? 'Project Name' : 'اسم المشروع', project.name],
      [language === 'en' ? 'Export Date' : 'تاريخ التصدير', new Date().toLocaleString()],
      [],
      [language === 'en' ? 'Summary' : 'ملخص'],
      [language === 'en' ? 'Goals' : 'الأهداف', logframeItems.filter(i => i.type === 'Goal').length],
      [language === 'en' ? 'Outcomes' : 'النتائج', logframeItems.filter(i => i.type === 'Outcome').length],
      [language === 'en' ? 'Outputs' : 'المخرجات', logframeItems.filter(i => i.type === 'Output').length],
      [language === 'en' ? 'Activities' : 'الأنشطة', logframeItems.filter(i => i.type === 'Activity').length]
    ];

    const infoWs = XLSX.utils.aoa_to_sheet(projectInfo);
    infoWs['!cols'] = [{ wch: 25 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, infoWs, 'Project Info');

    // Export file
    XLSX.writeFile(wb, `${project.name}_Logframe_Matrix_${Date.now()}.xlsx`);
    
    toast({
      title: language === 'en' ? 'Export Successful' : 'تم التصدير بنجاح',
      description: language === 'en' 
        ? 'Logframe matrix has been exported to Excel' 
        : 'تم تصدير مصفوفة الإطار المنطقي إلى Excel'
    });
  };

  const exportToPDF = async () => {
    toast({
      title: language === 'en' ? 'Generating PDF...' : 'جاري إنشاء PDF...',
      description: language === 'en' ? 'Please wait' : 'يرجى الانتظار'
    });

    try {
      // Find the table element
      const tableElement = document.querySelector('.logframe-matrix-table') as HTMLElement;
      
      if (!tableElement) {
        throw new Error('Table not found');
      }

      // Temporarily remove the actions column for cleaner PDF
      const actionCells = tableElement.querySelectorAll('td:last-child, th:last-child');
      actionCells.forEach(cell => {
        (cell as HTMLElement).style.display = 'none';
      });

      // Convert table to canvas
      const canvas = await html2canvas(tableElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Restore action cells
      actionCells.forEach(cell => {
        (cell as HTMLElement).style.display = '';
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Add title
      pdf.setFontSize(16);
      pdf.text(
        `${project.name} - ${language === 'en' ? 'Logframe Matrix' : 'مصفوفة الإطار المنطقي'}`,
        10,
        10
      );

      // Calculate image dimensions
      const imgWidth = 277; // A4 landscape width minus margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 20;

      // Add image to PDF (with pagination if needed)
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= 180; // A4 landscape height minus margins

      // Add more pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 20;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= 180;
      }

      // Add footer
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(10);
        pdf.text(
          `${language === 'en' ? 'Page' : 'صفحة'} ${i} ${language === 'en' ? 'of' : 'من'} ${pageCount}`,
          pdf.internal.pageSize.getWidth() / 2,
          pdf.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Save PDF
      pdf.save(`${project.name}_Logframe_Matrix_${Date.now()}.pdf`);

      toast({
        title: language === 'en' ? 'Export Successful' : 'تم التصدير بنجاح',
        description: language === 'en' 
          ? 'Logframe matrix has been exported to PDF' 
          : 'تم تصدير مصفوفة الإطار المنطقي إلى PDF'
      });

    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: language === 'en' ? 'Export Failed' : 'فشل التصدير',
        description: language === 'en' 
          ? 'Failed to export PDF. Please try again.' 
          : 'فشل تصدير PDF. يرجى المحاولة مرة أخرى.',
        variant: 'destructive'
      });
    }
  };

  const renderTreeNode = (item: LogframeItem & { children?: any[] }, depth: number = 0) => {
    const children = item.children || [];
    const linkedIndicator = getLinkedIndicator(item.linked_indicator_id);
    const isExpanded = expandedNodes.has(item.id);
    
    return (
      <LogframeAccordionCard
        key={item.id}
        item={item}
        depth={depth}
        isExpanded={isExpanded}
        onToggle={() => toggleNode(item.id)}
        onEdit={() => handleEdit(item)}
        onDelete={() => handleDelete(item)}
        onAddChild={() => handleAddChild(item)}
        linkedIndicatorName={linkedIndicator?.name}
        renderChildren={() => (
          <div className="space-y-0">
            {children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      />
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
                  variant={viewMode === 'd3tree' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('d3tree')}
                >
                  <Sparkles className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{language === 'en' ? 'Professional Tree View' : 'عرض الشجرة الاحترافي'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <Button variant="outline" size="sm" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Suggestions' : 'اقتراحات الذكاء الاصطناعي'}
          </Button>
          <Button variant="outline" onClick={() => setBulkUploadOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Bulk Upload' : 'تحميل بالجملة'}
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
      ) : viewMode === 'd3tree' ? (
        <D3LogframeTree 
          logframeItems={logframeItems}
          indicators={indicators as any}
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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{language === 'en' ? 'Logframe Matrix' : 'مصفوفة الإطار المنطقي'}</CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Export' : 'تصدير'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleExportMatrix('pdf')}>
                  <FileText className="h-4 w-4 mr-2 text-red-600" />
                  {language === 'en' ? 'Export as PDF' : 'تصدير كـ PDF'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExportMatrix('excel')}>
                  <FileSpreadsheet className="h-4 w-4 mr-2 text-green-600" />
                  {language === 'en' ? 'Export as Excel' : 'تصدير كـ Excel'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="logframe-matrix-table w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Intervention Logic' : 'المنطق التدخلي'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Indicators' : 'المؤشرات'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Means of Verification' : 'وسائل التحقق'}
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
                  {/* Render hierarchically: Goal -> Outcome -> Output -> Activity */}
                  {hierarchyData.map(goal => (
                    <>
                      {/* Goal Row */}
                      <tr key={goal.id} className="bg-purple-50 dark:bg-purple-950/20">
                        <td className="border border-gray-300 p-3">
                          <div className="flex items-start gap-2">
                            <Badge className={getTypeColor(goal.type)}>
                              {getTypeLabel(goal.type)}
                            </Badge>
                            <div>
                              <div className="font-medium">{goal.name}</div>
                              {goal.description && (
                                <div className="text-sm text-muted-foreground mt-1">
                                  {goal.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="border border-gray-300 p-3">
                          {getLinkedIndicator(goal.linked_indicator_id) ? (
                            <Badge variant="outline">{getLinkedIndicator(goal.linked_indicator_id)?.name}</Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="text-sm whitespace-pre-wrap">
                            {goal.means_of_verification || '-'}
                          </div>
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="text-sm whitespace-pre-wrap">
                            {goal.assumptions || '-'}
                          </div>
                        </td>
                        <td className="border border-gray-300 p-3">
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(goal)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleDelete(goal)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>

                      {/* Outcomes under this Goal */}
                      {goal.children?.map((outcome: any) => (
                        <>
                          <tr key={outcome.id} className="bg-blue-50 dark:bg-blue-950/20">
                            <td className="border border-gray-300 p-3">
                              <div className="flex items-start gap-2 pl-8">
                                <Badge className={getTypeColor(outcome.type)}>
                                  {getTypeLabel(outcome.type)}
                                </Badge>
                                <div>
                                  <div className="font-medium">{outcome.name}</div>
                                  {outcome.description && (
                                    <div className="text-sm text-muted-foreground mt-1">
                                      {outcome.description}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="border border-gray-300 p-3">
                              {getLinkedIndicator(outcome.linked_indicator_id) ? (
                                <Badge variant="outline">{getLinkedIndicator(outcome.linked_indicator_id)?.name}</Badge>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </td>
                            <td className="border border-gray-300 p-3">
                              <div className="text-sm whitespace-pre-wrap">
                                {outcome.means_of_verification || '-'}
                              </div>
                            </td>
                            <td className="border border-gray-300 p-3">
                              <div className="text-sm whitespace-pre-wrap">
                                {outcome.assumptions || '-'}
                              </div>
                            </td>
                            <td className="border border-gray-300 p-3">
                              <div className="flex gap-1">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(outcome)}>
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleDelete(outcome)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </td>
                          </tr>

                          {/* Outputs under this Outcome */}
                          {outcome.children?.map((output: any) => (
                            <>
                              <tr key={output.id} className="bg-green-50 dark:bg-green-950/20">
                                <td className="border border-gray-300 p-3">
                                  <div className="flex items-start gap-2 pl-16">
                                    <Badge className={getTypeColor(output.type)}>
                                      {getTypeLabel(output.type)}
                                    </Badge>
                                    <div>
                                      <div className="font-medium">{output.name}</div>
                                      {output.description && (
                                        <div className="text-sm text-muted-foreground mt-1">
                                          {output.description}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="border border-gray-300 p-3">
                                  {getLinkedIndicator(output.linked_indicator_id) ? (
                                    <Badge variant="outline">{getLinkedIndicator(output.linked_indicator_id)?.name}</Badge>
                                  ) : (
                                    <span className="text-sm text-muted-foreground">-</span>
                                  )}
                                </td>
                                <td className="border border-gray-300 p-3">
                                  <div className="text-sm whitespace-pre-wrap">
                                    {output.means_of_verification || '-'}
                                  </div>
                                </td>
                                <td className="border border-gray-300 p-3">
                                  <div className="text-sm whitespace-pre-wrap">
                                    {output.assumptions || '-'}
                                  </div>
                                </td>
                                <td className="border border-gray-300 p-3">
                                  <div className="flex gap-1">
                                    <Button variant="outline" size="sm" onClick={() => handleEdit(output)}>
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={() => handleDelete(output)}
                                      className="text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>

                              {/* Activities under this Output */}
                              {output.children?.map((activity: any) => (
                                <tr key={activity.id} className="bg-orange-50 dark:bg-orange-950/20">
                                  <td className="border border-gray-300 p-3">
                                    <div className="flex items-start gap-2 pl-24">
                                      <Badge className={getTypeColor(activity.type)}>
                                        {getTypeLabel(activity.type)}
                                      </Badge>
                                      <div>
                                        <div className="font-medium">{activity.name}</div>
                                        {activity.description && (
                                          <div className="text-sm text-muted-foreground mt-1">
                                            {activity.description}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="border border-gray-300 p-3">
                                    {getLinkedIndicator(activity.linked_indicator_id) ? (
                                      <Badge variant="outline">{getLinkedIndicator(activity.linked_indicator_id)?.name}</Badge>
                                    ) : (
                                      <span className="text-sm text-muted-foreground">-</span>
                                    )}
                                  </td>
                                  <td className="border border-gray-300 p-3">
                                    <div className="text-sm whitespace-pre-wrap">
                                      {activity.means_of_verification || '-'}
                                    </div>
                                  </td>
                                  <td className="border border-gray-300 p-3">
                                    <div className="text-sm whitespace-pre-wrap">
                                      {activity.assumptions || '-'}
                                    </div>
                                  </td>
                                  <td className="border border-gray-300 p-3">
                                    <div className="flex gap-1">
                                      <Button variant="outline" size="sm" onClick={() => handleEdit(activity)}>
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => handleDelete(activity)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </>
                          ))}
                        </>
                      ))}
                    </>
                  ))}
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

      <BulkUploadLogframeDialog
        projectId={project.id}
        open={bulkUploadOpen}
        onOpenChange={setBulkUploadOpen}
        onUpload={handleBulkUpload}
      />
    </div>
  );
}