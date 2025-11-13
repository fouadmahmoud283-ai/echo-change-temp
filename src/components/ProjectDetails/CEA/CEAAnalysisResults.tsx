import { useLanguage } from '@/contexts/LanguageContext';
import { ceaTranslations } from '@/translations/cea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { CEACalculationResult, ICERResult } from '@/utils/ceaCalculations';

interface CEAAnalysisResultsProps {
  results: CEACalculationResult[];
  icerResults: ICERResult[];
}

export default function CEAAnalysisResults({ results, icerResults }: CEAAnalysisResultsProps) {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getDominanceBadge = (dominance?: string) => {
    if (!dominance || dominance === 'neutral') return null;
    
    return (
      <Badge variant={dominance === 'dominant' ? 'default' : 'destructive'}>
        {dominance === 'dominant' ? t.dominant : t.dominated}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t.cerResults}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.interventions}</TableHead>
                <TableHead className="text-right">{t.totalCost}</TableHead>
                <TableHead className="text-right">{t.totalOutcome}</TableHead>
                <TableHead className="text-right">{t.cer}</TableHead>
                <TableHead>{t.dominance}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => (
                <TableRow key={result.interventionId}>
                <TableCell className="font-medium">{result.interventionName}</TableCell>
                  <TableCell className="text-right">{formatCurrency(result.totalCost)}</TableCell>
                  <TableCell className="text-right">{formatNumber(result.totalOutcome)}</TableCell>
                  <TableCell className="text-right">
                    {result.cer ? formatCurrency(result.cer) : 'N/A'}
                  </TableCell>
                  <TableCell>{getDominanceBadge(result.dominance)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {icerResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t.icerResults}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.comparison}</TableHead>
                  <TableHead className="text-right">{t.incrementalCost}</TableHead>
                  <TableHead className="text-right">{t.incrementalOutcome}</TableHead>
                  <TableHead className="text-right">{t.icer}</TableHead>
                  <TableHead>{t.interpretation}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {icerResults.map((result, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {result.interventionB} vs {result.interventionA}
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(result.incrementalCost)}</TableCell>
                    <TableCell className="text-right">{formatNumber(result.incrementalOutcome)}</TableCell>
                    <TableCell className="text-right">
                      {result.icer ? formatCurrency(result.icer) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">{result.interpretation}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
