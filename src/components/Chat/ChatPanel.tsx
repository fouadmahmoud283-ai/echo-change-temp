import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChatbot } from '@/hooks/useChatbot';
import { ChatMessage } from './ChatMessage';
import { QuickActions } from './QuickActions';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  projectId?: string;
  onClose: () => void;
}

export const ChatPanel = ({ projectId, onClose }: ChatPanelProps) => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const { messages, isLoading, error, sendMessage, clearChat } = useChatbot(projectId);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = {
    title: language === 'en' ? 'AI Assistant' : 'المساعد الذكي',
    placeholder: language === 'en' ? 'Ask about your project...' : 'اسأل عن مشروعك...',
    clearChat: language === 'en' ? 'Clear chat' : 'مسح المحادثة',
    welcome: language === 'en' 
      ? "Hi! I'm your AI assistant. Ask me anything about your project data, beneficiaries, indicators, or financials."
      : "مرحباً! أنا مساعدك الذكي. اسألني أي شيء عن بيانات مشروعك أو المستفيدين أو المؤشرات أو البيانات المالية.",
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput('');
    }
  };

  const handleQuickAction = (question: string) => {
    if (!isLoading) {
      sendMessage(question);
    }
  };

  return (
    <Card className={cn(
      "fixed bottom-24 z-50 w-[380px] max-w-[calc(100vw-3rem)] shadow-2xl border-border/50 bg-background/95 backdrop-blur-sm",
      isRTL ? "left-6" : "right-6"
    )}>
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">{t.title}</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={clearChat}
                className="h-8 w-8"
                title={t.clearChat}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-[400px] p-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center py-4">
                {t.welcome}
              </p>
              <QuickActions 
                onSelect={handleQuickAction} 
                disabled={isLoading}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {error && (
          <div className="px-4 pb-2">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              disabled={isLoading}
              className="flex-1"
              dir={isRTL ? 'rtl' : 'ltr'}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || isLoading}
            >
              <Send className={cn("h-4 w-4", isRTL && "rotate-180")} />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
