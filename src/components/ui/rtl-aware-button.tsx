import * as React from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface RTLAwareButtonProps extends React.ComponentProps<typeof Button> {
  direction?: 'left' | 'right' | 'none';
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  children: React.ReactNode;
}

export function RTLAwareButton({
  direction = 'none',
  iconStart,
  iconEnd,
  children,
  className,
  ...props
}: RTLAwareButtonProps) {
  const { language } = useLanguage();
  const isRTL = language === 'ar';

  // Handle directional icons
  const getDirectionalIcon = (dir: 'left' | 'right') => {
    if (dir === 'left') {
      return isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />;
    } else {
      return isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />;
    }
  };

  const startIcon = direction !== 'none' ? getDirectionalIcon(direction) : iconStart;
  const endIcon = iconEnd;

  return (
    <Button className={className} {...props}>
      {startIcon && <span className="mr-2">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-2">{endIcon}</span>}
    </Button>
  );
}