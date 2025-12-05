import { Bot, User, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import type { ChatMessage as ChatMessageType } from '@/hooks/useChatbot';

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      "flex gap-3 group",
      isUser && "flex-row-reverse"
    )}>
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isUser 
          ? "bg-primary text-primary-foreground" 
          : "bg-muted text-muted-foreground"
      )}>
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex-1 max-w-[80%] space-y-1",
        isUser && "flex flex-col items-end"
      )}>
        <div className={cn(
          "rounded-lg px-3 py-2 text-sm",
          isUser 
            ? "bg-primary text-primary-foreground" 
            : "bg-muted text-foreground"
        )}>
          <div 
            className={cn(
              "whitespace-pre-wrap break-words",
              isRTL && "text-right"
            )}
            dir={isRTL ? 'rtl' : 'ltr'}
          >
            {message.content || (
              <span className="text-muted-foreground italic">
                {language === 'en' ? 'Thinking...' : 'جاري التفكير...'}
              </span>
            )}
          </div>
        </div>

        {/* Copy button for assistant messages */}
        {!isUser && message.content && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 me-1" />
                {language === 'en' ? 'Copied' : 'تم النسخ'}
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 me-1" />
                {language === 'en' ? 'Copy' : 'نسخ'}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
};
