import { useLanguage } from "@/contexts/LanguageContext";

export function useRTL() {
  const { language, isRTL } = useLanguage();

  // Helper functions for RTL-aware styling
  const rtlClass = (ltrClass: string, rtlClass: string) => {
    return isRTL ? rtlClass : ltrClass;
  };

  const marginStart = (size: string) => {
    return isRTL ? `ml-${size}` : `mr-${size}`;
  };

  const marginEnd = (size: string) => {
    return isRTL ? `mr-${size}` : `ml-${size}`;
  };

  const paddingStart = (size: string) => {
    return isRTL ? `pl-${size}` : `pr-${size}`;
  };

  const paddingEnd = (size: string) => {
    return isRTL ? `pr-${size}` : `pl-${size}`;
  };

  const textAlign = () => {
    return isRTL ? 'text-right' : 'text-left';
  };

  const flexDirection = () => {
    return isRTL ? 'flex-row-reverse' : 'flex-row';
  };

  return {
    isRTL,
    language,
    rtlClass,
    marginStart,
    marginEnd,
    paddingStart,
    paddingEnd,
    textAlign,
    flexDirection,
  };
}