import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Highlighter, Tag, X, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSurveyThemes } from '@/hooks/useSurveyThemes';
import { useCodedSegments } from '@/hooks/useCodedSegments';
import type { SurveyTheme } from '@/types/qualitative';

interface TextCodingInterfaceProps {
  surveyId: string;
  responses: Array<{
    id: string;
    questionId: string;
    questionText: string;
    text: string;
  }>;
}

export default function TextCodingInterface({ surveyId, responses }: TextCodingInterfaceProps) {
  const { language } = useLanguage();
  const { themes } = useSurveyThemes(surveyId);
  const { segments, createSegment, deleteSegment } = useCodedSegments(surveyId);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedText, setSelectedText] = useState('');
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [sentiment, setSentiment] = useState<'positive' | 'neutral' | 'negative' | ''>('');
  
  const textRef = useRef<HTMLDivElement>(null);
  const currentResponse = responses[currentIndex];

  // Get segments for current response
  const currentSegments = segments.filter(
    s => s.response_id === currentResponse?.id && s.question_id === currentResponse?.questionId
  );

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const text = selection.toString().trim();
    if (!text) return;

    const range = selection.getRangeAt(0);
    const container = textRef.current;
    if (!container) return;

    // Calculate positions relative to the text content
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(container);
    preCaretRange.setEnd(range.startContainer, range.startOffset);
    const start = preCaretRange.toString().length;
    const end = start + text.length;

    setSelectedText(text);
    setSelectionRange({ start, end });
    setDialogOpen(true);
  };

  const handleApplyCode = async () => {
    if (!selectedThemeId || !selectionRange || !currentResponse) return;

    await createSegment.mutateAsync({
      theme_id: selectedThemeId,
      response_id: currentResponse.id,
      question_id: currentResponse.questionId,
      text_segment: selectedText,
      start_position: selectionRange.start,
      end_position: selectionRange.end,
      notes: notes || undefined,
      sentiment: sentiment || undefined,
    });

    resetSelection();
  };

  const resetSelection = () => {
    setSelectedText('');
    setSelectionRange(null);
    setSelectedThemeId('');
    setNotes('');
    setSentiment('');
    setDialogOpen(false);
    window.getSelection()?.removeAllRanges();
  };

  const handleRemoveSegment = async (segmentId: string) => {
    await deleteSegment.mutateAsync(segmentId);
  };

  // Render text with highlighted segments
  const renderHighlightedText = () => {
    if (!currentResponse) return null;

    const text = currentResponse.text;
    const sortedSegments = [...currentSegments].sort((a, b) => a.start_position - b.start_position);

    if (sortedSegments.length === 0) {
      return <span>{text}</span>;
    }

    const parts: JSX.Element[] = [];
    let lastEnd = 0;

    sortedSegments.forEach((segment, index) => {
      // Add text before this segment
      if (segment.start_position > lastEnd) {
        parts.push(
          <span key={`text-${index}`}>
            {text.slice(lastEnd, segment.start_position)}
          </span>
        );
      }

      // Add highlighted segment
      const theme = themes.find(t => t.id === segment.theme_id);
      parts.push(
        <span
          key={`segment-${segment.id}`}
          className="relative group cursor-pointer rounded px-0.5"
          style={{ 
            backgroundColor: `${theme?.color}30`,
            borderBottom: `2px solid ${theme?.color}`,
          }}
          title={theme?.name}
        >
          {text.slice(segment.start_position, segment.end_position)}
          <button
            className="absolute -top-2 -end-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveSegment(segment.id);
            }}
          >
            <X className="h-4 w-4 p-0.5 bg-destructive text-destructive-foreground rounded-full" />
          </button>
        </span>
      );

      lastEnd = segment.end_position;
    });

    // Add remaining text
    if (lastEnd < text.length) {
      parts.push(
        <span key="text-end">{text.slice(lastEnd)}</span>
      );
    }

    return parts;
  };

  if (responses.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Highlighter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'No text responses available for coding'
              : 'لا توجد استجابات نصية متاحة للترميز'
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Highlighter className="h-5 w-5" />
            {language === 'en' ? 'Text Coding' : 'ترميز النص'}
          </div>
          <div className="flex items-center gap-2 text-sm font-normal">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-muted-foreground">
              {currentIndex + 1} / {responses.length}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentIndex(prev => Math.min(responses.length - 1, prev + 1))}
              disabled={currentIndex === responses.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Instructions */}
        <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          {language === 'en' 
            ? 'Select text to apply a code/theme. Highlighted segments show existing codes.'
            : 'حدد النص لتطبيق رمز/موضوع. المقاطع المميزة تظهر الرموز الموجودة.'
          }
        </div>

        {/* Question */}
        <div className="font-medium text-sm text-muted-foreground">
          {currentResponse.questionText}
        </div>

        {/* Text Content */}
        <div
          ref={textRef}
          className="p-4 border rounded-lg bg-card min-h-[150px] leading-relaxed select-text cursor-text"
          onMouseUp={handleTextSelection}
        >
          {renderHighlightedText()}
        </div>

        {/* Applied Codes */}
        {currentSegments.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">
              {language === 'en' ? 'Applied Codes' : 'الرموز المطبقة'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {currentSegments.map(segment => {
                const theme = themes.find(t => t.id === segment.theme_id);
                return (
                  <Badge
                    key={segment.id}
                    variant="outline"
                    className="gap-2 group"
                    style={{ borderColor: theme?.color }}
                  >
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: theme?.color }}
                    />
                    {language === 'en' ? theme?.name : (theme?.name_ar || theme?.name)}
                    {segment.sentiment && (
                      <span className="text-xs opacity-70">
                        ({segment.sentiment})
                      </span>
                    )}
                    <X 
                      className="h-3 w-3 cursor-pointer opacity-50 group-hover:opacity-100"
                      onClick={() => handleRemoveSegment(segment.id)}
                    />
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        {/* Code Assignment Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {language === 'en' ? 'Apply Code' : 'تطبيق رمز'}
              </DialogTitle>
              <DialogDescription>
                {language === 'en' 
                  ? 'Select a theme/code to apply to the selected text.'
                  : 'حدد موضوعًا/رمزًا لتطبيقه على النص المحدد.'
                }
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Selected Text Preview */}
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-1">
                  {language === 'en' ? 'Selected text:' : 'النص المحدد:'}
                </p>
                <p className="text-sm italic">"{selectedText}"</p>
              </div>

              {/* Theme Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'en' ? 'Theme/Code' : 'الموضوع/الرمز'}
                </label>
                <Select value={selectedThemeId} onValueChange={setSelectedThemeId}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'en' ? 'Select a theme...' : 'اختر موضوعًا...'} />
                  </SelectTrigger>
                  <SelectContent>
                    {themes.map(theme => (
                      <SelectItem key={theme.id} value={theme.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: theme.color }}
                          />
                          {language === 'en' ? theme.name : (theme.name_ar || theme.name)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sentiment */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'en' ? 'Sentiment (Optional)' : 'المشاعر (اختياري)'}
                </label>
                <Select value={sentiment} onValueChange={(v) => setSentiment(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'en' ? 'Select sentiment...' : 'اختر المشاعر...'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">{language === 'en' ? 'Positive' : 'إيجابي'}</SelectItem>
                    <SelectItem value="neutral">{language === 'en' ? 'Neutral' : 'محايد'}</SelectItem>
                    <SelectItem value="negative">{language === 'en' ? 'Negative' : 'سلبي'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'en' ? 'Notes (Optional)' : 'ملاحظات (اختياري)'}
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={language === 'en' ? 'Add notes about this coding...' : 'أضف ملاحظات حول هذا الترميز...'}
                  rows={2}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={resetSelection}>
                {language === 'en' ? 'Cancel' : 'إلغاء'}
              </Button>
              <Button 
                onClick={handleApplyCode} 
                disabled={!selectedThemeId}
              >
                {language === 'en' ? 'Apply Code' : 'تطبيق الرمز'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
