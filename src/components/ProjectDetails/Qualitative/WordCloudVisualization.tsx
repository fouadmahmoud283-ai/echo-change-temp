import { useMemo, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Cloud, X, Plus, Download } from 'lucide-react';
import type { WordFrequency } from '@/types/qualitative';

interface WordCloudVisualizationProps {
  textResponses: string[];
  onWordClick?: (word: string) => void;
}

// Common stop words in English and Arabic
const DEFAULT_STOP_WORDS_EN = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
  'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
  'my', 'your', 'his', 'her', 'its', 'our', 'their', 'what', 'which', 'who', 'when',
  'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than',
  'too', 'very', 'just', 'also', 'now', 'here', 'there', 'then', 'if', 'else', 'about'
]);

const DEFAULT_STOP_WORDS_AR = new Set([
  'من', 'في', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'الذي', 'التي',
  'هو', 'هي', 'هم', 'هن', 'نحن', 'أنا', 'أنت', 'أنتم', 'كان', 'كانت', 'يكون', 'تكون',
  'قد', 'لم', 'لن', 'لا', 'ما', 'ماذا', 'كيف', 'أين', 'متى', 'لماذا', 'أي', 'كل',
  'بعض', 'غير', 'ثم', 'أو', 'و', 'ف', 'ب', 'ل', 'ك', 'أن', 'إن', 'لكن', 'حتى',
  'عند', 'منذ', 'خلال', 'بين', 'حول', 'ضد', 'نحو', 'فوق', 'تحت', 'أمام', 'خلف'
]);

export default function WordCloudVisualization({ textResponses, onWordClick }: WordCloudVisualizationProps) {
  const { language } = useLanguage();
  const [customStopWords, setCustomStopWords] = useState<Set<string>>(new Set());
  const [newStopWord, setNewStopWord] = useState('');
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const wordFrequencies = useMemo(() => {
    const wordCounts: Record<string, number> = {};
    const allStopWords = new Set([...DEFAULT_STOP_WORDS_EN, ...DEFAULT_STOP_WORDS_AR, ...customStopWords]);
    
    textResponses.forEach(text => {
      // Tokenize: split by whitespace and punctuation
      const words = text
        .toLowerCase()
        .replace(/[^\w\s\u0600-\u06FF]/g, ' ') // Keep Arabic characters
        .split(/\s+/)
        .filter(word => word.length > 2 && !allStopWords.has(word));
      
      words.forEach(word => {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
      });
    });

    const total = Object.values(wordCounts).reduce((a, b) => a + b, 0);
    
    return Object.entries(wordCounts)
      .map(([word, count]) => ({
        word,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 50); // Top 50 words
  }, [textResponses, customStopWords]);

  const maxCount = wordFrequencies[0]?.count || 1;
  const minCount = wordFrequencies[wordFrequencies.length - 1]?.count || 1;

  const getWordSize = (count: number) => {
    const minSize = 12;
    const maxSize = 48;
    const normalized = (count - minCount) / (maxCount - minCount || 1);
    return minSize + normalized * (maxSize - minSize);
  };

  const getWordColor = (count: number) => {
    const normalized = (count - minCount) / (maxCount - minCount || 1);
    const hue = 220 - normalized * 60; // Blue to purple
    const saturation = 60 + normalized * 30;
    const lightness = 50 - normalized * 15;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  const addStopWord = () => {
    if (newStopWord.trim()) {
      setCustomStopWords(prev => new Set([...prev, newStopWord.trim().toLowerCase()]));
      setNewStopWord('');
    }
  };

  const removeStopWord = (word: string) => {
    setCustomStopWords(prev => {
      const next = new Set(prev);
      next.delete(word);
      return next;
    });
  };

  const handleWordClick = (word: string) => {
    setSelectedWord(word === selectedWord ? null : word);
    onWordClick?.(word);
  };

  const exportWords = () => {
    const csv = 'Word,Count,Percentage\n' + 
      wordFrequencies.map(w => `"${w.word}",${w.count},${w.percentage.toFixed(2)}%`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'word-frequencies.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Cloud className="h-5 w-5" />
          {language === 'en' ? 'Word Cloud' : 'سحابة الكلمات'}
        </CardTitle>
        <Button variant="outline" size="sm" onClick={exportWords}>
          <Download className="h-4 w-4 me-2" />
          {language === 'en' ? 'Export' : 'تصدير'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stop Words Management */}
        <div className="flex items-center gap-2 flex-wrap">
          <Input
            value={newStopWord}
            onChange={(e) => setNewStopWord(e.target.value)}
            placeholder={language === 'en' ? 'Add stop word...' : 'أضف كلمة إيقاف...'}
            className="w-48"
            onKeyDown={(e) => e.key === 'Enter' && addStopWord()}
          />
          <Button variant="outline" size="sm" onClick={addStopWord}>
            <Plus className="h-4 w-4" />
          </Button>
          {Array.from(customStopWords).map(word => (
            <Badge key={word} variant="secondary" className="gap-1">
              {word}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => removeStopWord(word)}
              />
            </Badge>
          ))}
        </div>

        {/* Word Cloud */}
        {wordFrequencies.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {language === 'en' 
              ? 'No text responses to analyze'
              : 'لا توجد استجابات نصية للتحليل'
            }
          </div>
        ) : (
          <div className="min-h-[300px] flex flex-wrap items-center justify-center gap-2 p-4 bg-muted/50 rounded-lg">
            {wordFrequencies.map((item) => (
              <button
                key={item.word}
                onClick={() => handleWordClick(item.word)}
                className={`transition-all hover:scale-110 ${
                  selectedWord === item.word ? 'ring-2 ring-primary ring-offset-2 rounded' : ''
                }`}
                style={{
                  fontSize: `${getWordSize(item.count)}px`,
                  color: getWordColor(item.count),
                  padding: '2px 6px',
                }}
              >
                {item.word}
              </button>
            ))}
          </div>
        )}

        {/* Selected Word Info */}
        {selectedWord && (
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Selected:' : 'المحدد:'}{' '}
              <span className="font-bold text-foreground">{selectedWord}</span>
            </p>
            {(() => {
              const word = wordFrequencies.find(w => w.word === selectedWord);
              return word ? (
                <p className="text-sm text-muted-foreground">
                  {language === 'en' 
                    ? `Appears ${word.count} times (${word.percentage.toFixed(1)}%)`
                    : `يظهر ${word.count} مرات (${word.percentage.toFixed(1)}%)`
                  }
                </p>
              ) : null;
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
