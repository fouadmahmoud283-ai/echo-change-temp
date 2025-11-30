import { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { useCreateNotification } from '@/hooks/useCreateNotification';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, CheckCheck, Trash2, AlertCircle, User, Sparkles, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';

export default function Notifications() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const { notifications, isLoading, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications(filter);
  const { createNotification, isCreating } = useCreateNotification();

  const handleSendTestNotification = () => {
    if (!user) return;
    
    createNotification({
      user_id: user.id,
      type: 'system',
      title: language === 'en' ? 'Test Notification' : 'إشعار تجريبي',
      message: language === 'en' 
        ? 'This is a test notification to verify the notification system is working correctly.' 
        : 'هذا إشعار تجريبي للتحقق من أن نظام الإشعارات يعمل بشكل صحيح.',
      link: '/notifications',
      metadata: { test: true, timestamp: new Date().toISOString() }
    });
    
    toast.success(language === 'en' ? 'Test notification sent!' : 'تم إرسال الإشعار التجريبي!');
  };

  const filteredNotifications = typeFilter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === typeFilter);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'system': return <AlertCircle className="h-5 w-5 text-blue-500" />;
      case 'user': return <User className="h-5 w-5 text-green-500" />;
      case 'ai': return <Sparkles className="h-5 w-5 text-purple-500" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const handleNotificationClick = (notification: any) => {
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {language === 'en' ? 'Notifications' : 'الإشعارات'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? `You have ${unreadCount} unread notifications` 
              : `لديك ${unreadCount} إشعارات غير مقروءة`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleSendTestNotification}
            disabled={isCreating}
          >
            <Send className={`h-4 w-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
            {language === 'en' ? 'Test Notification' : 'إشعار تجريبي'}
          </Button>
          <Button onClick={() => markAllAsRead()} disabled={unreadCount === 0}>
            <CheckCheck className={`h-4 w-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
            {language === 'en' ? 'Mark All as Read' : 'وضع علامة مقروء على الكل'}
          </Button>
        </div>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">
              {language === 'en' ? 'All' : 'الكل'}
            </TabsTrigger>
            <TabsTrigger value="unread">
              {language === 'en' ? 'Unread' : 'غير مقروء'} ({unreadCount})
            </TabsTrigger>
          </TabsList>

          <div className="flex gap-2">
            <Button
              variant={typeFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter('all')}
            >
              {language === 'en' ? 'All Types' : 'جميع الأنواع'}
            </Button>
            <Button
              variant={typeFilter === 'system' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter('system')}
            >
              {language === 'en' ? 'System' : 'النظام'}
            </Button>
            <Button
              variant={typeFilter === 'user' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter('user')}
            >
              {language === 'en' ? 'User' : 'المستخدم'}
            </Button>
            <Button
              variant={typeFilter === 'ai' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter('ai')}
            >
              AI
            </Button>
          </div>
        </div>

        <TabsContent value={filter} className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              {language === 'en' ? 'Loading notifications...' : 'جاري تحميل الإشعارات...'}
            </div>
          ) : filteredNotifications.length === 0 ? (
            <Card className="p-8 text-center">
              <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {language === 'en' ? 'No notifications to display' : 'لا توجد إشعارات لعرضها'}
              </p>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`p-4 cursor-pointer transition-colors hover:bg-accent/50 ${
                  !notification.is_read ? 'bg-accent/30 border-l-4 border-l-primary' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-semibold">{notification.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {notification.message}
                        </p>
                      </div>
                      {!notification.is_read && (
                        <Badge variant="default" className="shrink-0">
                          {language === 'en' ? 'New' : 'جديد'}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
