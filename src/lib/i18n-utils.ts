import { useLanguage } from '@/contexts/LanguageContext';

export function useI18nFormatters() {
  const { language } = useLanguage();

  const formatCurrency = (amount: number, currency: string) => {
    const locale = language === 'en' ? 'en-US' : 'ar-SA';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (value: number, options?: Intl.NumberFormatOptions) => {
    const locale = language === 'en' ? 'en-US' : 'ar-SA';
    return new Intl.NumberFormat(locale, options).format(value);
  };

  const formatDate = (dateString: string | Date, options?: Intl.DateTimeFormatOptions) => {
    const locale = language === 'en' ? 'en-US' : 'ar-SA';
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options
    };
    
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString(locale, defaultOptions);
  };

  const formatPercentage = (value: number) => {
    const locale = language === 'en' ? 'en-US' : 'ar-SA';
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value / 100);
  };

  return {
    formatCurrency,
    formatNumber,
    formatDate,
    formatPercentage,
  };
}