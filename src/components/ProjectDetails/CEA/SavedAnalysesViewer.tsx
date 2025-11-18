import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, Calendar, Filter } from 'lucide-react';
import { format } from 'date-fns';
import type { CEAAnalysis } from '@/types/cea';

interface SavedAnalysesViewerProps {
  analyses: CEAAnalysis[];
  onViewAnalysis: (analysis: CEAAnalysis) => void;
}

export default function SavedAnalysesViewer({ analyses, onViewAnalysis }: SavedAnalysesViewerProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];
  
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Filter analyses that have sensitivity analysis data
  const savedAnalyses = useMemo(() => {
    return analyses.filter(analysis => {
      const hasSensitivityData = analysis.sensitivity_analysis && 
        Object.keys(analysis.sensitivity_analysis).length > 0;
      
      if (!hasSensitivityData) return false;

      // Apply date filter
      if (dateFilter) {
        const analysisDate = new Date(analysis.created_at);
        const filterDate = new Date(dateFilter);
        if (analysisDate < filterDate) return false;
      }

      // Apply type filter
      if (typeFilter !== 'all') {
        const sensitivityData = analysis.sensitivity_analysis as any;
        if (sensitivityData.analysisType !== typeFilter) return false;
      }

      return true;
    });
  }, [analyses, dateFilter, typeFilter]);

  const getAnalysisTypeBadge = (analysis: CEAAnalysis) => {
    const sensitivityData = analysis.sensitivity_analysis as any;
    const analysisType = sensitivityData?.analysisType || 'unknown';
    
    const badgeColors: Record<string, string> = {
      'multi-way': 'bg-blue-500',
      'probability': 'bg-purple-500',
      'scenario': 'bg-green-500',
      'tornado': 'bg-orange-500',
      'unknown': 'bg-gray-500'
    };

    return (
      <Badge className={badgeColors[analysisType]}>
        {analysisType.replace('-', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getResultsSummary = (analysis: CEAAnalysis) => {
    const sensitivityData = analysis.sensitivity_analysis as any;
    
    if (!sensitivityData) return '-';

    if (sensitivityData.analysisType === 'multi-way' && sensitivityData.multiWayResults) {
      return `${sensitivityData.multiWayResults.results?.length || 0} combinations`;
    }
    
    if (sensitivityData.analysisType === 'probability' && sensitivityData.probabilityResults) {
      return `${sensitivityData.probabilityResults.length} simulations`;
    }
    
    if (sensitivityData.analysisType === 'scenario' && sensitivityData.scenarioResults) {
      return `${sensitivityData.scenarioResults.length} scenarios`;
    }

    return '-';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {t.savedAnalyses}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <Label>{t.filterByDate}</Label>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              placeholder={t.selectDate}
            />
          </div>
          <div>
            <Label>{t.filterByType}</Label>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.allTypes}</SelectItem>
                <SelectItem value="multi-way">{t.multiWayAnalysis}</SelectItem>
                <SelectItem value="probability">{t.probabilityAnalysis}</SelectItem>
                <SelectItem value="scenario">{t.scenarioAnalysis}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" />
          {t.showingResults}: {savedAnalyses.length}
        </div>

        {/* Analyses Table */}
        {savedAnalyses.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{t.noSavedAnalyses}</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.analysisName}</TableHead>
                  <TableHead>{t.type}</TableHead>
                  <TableHead>{t.createdDate}</TableHead>
                  <TableHead>{t.results}</TableHead>
                  <TableHead className="text-right">{t.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {savedAnalyses.map((analysis) => (
                  <TableRow key={analysis.id}>
                    <TableCell className="font-medium">
                      {analysis.analysis_name}
                    </TableCell>
                    <TableCell>
                      {getAnalysisTypeBadge(analysis)}
                    </TableCell>
                    <TableCell>
                      {format(new Date(analysis.created_at), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {getResultsSummary(analysis)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewAnalysis(analysis)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        {t.view}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
