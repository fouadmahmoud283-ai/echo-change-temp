import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Bot, Eye, Network } from 'lucide-react';
import { DemoProject } from '@/data/demoProjects';

interface ProjectLogframeProps {
  project: DemoProject;
}

interface LogframeNode {
  id: string;
  level: 'goal' | 'outcome' | 'output' | 'activity';
  title: string;
  description: string;
  indicators: string[];
  assumptions: string[];
  parentId?: string;
  children: string[];
}

// Demo logframe data
const demoLogframe: LogframeNode[] = [
  {
    id: '1',
    level: 'goal',
    title: 'Improved Quality of Life for Communities',
    description: 'Enhance overall well-being and development opportunities for target communities through sustainable interventions.',
    indicators: ['Community Development Index', 'Quality of Life Score'],
    assumptions: ['Political stability maintained', 'Community engagement remains high'],
    children: ['2', '3']
  },
  {
    id: '2',
    level: 'outcome',
    title: 'Enhanced Educational Outcomes',
    description: 'Improved literacy rates and educational achievement among target population.',
    indicators: ['Literacy improvement rate: 85%', 'School completion rate: 90%'],
    assumptions: ['Teachers remain committed', 'Infrastructure is maintained'],
    parentId: '1',
    children: ['4', '5']
  },
  {
    id: '3',
    level: 'outcome',
    title: 'Increased Economic Opportunities',
    description: 'Enhanced livelihood opportunities and income generation for beneficiaries.',
    indicators: ['Income increase: 30%', 'Employment rate: 75%'],
    assumptions: ['Market conditions remain stable', 'Skills training is effective'],
    parentId: '1',
    children: ['6']
  },
  {
    id: '4',
    level: 'output',
    title: 'Students Trained',
    description: '1,500 primary school students receive quality education.',
    indicators: ['Number of students enrolled: 1,500', 'Attendance rate: >85%'],
    assumptions: ['Students have access to transportation', 'Learning materials available'],
    parentId: '2',
    children: ['7', '8']
  },
  {
    id: '5',
    level: 'output',
    title: 'Teachers Capacity Built',
    description: '50 teachers trained in modern pedagogical methods.',
    indicators: ['Teachers trained: 50', 'Training completion rate: 100%'],
    assumptions: ['Teachers are motivated to learn', 'Training materials are adequate'],
    parentId: '2',
    children: ['9']
  },
  {
    id: '6',
    level: 'output',
    title: 'Women Entrepreneurs Supported',
    description: '350 women receive business training and microfinance support.',
    indicators: ['Women trained: 350', 'Business success rate: 70%'],
    assumptions: ['Market demand exists', 'Access to credit maintained'],
    parentId: '3',
    children: ['10']
  },
  {
    id: '7',
    level: 'activity',
    title: 'Conduct Enrollment Campaigns',
    description: 'Organize community outreach for student enrollment.',
    indicators: ['Campaigns conducted: 12', 'Reach: 5,000 families'],
    assumptions: ['Community leaders support initiative'],
    parentId: '4',
    children: []
  },
  {
    id: '8',
    level: 'activity',
    title: 'Provide Learning Materials',
    description: 'Distribute textbooks and educational resources.',
    indicators: ['Materials distributed: 3,000 sets', 'Distribution rate: 100%'],
    assumptions: ['Supply chain functioning', 'Materials are culturally appropriate'],
    parentId: '4',
    children: []
  },
  {
    id: '9',
    level: 'activity',
    title: 'Deliver Teacher Training',
    description: 'Conduct intensive training workshops for educators.',
    indicators: ['Training sessions: 20', 'Participant satisfaction: >90%'],
    assumptions: ['Trainers are available', 'Venue access secured'],
    parentId: '5',
    children: []
  },
  {
    id: '10',
    level: 'activity',
    title: 'Provide Microfinance Support',
    description: 'Establish microfinance programs for women entrepreneurs.',
    indicators: ['Loans disbursed: 350', 'Repayment rate: >95%'],
    assumptions: ['Financial institution partnership maintained'],
    parentId: '6',
    children: []
  }
];

export default function ProjectLogframe({ project }: ProjectLogframeProps) {
  const { language } = useLanguage();
  const [logframe, setLogframe] = useState<LogframeNode[]>(demoLogframe);
  const [selectedNode, setSelectedNode] = useState<LogframeNode | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'table'>('tree');
  const [showAIDialog, setShowAIDialog] = useState(false);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'goal':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'outcome':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'output':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'activity':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getLevelLabel = (level: string) => {
    if (language === 'en') {
      return level.charAt(0).toUpperCase() + level.slice(1);
    }
    switch (level) {
      case 'goal': return 'الهدف';
      case 'outcome': return 'النتيجة';
      case 'output': return 'المخرج';
      case 'activity': return 'النشاط';
      default: return level;
    }
  };

  const handleAdd = (parentId?: string) => {
    setSelectedNode(null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (node: LogframeNode) => {
    setSelectedNode(node);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setLogframe(prev => prev.filter(node => node.id !== id));
  };

  const renderTreeNode = (node: LogframeNode, depth: number = 0) => {
    const children = logframe.filter(n => n.parentId === node.id);
    
    return (
      <div key={node.id} className={`${depth > 0 ? 'ml-8' : ''} mb-4`}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className={getLevelColor(node.level)}>
                    {getLevelLabel(node.level)}
                  </Badge>
                  <h3 className="text-lg font-semibold">{node.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{node.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(node)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDelete(node.id)}
                  className="text-red-600 hover:text-red-700"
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
                  {language === 'en' ? 'Indicators' : 'المؤشرات'}
                </h4>
                <ul className="space-y-1">
                  {node.indicators.map((indicator, index) => (
                    <li key={index} className="text-sm text-muted-foreground">
                      • {indicator}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-2">
                  {language === 'en' ? 'Assumptions' : 'الافتراضات'}
                </h4>
                <ul className="space-y-1">
                  {node.assumptions.map((assumption, index) => (
                    <li key={index} className="text-sm text-muted-foreground">
                      • {assumption}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {children.length > 0 && (
              <div className="mt-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleAdd(node.id)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Add Child Node' : 'إضافة عقدة فرعية'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        
        {children.length > 0 && (
          <div className="mt-4">
            {children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootNodes = logframe.filter(node => !node.parentId);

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
        <div className="flex gap-2">
          <Button 
            variant={viewMode === 'tree' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('tree')}
          >
            <Network className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Tree View' : 'عرض الشجرة'}
          </Button>
          <Button 
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <Eye className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Table View' : 'عرض الجدول'}
          </Button>
          <Button variant="outline" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Suggestions' : 'اقتراحات الذكاء الاصطناعي'}
          </Button>
          <Button onClick={() => handleAdd()}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Node' : 'إضافة عقدة'}
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['goal', 'outcome', 'output', 'activity'].map(level => {
          const count = logframe.filter(node => node.level === level).length;
          return (
            <Card key={level}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{getLevelLabel(level)}</p>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                  <Badge className={getLevelColor(level)}>
                    {getLevelLabel(level)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Logframe Visualization */}
      {viewMode === 'tree' ? (
        <div className="space-y-4">
          {rootNodes.map(node => renderTreeNode(node))}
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
                      {language === 'en' ? 'Level' : 'المستوى'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Description' : 'الوصف'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Indicators' : 'المؤشرات'}
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      {language === 'en' ? 'Assumptions' : 'الافتراضات'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logframe.map(node => (
                    <tr key={node.id}>
                      <td className="border border-gray-300 p-3">
                        <Badge className={getLevelColor(node.level)}>
                          {getLevelLabel(node.level)}
                        </Badge>
                      </td>
                      <td className="border border-gray-300 p-3">
                        <div className="font-medium">{node.title}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {node.description}
                        </div>
                      </td>
                      <td className="border border-gray-300 p-3">
                        <ul className="space-y-1">
                          {node.indicators.map((indicator, index) => (
                            <li key={index} className="text-sm">• {indicator}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="border border-gray-300 p-3">
                        <ul className="space-y-1">
                          {node.assumptions.map((assumption, index) => (
                            <li key={index} className="text-sm">• {assumption}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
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
                    {language === 'en' ? 'Consider adding gender-specific outcomes' : 'فكر في إضافة نتائج خاصة بالجنس'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? 'Based on your project focus, adding gender-disaggregated indicators could strengthen your impact measurement.'
                      : 'بناءً على تركيز مشروعك، يمكن أن تؤدي إضافة مؤشرات مفصلة حسب الجنس إلى تعزيز قياس التأثير.'
                    }
                  </div>
                  <Button size="sm" className="mt-2">
                    {language === 'en' ? 'Apply Suggestion' : 'تطبيق الاقتراح'}
                  </Button>
                </div>
                <div className="p-3 border rounded bg-green-50 dark:bg-green-950">
                  <div className="font-medium">
                    {language === 'en' ? 'Strengthen risk assumptions' : 'تعزيز افتراضات المخاطر'}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {language === 'en' 
                      ? 'Consider adding more specific assumptions about external factors that could affect project success.'
                      : 'فكر في إضافة افتراضات أكثر تحديداً حول العوامل الخارجية التي يمكن أن تؤثر على نجاح المشروع.'
                    }
                  </div>
                  <Button size="sm" className="mt-2">
                    {language === 'en' ? 'Apply Suggestion' : 'تطبيق الاقتراح'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShowAIDialog(false)}>
              {language === 'en' ? 'Close' : 'إغلاق'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Node Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isEditing 
                ? (language === 'en' ? 'Edit Node' : 'تعديل العقدة')
                : (language === 'en' ? 'Add New Node' : 'إضافة عقدة جديدة')
              }
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Define the details for this logframe element.'
                : 'حدد تفاصيل عنصر الإطار المنطقي هذا.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="level" className="text-right">
                {language === 'en' ? 'Level' : 'المستوى'}
              </Label>
              <select 
                id="level" 
                className="col-span-3 p-2 border rounded"
                defaultValue={selectedNode?.level || 'activity'}
              >
                <option value="goal">{getLevelLabel('goal')}</option>
                <option value="outcome">{getLevelLabel('outcome')}</option>
                <option value="output">{getLevelLabel('output')}</option>
                <option value="activity">{getLevelLabel('activity')}</option>
              </select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                {language === 'en' ? 'Title' : 'العنوان'}
              </Label>
              <Input
                id="title"
                defaultValue={selectedNode?.title || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Enter node title' : 'أدخل عنوان العقدة'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                {language === 'en' ? 'Description' : 'الوصف'}
              </Label>
              <Textarea
                id="description"
                defaultValue={selectedNode?.description || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Describe this element' : 'وصف هذا العنصر'}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Save' : 'حفظ'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}