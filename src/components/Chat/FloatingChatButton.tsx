import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatPanel } from './ChatPanel';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface FloatingChatButtonProps {
  projectId?: string;
}

export const FloatingChatButton = ({ projectId }: FloatingChatButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { language } = useLanguage();
  const isRTL = language === 'ar';

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <ChatPanel 
          projectId={projectId} 
          onClose={() => setIsOpen(false)} 
        />
      )}

      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 z-50 h-14 w-14 rounded-full shadow-lg",
          "bg-primary hover:bg-primary/90 text-primary-foreground",
          "transition-all duration-200 hover:scale-105",
          isRTL ? "left-6" : "right-6"
        )}
        size="icon"
        aria-label={isOpen 
          ? (language === 'en' ? 'Close chat' : 'إغلاق المحادثة')
          : (language === 'en' ? 'Open AI assistant' : 'فتح المساعد الذكي')
        }
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </Button>
    </>
  );
};
