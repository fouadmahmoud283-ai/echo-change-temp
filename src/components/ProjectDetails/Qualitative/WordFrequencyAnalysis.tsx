import { useMemo, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { List, BarChart3, Download, Search, ArrowUpDown } from 'lucide-react';

interface WordFrequencyAnalysisProps {
  textResponses: string[];
}

type SortField = 'word' | 'count';
type SortDirection = 'asc' | 'desc';

// Common stop words
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
  'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
  'my', 'your', 'his', 'her', 'its', 'our', 'their', 'what', 'which', 'who', 'when',
  'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
  'من', 'في', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'الذي', 'التي',
  'هو', 'هي', 'هم', 'هن', 'نحن', 'أنا', 'أنت', 'كان', 'كانت', 'يكون', 'تكون',
  'قد', 'لم', 'لن', 'لا', 'ما', 'ماذا', 'كيف', 'أين', 'متى', 'لماذا', 'أي', 'كل'
]);

export default function WordFrequencyAnalysis({ textResponses }: WordFrequencyAnalysisProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('count');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [ngramSize, setNgramSize] = useState<1 | 2 | 3>(1);

  const { unigrams, bigrams, trigrams } = useMemo(() => {
    const uniCounts: Record<string, number> = {};
    const biCounts: Record<string, number> = {};
    const triCounts: Record<string, number> = {};

    textResponses.forEach(text => {
      const words = text
        .toLowerCase()
        .replace(/[^\w\s\u0600-\u06FF]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !STOP_WORDS.has(word));

      // Unigrams
      words.forEach(word => {
        uniCounts[word] = (uniCounts[word] || 0) + 1;
      });

      // Bigrams
      for (let i = 0; i < words.length - 1; i++) {
        const bigram = `${words[i]} ${words[i + 1]}`;
        biCounts[bigram] = (biCounts[bigram] || 0) + 1;
      }

      // Trigrams
      for (let i = 0; i < words.length - 2; i++) {
        const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
        triCounts[trigram] = (triCounts[trigram] || 0) + 1;
      }
    });

    const toArray = (counts: Record<string, number>) => {
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      return Object.entries(counts)
        .map(([word, count]) => ({
          word,
          count,
          percentage: total > 0 ? (count / total) * 100 : 0
        }))
        .sort((a, b) => b.count - a.count);
    };

    return {
      unigrams: toArray(uniCounts),
      bigrams: toArray(biCounts),
      trigrams: toArray(triCounts),
    };
  }, [textResponses]);

  const currentData = ngramSize === 1 ? unigrams : ngramSize === 2 ? bigrams : trigrams;

  const filteredAndSortedData = useMemo(() => {
    let data = currentData.filter(item => 
      item.word.toLowerCase().includes(searchTerm.toLowerCase())
    );

    data.sort((a, b) => {
      const aVal = sortField === 'word' ? a.word : a.count;
      const bVal = sortField === 'word' ? b.word : b.count;
      const comparison = typeof aVal === 'string' 
        ? aVal.localeCompare(bVal as string)
        : (aVal as number) - (bVal as number);
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return data;
  }, [currentData, searchTerm, sortField, sortDirection]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const exportData = () => {
    const csv = 'Term,Count,Percentage\n' + 
      filteredAndSortedData.map(w => `"${w.word}",${w.count},${w.percentage.toFixed(2)}%`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `word-frequency-${ngramSize}gram.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chartData = filteredAndSortedData.slice(0, 15);
  const maxCount = chartData[0]?.count || 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <List className="h-5 w-5" />
          {language === 'en' ? 'Word Frequency Analysis' : 'تحليل تكرار الكلمات'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'en' ? 'Search terms...' : 'البحث عن المصطلحات...'}
              className="ps-10"
            />
          </div>

          <Tabs value={String(ngramSize)} onValueChange={(v) => setNgramSize(Number(v) as 1 | 2 | 3)}>
            <TabsList>
              <TabsTrigger value="1">{language === 'en' ? 'Words' : 'كلمات'}</TabsTrigger>
              <TabsTrigger value="2">{language === 'en' ? 'Bi-grams' : 'ثنائيات'}</TabsTrigger>
              <TabsTrigger value="3">{language === 'en' ? 'Tri-grams' : 'ثلاثيات'}</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" size="sm" onClick={exportData}>
            <Download className="h-4 w-4 me-2" />
            {language === 'en' ? 'Export' : 'تصدير'}
          </Button>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 80, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis 
                  dataKey="word" 
                  type="category" 
                  width={80}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value: number) => [value, language === 'en' ? 'Count' : 'العدد']}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer"
                  onClick={() => toggleSort('word')}
                >
                  <div className="flex items-center gap-2">
                    {language === 'en' ? 'Term' : 'المصطلح'}
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer text-end"
                  onClick={() => toggleSort('count')}
                >
                  <div className="flex items-center justify-end gap-2">
                    {language === 'en' ? 'Count' : 'العدد'}
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </TableHead>
                <TableHead className="w-[200px]">
                  {language === 'en' ? 'Frequency' : 'التكرار'}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedData.slice(0, 50).map((item, index) => (
                <TableRow key={item.word}>
                  <TableCell className="font-medium">{item.word}</TableCell>
                  <TableCell className="text-end">{item.count}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={(item.count / maxCount) * 100} 
                        className="h-2 flex-1" 
                      />
                      <span className="text-sm text-muted-foreground w-14 text-end">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredAndSortedData.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {language === 'en' 
              ? 'No matching terms found'
              : 'لم يتم العثور على مصطلحات مطابقة'
            }
          </div>
        )}
      </CardContent>
    </Card>
  );
}
