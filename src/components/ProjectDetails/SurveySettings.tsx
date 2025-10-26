import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings, Users, Calendar, Bell, Eye, Save } from 'lucide-react';
import { SurveySettings as SurveySettingsType } from '@/types/survey';

interface SurveySettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: SurveySettingsType) => void;
  currentSettings?: SurveySettingsType;
  language: string;
}

export default function SurveySettings({ 
  isOpen, 
  onClose, 
  onSave, 
  currentSettings = {},
  language 
}: SurveySettingsProps) {
  const [settings, setSettings] = useState<SurveySettingsType>(() => currentSettings || {});

  useEffect(() => {
    if (isOpen) {
      setSettings(currentSettings || {});
    }
  }, [isOpen]);

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  const updateSetting = <K extends keyof SurveySettingsType>(
    key: K,
    value: SurveySettingsType[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {language === 'en' ? 'Survey Settings' : 'إعدادات الاستطلاع'}
          </DialogTitle>
          <DialogDescription>
            {language === 'en'
              ? 'Configure access control, scheduling, and display options for your survey.'
              : 'تكوين التحكم في الوصول والجدولة وخيارات العرض للاستطلاع.'
            }
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="access" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="access" className="text-xs">
              <Users className="h-4 w-4 mr-1" />
              {language === 'en' ? 'Access' : 'الوصول'}
            </TabsTrigger>
            <TabsTrigger value="schedule" className="text-xs">
              <Calendar className="h-4 w-4 mr-1" />
              {language === 'en' ? 'Schedule' : 'الجدولة'}
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs">
              <Bell className="h-4 w-4 mr-1" />
              {language === 'en' ? 'Notifications' : 'الإشعارات'}
            </TabsTrigger>
            <TabsTrigger value="display" className="text-xs">
              <Eye className="h-4 w-4 mr-1" />
              {language === 'en' ? 'Display' : 'العرض'}
            </TabsTrigger>
          </TabsList>

          {/* Access Control */}
          <TabsContent value="access" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'en' ? 'Access Control' : 'التحكم في الوصول'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Control who can access and submit this survey'
                    : 'التحكم في من يمكنه الوصول وتقديم هذا الاستطلاع'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Allow Anonymous Responses' : 'السماح بالردود المجهولة'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Allow users to submit responses without logging in'
                        : 'السماح للمستخدمين بتقديم الردود دون تسجيل الدخول'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.allow_anonymous || false}
                    onCheckedChange={(checked) => updateSetting('allow_anonymous', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Require Authentication' : 'يتطلب المصادقة'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Users must be logged in to access the survey'
                        : 'يجب على المستخدمين تسجيل الدخول للوصول إلى الاستطلاع'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.require_authentication || false}
                    onCheckedChange={(checked) => updateSetting('require_authentication', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Allow Multiple Responses' : 'السماح بردود متعددة'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Allow the same user to submit multiple responses'
                        : 'السماح لنفس المستخدم بتقديم ردود متعددة'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.allow_multiple_responses || false}
                    onCheckedChange={(checked) => updateSetting('allow_multiple_responses', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule */}
          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'en' ? 'Survey Schedule' : 'جدول الاستطلاع'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Set when the survey should be available'
                    : 'حدد متى يجب أن يكون الاستطلاع متاحًا'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Start Date' : 'تاريخ البدء'}</Label>
                  <Input
                    type="datetime-local"
                    value={settings.start_date || ''}
                    onChange={(e) => updateSetting('start_date', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Survey will be available from this date'
                      : 'سيكون الاستطلاع متاحًا من هذا التاريخ'
                    }
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>{language === 'en' ? 'End Date' : 'تاريخ الانتهاء'}</Label>
                  <Input
                    type="datetime-local"
                    value={settings.end_date || ''}
                    onChange={(e) => updateSetting('end_date', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Survey will close after this date'
                      : 'سيُغلق الاستطلاع بعد هذا التاريخ'
                    }
                  </p>
                </div>

                {settings.start_date && settings.end_date && (
                  <Badge variant="secondary">
                    {language === 'en' 
                      ? `Duration: ${Math.ceil((new Date(settings.end_date).getTime() - new Date(settings.start_date).getTime()) / (1000 * 60 * 60 * 24))} days`
                      : `المدة: ${Math.ceil((new Date(settings.end_date).getTime() - new Date(settings.start_date).getTime()) / (1000 * 60 * 60 * 24))} يوم`
                    }
                  </Badge>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'en' ? 'Email Notifications' : 'إشعارات البريد الإلكتروني'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Configure email notifications for survey responses'
                    : 'تكوين إشعارات البريد الإلكتروني لردود الاستطلاع'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Send Confirmation Email' : 'إرسال بريد تأكيد'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Send a confirmation email to respondents'
                        : 'إرسال بريد تأكيد للمستجيبين'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.send_confirmation_email || false}
                    onCheckedChange={(checked) => updateSetting('send_confirmation_email', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Notify on Submission' : 'الإخطار عند التقديم'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Send notification when a response is submitted'
                        : 'إرسال إشعار عند تقديم رد'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.notify_on_submission || false}
                    onCheckedChange={(checked) => updateSetting('notify_on_submission', checked)}
                  />
                </div>

                {settings.notify_on_submission && (
                  <div className="space-y-2">
                    <Label>{language === 'en' ? 'Notification Emails' : 'رسائل البريد الإلكتروني للإشعارات'}</Label>
                    <Input
                      type="text"
                      placeholder="email1@example.com, email2@example.com"
                      value={(settings.notification_emails || []).join(', ')}
                      onChange={(e) => 
                        updateSetting('notification_emails', e.target.value.split(',').map(s => s.trim()))
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Separate multiple emails with commas'
                        : 'افصل بين عناوين البريد الإلكتروني المتعددة بفواصل'
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Display Options */}
          <TabsContent value="display" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === 'en' ? 'Display Options' : 'خيارات العرض'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' 
                    ? 'Customize how the survey appears to respondents'
                    : 'تخصيص كيفية ظهور الاستطلاع للمستجيبين'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Show Progress Bar' : 'إظهار شريط التقدم'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Display progress bar to respondents'
                        : 'عرض شريط التقدم للمستجيبين'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.show_progress_bar || false}
                    onCheckedChange={(checked) => updateSetting('show_progress_bar', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Show Question Numbers' : 'إظهار أرقام الأسئلة'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Display question numbers in the survey'
                        : 'عرض أرقام الأسئلة في الاستطلاع'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.show_question_numbers || false}
                    onCheckedChange={(checked) => updateSetting('show_question_numbers', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{language === 'en' ? 'Randomize Questions' : 'ترتيب الأسئلة عشوائيًا'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {language === 'en' 
                        ? 'Show questions in random order (reduces bias)'
                        : 'عرض الأسئلة بترتيب عشوائي (يقلل التحيز)'
                      }
                    </p>
                  </div>
                  <Switch
                    checked={settings.randomize_questions || false}
                    onCheckedChange={(checked) => updateSetting('randomize_questions', checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Questions Per Page' : 'الأسئلة في كل صفحة'}</Label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={settings.questions_per_page || 10}
                    onChange={(e) => updateSetting('questions_per_page', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' 
                      ? 'Number of questions to display per page (pagination)'
                      : 'عدد الأسئلة المعروضة في كل صفحة (ترقيم الصفحات)'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Save Settings' : 'حفظ الإعدادات'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
