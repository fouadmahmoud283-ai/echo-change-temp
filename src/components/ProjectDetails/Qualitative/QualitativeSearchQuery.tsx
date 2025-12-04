import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Search, Filter, X, Calendar as CalendarIcon, Save, FolderOpen } from 'lucide-react';
import { format } from 'date-fns';
import { useSurveyThemes } from '@/hooks/useSurveyThemes';
import type { QueryConfig } from '@/types/qualitative';

interface QualitativeResponse {
  id: string;
  text: string;
  questionId: string;
  questionText: string;
  submittedAt: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  themes?: string[];
}

interface QualitativeSearchQueryProps {
  surveyId: string;
  responses: QualitativeResponse[];
  onResultsChange?: (results: QualitativeResponse[]) => void;
}

export default function QualitativeSearchQuery({ 
  surveyId, 
  responses, 
  onResultsChange 
}: QualitativeSearchQueryProps) {
  const { language } = useLanguage();
  const { themes } = useSurveyThemes(surveyId);
  
  const [searchText, setSearchText] = useState('');
  const [selectedThemes, setSelectedThemes] = useState<Set<string>>(new Set());
  const [selectedSentiments, setSelectedSentiments] = useState<Set<string>>(new Set());
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [operator, setOperator] = useState<'AND' | 'OR'>('AND');
  const [showFilters, setShowFilters] = useState(false);

  const filteredResults = useMemo(() => {
    let results: QualitativeResponse[] = [...responses];

    // Text search
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      results = results.filter(r => 
        r.text.toLowerCase().includes(searchLower) ||
        r.questionText.toLowerCase().includes(searchLower)
      );
    }

    // Theme filter
    if (selectedThemes.size > 0) {
      if (operator === 'AND') {
        results = results.filter(r => 
          r.themes && [...selectedThemes].every(t => r.themes!.includes(t))
        );
      } else {
        results = results.filter(r => 
          r.themes && [...selectedThemes].some(t => r.themes!.includes(t))
        );
      }
    }

    // Sentiment filter
    if (selectedSentiments.size > 0) {
      results = results.filter(r => 
        r.sentiment && selectedSentiments.has(r.sentiment)
      );
    }

    // Date range filter
    if (dateFrom) {
      results = results.filter(r => new Date(r.submittedAt) >= dateFrom);
    }
    if (dateTo) {
      results = results.filter(r => new Date(r.submittedAt) <= dateTo);
    }

    onResultsChange?.(results);
    return results;
  }, [responses, searchText, selectedThemes, selectedSentiments, dateFrom, dateTo, operator]);

  const toggleTheme = (themeId: string) => {
    setSelectedThemes(prev => {
      const next = new Set(prev);
      if (next.has(themeId)) {
        next.delete(themeId);
      } else {
        next.add(themeId);
      }
      return next;
    });
  };

  const toggleSentiment = (sentiment: string) => {
    setSelectedSentiments(prev => {
      const next = new Set(prev);
      if (next.has(sentiment)) {
        next.delete(sentiment);
      } else {
        next.add(sentiment);
      }
      return next;
    });
  };

  const clearFilters = () => {
    setSearchText('');
    setSelectedThemes(new Set());
    setSelectedSentiments(new Set());
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const hasActiveFilters = searchText || selectedThemes.size > 0 || selectedSentiments.size > 0 || dateFrom || dateTo;

  const highlightText = (text: string) => {
    if (!searchText.trim()) return text;
    
    const regex = new RegExp(`(${searchText})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, i) => 
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">
          {part}
        </mark>
      ) : part
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          {language === 'en' ? 'Search & Query' : 'البحث والاستعلام'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={language === 'en' ? 'Search in responses...' : 'البحث في الاستجابات...'}
              className="ps-10"
            />
          </div>
          <Button
            variant={showFilters ? 'default' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 me-2" />
            {language === 'en' ? 'Filters' : 'الفلاتر'}
            {hasActiveFilters && (
              <Badge variant="secondary" className="ms-2">
                {[
                  selectedThemes.size > 0,
                  selectedSentiments.size > 0,
                  dateFrom || dateTo
                ].filter(Boolean).length}
              </Badge>
            )}
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="p-4 border rounded-lg bg-muted/30 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {language === 'en' ? 'Advanced Filters' : 'فلاتر متقدمة'}
              </h4>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 me-2" />
                {language === 'en' ? 'Clear All' : 'مسح الكل'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Themes */}
              <div className="space-y-2">
                <Label>{language === 'en' ? 'Themes' : 'المواضيع'}</Label>
                <div className="max-h-[150px] overflow-y-auto space-y-2 p-2 border rounded bg-background">
                  {themes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' ? 'No themes defined' : 'لا توجد مواضيع'}
                    </p>
                  ) : (
                    themes.map(theme => (
                      <div key={theme.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`theme-${theme.id}`}
                          checked={selectedThemes.has(theme.id)}
                          onCheckedChange={() => toggleTheme(theme.id)}
                        />
                        <label 
                          htmlFor={`theme-${theme.id}`}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: theme.color }}
                          />
                          {language === 'en' ? theme.name : (theme.name_ar || theme.name)}
                        </label>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Sentiment */}
              <div className="space-y-2">
                <Label>{language === 'en' ? 'Sentiment' : 'المشاعر'}</Label>
                <div className="space-y-2 p-2 border rounded bg-background">
                  {['positive', 'neutral', 'negative'].map(sentiment => (
                    <div key={sentiment} className="flex items-center gap-2">
                      <Checkbox
                        id={`sentiment-${sentiment}`}
                        checked={selectedSentiments.has(sentiment)}
                        onCheckedChange={() => toggleSentiment(sentiment)}
                      />
                      <label 
                        htmlFor={`sentiment-${sentiment}`}
                        className="text-sm cursor-pointer capitalize"
                      >
                        {language === 'en' 
                          ? sentiment 
                          : sentiment === 'positive' ? 'إيجابي' 
                          : sentiment === 'neutral' ? 'محايد' 
                          : 'سلبي'
                        }
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="space-y-2">
                <Label>{language === 'en' ? 'Date Range' : 'نطاق التاريخ'}</Label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        <CalendarIcon className="h-4 w-4 me-2" />
                        {dateFrom ? format(dateFrom, 'PP') : (language === 'en' ? 'From' : 'من')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={dateFrom}
                        onSelect={setDateFrom}
                      />
                    </PopoverContent>
                  </Popover>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        <CalendarIcon className="h-4 w-4 me-2" />
                        {dateTo ? format(dateTo, 'PP') : (language === 'en' ? 'To' : 'إلى')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={dateTo}
                        onSelect={setDateTo}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>

            {/* Operator */}
            {selectedThemes.size > 1 && (
              <div className="flex items-center gap-4">
                <Label>{language === 'en' ? 'Match:' : 'مطابقة:'}</Label>
                <Select value={operator} onValueChange={(v) => setOperator(v as 'AND' | 'OR')}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AND">{language === 'en' ? 'All (AND)' : 'الكل (و)'}</SelectItem>
                    <SelectItem value="OR">{language === 'en' ? 'Any (OR)' : 'أي (أو)'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {language === 'en' 
              ? `${filteredResults.length} of ${responses.length} responses`
              : `${filteredResults.length} من ${responses.length} استجابات`
            }
          </span>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto space-y-3">
          {filteredResults.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {language === 'en' 
                ? 'No matching responses found'
                : 'لم يتم العثور على استجابات مطابقة'
              }
            </div>
          ) : (
            filteredResults.slice(0, 50).map((response, index) => (
              <div key={response.id} className="p-3 border rounded-lg bg-card">
                <p className="text-sm text-muted-foreground mb-1">
                  {response.questionText}
                </p>
                <p className="text-sm">
                  {highlightText(response.text)}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(response.submittedAt), 'PP')}
                  </span>
                  {response.sentiment && (
                    <Badge variant="outline" className="text-xs">
                      {response.sentiment}
                    </Badge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
