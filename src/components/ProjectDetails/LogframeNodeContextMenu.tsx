import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Edit, Trash2, Plus, Copy } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LogframeItem } from '@/hooks/useLogframe';

interface LogframeNodeContextMenuProps {
  item: LogframeItem;
  children: React.ReactNode;
  onEdit: () => void;
  onDelete: () => void;
  onAddChild: () => void;
}

export default function LogframeNodeContextMenu({
  item,
  children,
  onEdit,
  onDelete,
  onAddChild,
}: LogframeNodeContextMenuProps) {
  const { language } = useLanguage();

  const getChildType = (parentType: string): string | null => {
    switch (parentType) {
      case 'Goal': return 'Outcome';
      case 'Outcome': return 'Output';
      case 'Output': return 'Activity';
      default: return null;
    }
  };

  const childType = getChildType(item.type);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={onEdit} className="cursor-pointer">
          <Edit className="mr-2 h-4 w-4" />
          {language === 'en' ? 'Edit' : 'تعديل'}
        </ContextMenuItem>
        
        {childType && (
          <ContextMenuItem onClick={onAddChild} className="cursor-pointer">
            <Plus className="mr-2 h-4 w-4" />
            {language === 'en' ? `Add ${childType}` : `إضافة ${childType === 'Outcome' ? 'نتيجة' : childType === 'Output' ? 'مخرج' : 'نشاط'}`}
          </ContextMenuItem>
        )}
        
        <ContextMenuSeparator />
        
        <ContextMenuItem 
          onClick={onDelete}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          {language === 'en' ? 'Delete' : 'حذف'}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
