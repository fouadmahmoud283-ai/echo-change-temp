import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Plus, BookOpen } from 'lucide-react';
import { QuestionType, getQuestionTypeLabel, getQuestionTypeCategory } from '@/types/survey';

interface QuestionTemplate {
  id: string;
  title: string;
  question_text: string;
  question_type: QuestionType;
  options?: string[];
  category: string;
  tags: string[];
}

interface QuestionLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: QuestionTemplate) => void;
  language: string;
}

const questionTemplates: QuestionTemplate[] = [
  // Demographics
  {
    id: 'demo-age',
    title: 'Age',
    question_text: 'What is your age?',
    question_type: 'numeric',
    category: 'demographics',
    tags: ['age', 'demographics']
  },
  {
    id: 'demo-gender',
    title: 'Gender',
    question_text: 'What is your gender?',
    question_type: 'multiple_choice',
    options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
    category: 'demographics',
    tags: ['gender', 'demographics']
  },
  {
    id: 'demo-education',
    title: 'Education Level',
    question_text: 'What is your highest level of education?',
    question_type: 'multiple_choice',
    options: ['No formal education', 'Primary', 'Secondary', 'Diploma', 'Bachelor', 'Masters', 'PhD'],
    category: 'demographics',
    tags: ['education', 'demographics']
  },
  // Satisfaction
  {
    id: 'sat-overall',
    title: 'Overall Satisfaction',
    question_text: 'How satisfied are you with the service?',
    question_type: 'rating',
    options: ['1', '2', '3', '4', '5'],
    category: 'satisfaction',
    tags: ['satisfaction', 'rating']
  },
  {
    id: 'sat-recommend',
    title: 'Recommendation',
    question_text: 'Would you recommend this service to others?',
    question_type: 'yes_no',
    category: 'satisfaction',
    tags: ['satisfaction', 'nps']
  },
  {
    id: 'sat-improve',
    title: 'Improvement Suggestions',
    question_text: 'What could we improve?',
    question_type: 'text',
    category: 'satisfaction',
    tags: ['satisfaction', 'feedback']
  },
  // Impact Assessment
  {
    id: 'impact-change',
    title: 'Life Change',
    question_text: 'Has this program positively impacted your life?',
    question_type: 'likert_scale',
    options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
    category: 'impact',
    tags: ['impact', 'outcome']
  },
  {
    id: 'impact-income',
    title: 'Income Change',
    question_text: 'Has your income changed since participating in the program?',
    question_type: 'multiple_choice',
    options: ['Significantly decreased', 'Slightly decreased', 'No change', 'Slightly increased', 'Significantly increased'],
    category: 'impact',
    tags: ['impact', 'income', 'economic']
  },
  // Consent & GDPR
  {
    id: 'consent-data',
    title: 'Data Consent',
    question_text: 'I consent to my data being used for program monitoring and evaluation purposes.',
    question_type: 'acknowledge',
    category: 'consent',
    tags: ['consent', 'gdpr', 'privacy']
  },
  {
    id: 'consent-contact',
    title: 'Contact Consent',
    question_text: 'May we contact you for follow-up surveys?',
    question_type: 'yes_no',
    category: 'consent',
    tags: ['consent', 'follow-up']
  }
];

export default function QuestionLibrary({ isOpen, onClose, onSelectTemplate, language }: QuestionLibraryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: language === 'en' ? 'All' : 'الكل' },
    { id: 'demographics', label: language === 'en' ? 'Demographics' : 'البيانات الديموغرافية' },
    { id: 'satisfaction', label: language === 'en' ? 'Satisfaction' : 'الرضا' },
    { id: 'impact', label: language === 'en' ? 'Impact Assessment' : 'تقييم الأثر' },
    { id: 'consent', label: language === 'en' ? 'Consent & Privacy' : 'الموافقة والخصوصية' }
  ];

  const filteredTemplates = questionTemplates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.question_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {language === 'en' ? 'Question Library' : 'مكتبة الأسئلة'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Choose from pre-built question templates to quickly build your survey.'
              : 'اختر من قوالب الأسئلة الجاهزة لبناء استطلاعك بسرعة.'
            }
          </DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={language === 'en' ? 'Search questions...' : 'البحث عن الأسئلة...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Categories */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="w-full justify-start overflow-x-auto">
            {categories.map(cat => (
              <TabsTrigger key={cat.id} value={cat.id}>
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="space-y-3 mt-4">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {language === 'en' ? 'No templates found' : 'لم يتم العثور على قوالب'}
              </div>
            ) : (
              filteredTemplates.map(template => (
                <Card key={template.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{template.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {getQuestionTypeLabel(template.question_type, language)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {template.question_text}
                        </p>
                        {template.options && template.options.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {template.options.slice(0, 3).map((option, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {option}
                              </Badge>
                            ))}
                            {template.options.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{template.options.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          onSelectTemplate(template);
                          onClose();
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        {language === 'en' ? 'Add' : 'إضافة'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
