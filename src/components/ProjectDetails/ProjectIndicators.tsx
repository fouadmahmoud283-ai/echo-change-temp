import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Plus, Edit, Trash2, Target, TrendingUp, Bot, Search } from 'lucide-react';
import { DemoProject } from '@/data/demoProjects';

interface ProjectIndicatorsProps {
  project: DemoProject;
}

interface Indicator {
  id: string;
  name: string;
  type: 'numeric' | 'percentage' | 'qualitative';
  category: 'output' | 'outcome' | 'impact';
  target: string;
  actual: string;
  unit: string;
  source: 'SDG' | 'IRIS+' | 'ESG' | 'Custom';
  sourceCode: string;
  frequency: 'monthly' | 'quarterly' | 'annually';
  lastUpdated: string;
}

// Demo indicators data
const demoIndicators: Indicator[] = [
  {
    id: '1',
    name: 'Number of students enrolled',
    type: 'numeric',
    category: 'output',
    target: '1500',
    actual: '1342',
    unit: 'students',
    source: 'SDG',
    sourceCode: '4.1.1',
    frequency: 'monthly',
    lastUpdated: '2024-01-15'
  },
  {
    id: '2',
    name: 'Literacy improvement rate',
    type: 'percentage',
    category: 'outcome',
    target: '85%',
    actual: '78%',
    unit: '%',
    source: 'SDG',
    sourceCode: '4.6.1',
    frequency: 'quarterly',
    lastUpdated: '2024-01-10'
  },
  {
    id: '3',
    name: 'Women entrepreneurs trained',
    type: 'numeric',
    category: 'output',
    target: '350',
    actual: '298',
    unit: 'women',
    source: 'IRIS+',
    sourceCode: 'PI7654',
    frequency: 'monthly',
    lastUpdated: '2024-01-12'
  },
  {
    id: '4',
    name: 'Community satisfaction level',
    type: 'qualitative',
    category: 'impact',
    target: 'High',
    actual: 'Medium-High',
    unit: 'rating',
    source: 'Custom',
    sourceCode: 'CS-001',
    frequency: 'quarterly',
    lastUpdated: '2024-01-08'
  }
];

export default function ProjectIndicators({ project }: ProjectIndicatorsProps) {
  const { language } = useLanguage();
  const [indicators, setIndicators] = useState<Indicator[]>(demoIndicators);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedIndicator, setSelectedIndicator] = useState<Indicator | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);

  const filteredIndicators = indicators.filter(indicator => {
    const matchesSearch = indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         indicator.sourceCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || indicator.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getProgressPercentage = (actual: string, target: string, type: 'numeric' | 'percentage' | 'qualitative') => {
    if (type === 'qualitative') return 75; // Demo value
    
    const actualNum = parseFloat(actual.replace(/[^\d.-]/g, ''));
    const targetNum = parseFloat(target.replace(/[^\d.-]/g, ''));
    
    if (isNaN(actualNum) || isNaN(targetNum) || targetNum === 0) return 0;
    
    return Math.min(100, (actualNum / targetNum) * 100);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'output':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'outcome':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'impact':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'SDG':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'IRIS+':
        return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300';
      case 'ESG':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const handleAdd = () => {
    setSelectedIndicator(null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (indicator: Indicator) => {
    setSelectedIndicator(indicator);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setIndicators(prev => prev.filter(i => i.id !== id));
  };

  // Calculate summary statistics
  const totalIndicators = indicators.length;
  const averageProgress = indicators.reduce((sum, indicator) => {
    return sum + getProgressPercentage(indicator.actual, indicator.target, indicator.type);
  }, 0) / totalIndicators;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Indicators' : 'إجمالي المؤشرات'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIndicators}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active indicators' : 'مؤشرات نشطة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Average Progress' : 'متوسط التقدم'}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageProgress)}%</div>
            <Progress value={averageProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'On Track' : 'على المسار الصحيح'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {indicators.filter(i => getProgressPercentage(i.actual, i.target, i.type) >= 75).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Indicators ≥75%' : 'مؤشرات ≥75%'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Behind Target' : 'متأخر عن الهدف'}
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {indicators.filter(i => getProgressPercentage(i.actual, i.target, i.type) < 50).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Indicators <50%' : 'مؤشرات <50%'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={language === 'en' ? 'Search indicators...' : 'البحث في المؤشرات...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={language === 'en' ? 'Filter by category' : 'تصفية حسب الفئة'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Categories' : 'جميع الفئات'}</SelectItem>
              <SelectItem value="output">{language === 'en' ? 'Output' : 'المخرجات'}</SelectItem>
              <SelectItem value="outcome">{language === 'en' ? 'Outcome' : 'النتائج'}</SelectItem>
              <SelectItem value="impact">{language === 'en' ? 'Impact' : 'التأثير'}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAIDialog(true)}>
            <Bot className="h-4 w-4 mr-2" />
            {language === 'en' ? 'AI Suggestions' : 'اقتراحات الذكي'}
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Add Indicator' : 'إضافة مؤشر'}
          </Button>
        </div>
      </div>

      {/* Indicators Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Project Indicators' : 'مؤشرات المشروع'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Indicator Name' : 'اسم المؤشر'}</TableHead>
                  <TableHead>{language === 'en' ? 'Category' : 'الفئة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Type' : 'النوع'}</TableHead>
                  <TableHead>{language === 'en' ? 'Target' : 'الهدف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actual' : 'الفعلي'}</TableHead>
                  <TableHead>{language === 'en' ? 'Progress' : 'التقدم'}</TableHead>
                  <TableHead>{language === 'en' ? 'Source' : 'المصدر'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIndicators.map((indicator) => {
                  const progress = getProgressPercentage(indicator.actual, indicator.target, indicator.type);
                  return (
                    <TableRow key={indicator.id}>
                      <TableCell className="font-medium max-w-xs">
                        <div>
                          <div className="font-medium">{indicator.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {language === 'en' ? 'Updated' : 'محدث'}: {new Date(indicator.lastUpdated).toLocaleDateString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getCategoryColor(indicator.category)}>
                          {language === 'en' ? indicator.category : 
                           indicator.category === 'output' ? 'مخرجات' :
                           indicator.category === 'outcome' ? 'نتائج' : 'تأثير'}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{indicator.type}</TableCell>
                      <TableCell className="font-semibold">
                        {indicator.target} {indicator.unit}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {indicator.actual} {indicator.unit}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Progress value={progress} className="h-2" />
                          <div className="text-xs text-center">{Math.round(progress)}%</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Badge className={getSourceColor(indicator.source)}>
                            {indicator.source}
                          </Badge>
                          <div className="text-xs text-muted-foreground mt-1">
                            {indicator.sourceCode}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(indicator)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(indicator.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* AI Suggestions Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              {language === 'en' ? 'AI Indicator Suggestions' : 'اقتراحات المؤشرات بالذكاء الاصطناعي'}
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Based on your project type and goals, here are recommended indicators from SDG, IRIS+, and ESG frameworks.'
                : 'بناءً على نوع مشروعك وأهدافك، إليك المؤشرات الموصى بها من أطر SDG و IRIS+ و ESG.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Demo AI suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'en' ? 'Recommended for Education Projects' : 'موصى به لمشاريع التعليم'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium">Completion rate of primary education</div>
                    <div className="text-sm text-muted-foreground">SDG 4.1.2 | Percentage</div>
                  </div>
                  <Button size="sm">
                    {language === 'en' ? 'Add' : 'إضافة'}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium">Gender parity in education</div>
                    <div className="text-sm text-muted-foreground">SDG 4.5.1 | Ratio</div>
                  </div>
                  <Button size="sm">
                    {language === 'en' ? 'Add' : 'إضافة'}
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
    </div>
  );
}