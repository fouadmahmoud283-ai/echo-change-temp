import type { EgyptLocation } from '@/components/Projects/EgyptMultiLocationSelector';

export function formatProjectLocation(location: any, language: 'en' | 'ar' = 'en', maxDisplay: number = 2): string {
  if (!location) {
    return language === 'en' ? 'Not specified' : 'غير محدد';
  }

  // Check if it's the new EgyptLocation format with governorates
  if (typeof location === 'object' && location.governorates && Array.isArray(location.governorates)) {
    const govs = location.governorates;
    const names = govs.map((g: any) => language === 'en' ? g.governorate : g.governorateAr);
    
    if (names.length === 0) {
      return language === 'en' ? 'Not specified' : 'غير محدد';
    }
    
    if (names.length <= maxDisplay) {
      return names.join(', ');
    }
    
    return language === 'en' 
      ? `${names.slice(0, maxDisplay).join(', ')} (+${names.length - maxDisplay} more)`
      : `${names.slice(0, maxDisplay).join(', ')} (+${names.length - maxDisplay} أخرى)`;
  }

  // Fallback for old location format
  if (typeof location === 'object') {
    if (location.city && location.country) {
      return `${location.city}, ${location.country}`;
    }
    return location.city || location.address || location.country || (language === 'en' ? 'Location' : 'الموقع');
  }

  // If it's a string
  if (typeof location === 'string') {
    return location;
  }

  return language === 'en' ? 'Not specified' : 'غير محدد';
}

export function getLocationTooltip(location: any, language: 'en' | 'ar' = 'en'): string | null {
  if (!location || !location.governorates || !Array.isArray(location.governorates)) {
    return null;
  }

  const govs = location.governorates;
  if (govs.length <= 2) {
    return null; // No need for tooltip if showing all
  }

  return govs.map((gov: any) => {
    const govName = language === 'en' ? gov.governorate : gov.governorateAr;
    const cityCount = gov.cities?.length || 0;
    return `${govName} (${cityCount} ${language === 'en' ? 'cities' : 'مدينة'})`;
  }).join('\n');
}
