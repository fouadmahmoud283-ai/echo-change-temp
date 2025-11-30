import type { MENALocation } from '@/components/Projects/MENAMultiLocationSelector';

export function formatProjectLocation(location: any, language: 'en' | 'ar' = 'en', maxDisplay: number = 2): string {
  if (!location) {
    return language === 'en' ? 'Not specified' : 'غير محدد';
  }

  // Check if it's the new MENA 3-level format (Country → Region → District)
  if (typeof location === 'object' && location.country && location.regions && Array.isArray(location.regions)) {
    const menaLoc = location as MENALocation;
    const countryName = language === 'en' ? menaLoc.country : menaLoc.countryAr;
    const regionNames = menaLoc.regions.map(r => language === 'en' ? r.region : r.regionAr);
    
    if (regionNames.length === 0) {
      return countryName;
    }
    
    if (regionNames.length <= maxDisplay) {
      return `${countryName}: ${regionNames.join(', ')}`;
    }
    
    return language === 'en' 
      ? `${countryName}: ${regionNames.slice(0, maxDisplay).join(', ')} (+${regionNames.length - maxDisplay} more)`
      : `${countryName}: ${regionNames.slice(0, maxDisplay).join(', ')} (+${regionNames.length - maxDisplay} أخرى)`;
  }

  // Check if it's the old EgyptLocation format with governorates (2-level)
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
  // Handle MENA 3-level format
  if (location && location.regions && Array.isArray(location.regions)) {
    const regions = location.regions;
    if (regions.length <= 2) {
      return null;
    }

    return regions.map((reg: any) => {
      const regName = language === 'en' ? reg.region : reg.regionAr;
      const districtCount = reg.districts?.length || 0;
      return `${regName} (${districtCount} ${language === 'en' ? 'districts' : 'حي'})`;
    }).join('\n');
  }

  // Handle old Egypt 2-level format
  if (!location || !location.governorates || !Array.isArray(location.governorates)) {
    return null;
  }

  const govs = location.governorates;
  if (govs.length <= 2) {
    return null;
  }

  return govs.map((gov: any) => {
    const govName = language === 'en' ? gov.governorate : gov.governorateAr;
    const cityCount = gov.cities?.length || 0;
    return `${govName} (${cityCount} ${language === 'en' ? 'cities' : 'مدينة'})`;
  }).join('\n');
}
