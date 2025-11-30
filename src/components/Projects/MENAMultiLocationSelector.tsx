import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, MapPin, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MENA_COUNTRIES, type MENALocation } from '@/data/menaLocations';

interface MENAMultiLocationSelectorProps {
  value: MENALocation | null;
  onChange: (location: MENALocation | null) => void;
  children?: React.ReactNode;
}

export default function MENAMultiLocationSelector({ value, onChange, children }: MENAMultiLocationSelectorProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>(value?.country || '');
  const [expandedRegions, setExpandedRegions] = useState<Set<string>>(new Set());
  
  const [selectedRegions, setSelectedRegions] = useState<Map<string, Set<string>>>(
    new Map(value?.regions?.map(r => [r.region, new Set(r.districts.map(d => d.district))]) || [])
  );

  const currentCountryData = useMemo(() => 
    MENA_COUNTRIES.find(c => c.name === selectedCountry),
    [selectedCountry]
  );

  const filteredRegions = useMemo(() => {
    if (!currentCountryData) return [];
    if (!searchQuery) return currentCountryData.regions;
    
    const query = searchQuery.toLowerCase();
    return currentCountryData.regions.filter(reg => 
      reg.name.toLowerCase().includes(query) || 
      reg.nameAr.includes(query) ||
      reg.districts.some(dist => dist.toLowerCase().includes(query))
    );
  }, [currentCountryData, searchQuery]);

  const handleRegionToggle = (regionName: string) => {
    setSelectedRegions(prev => {
      const newMap = new Map(prev);
      if (newMap.has(regionName)) {
        newMap.delete(regionName);
        setExpandedRegions(prev => {
          const newSet = new Set(prev);
          newSet.delete(regionName);
          return newSet;
        });
      } else {
        newMap.set(regionName, new Set());
        setExpandedRegions(prev => new Set(prev).add(regionName));
      }
      return newMap;
    });
  };

  const handleDistrictToggle = (regionName: string, district: string) => {
    setSelectedRegions(prev => {
      const newMap = new Map(prev);
      const districts = newMap.get(regionName) || new Set();
      
      if (districts.has(district)) {
        districts.delete(district);
      } else {
        districts.add(district);
      }
      
      if (districts.size === 0) {
        newMap.delete(regionName);
      } else {
        newMap.set(regionName, districts);
      }
      
      return newMap;
    });
  };

  const handleSelectAllDistricts = (regionName: string, allDistricts: string[]) => {
    setSelectedRegions(prev => {
      const newMap = new Map(prev);
      const districts = newMap.get(regionName) || new Set();
      
      if (districts.size === allDistricts.length) {
        newMap.delete(regionName);
      } else {
        newMap.set(regionName, new Set(allDistricts));
      }
      
      return newMap;
    });
  };

  const toggleRegionExpansion = (regionName: string) => {
    setExpandedRegions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(regionName)) {
        newSet.delete(regionName);
      } else {
        newSet.add(regionName);
      }
      return newSet;
    });
  };

  const handleSave = () => {
    if (!selectedCountry || selectedRegions.size === 0) {
      onChange(null);
    } else {
      const countryData = MENA_COUNTRIES.find(c => c.name === selectedCountry)!;
      const location: MENALocation = {
        country: selectedCountry,
        countryAr: countryData.nameAr,
        regions: Array.from(selectedRegions.entries()).map(([reg, districts]) => {
          const regData = countryData.regions.find(r => r.name === reg)!;
          return {
            region: reg,
            regionAr: regData.nameAr,
            districts: Array.from(districts).map(dist => ({
              district: dist,
              districtAr: dist, // Use same name for now, can be enhanced
            })),
          };
        }),
      };
      onChange(location);
    }
    setOpen(false);
  };

  const handleClearAll = () => {
    setSelectedRegions(new Map());
    setExpandedRegions(new Set());
  };

  const handleRemoveRegion = (regionName: string) => {
    setSelectedRegions(prev => {
      const newMap = new Map(prev);
      newMap.delete(regionName);
      return newMap;
    });
  };

  const totalDistrictsCount = useMemo(() => {
    return Array.from(selectedRegions.values()).reduce((sum, districts) => sum + districts.size, 0);
  }, [selectedRegions]);

  const getLocationDisplay = () => {
    if (!value || !value.regions || value.regions.length === 0) {
      return language === 'en' ? 'Select locations' : 'اختر المواقع';
    }

    const countryName = language === 'en' ? value.country : value.countryAr;
    const regionNames = value.regions.map(r => language === 'en' ? r.region : r.regionAr);
    
    if (regionNames.length <= 2) {
      return `${countryName}: ${regionNames.join(', ')}`;
    }
    return language === 'en' 
      ? `${countryName}: ${regionNames[0]}, ${regionNames[1]} (+${regionNames.length - 2} more)`
      : `${countryName}: ${regionNames[0]}, ${regionNames[1]} (+${regionNames.length - 2} أخرى)`;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" className="w-full justify-start">
            <MapPin className="h-4 w-4 mr-2" />
            {getLocationDisplay()}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Select Project Locations (MENA Region)' : 'اختر مواقع المشروع (منطقة الشرق الأوسط وشمال أفريقيا)'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Country Selection */}
          <div className="space-y-2">
            <Label>{language === 'en' ? 'Country' : 'الدولة'} *</Label>
            <Select value={selectedCountry} onValueChange={(val) => {
              setSelectedCountry(val);
              setSelectedRegions(new Map());
              setExpandedRegions(new Set());
              setSearchQuery('');
            }}>
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select a country' : 'اختر دولة'} />
              </SelectTrigger>
              <SelectContent>
                {MENA_COUNTRIES.map((country) => (
                  <SelectItem key={country.name} value={country.name}>
                    {language === 'en' ? country.name : country.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCountry && (
            <>
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={language === 'en' ? 'Search regions or districts...' : 'البحث عن المناطق أو الأحياء...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Selected Summary */}
              {selectedRegions.size > 0 && (
                <div className="p-4 border rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-medium">
                      {language === 'en' 
                        ? `Selected: ${selectedRegions.size} regions, ${totalDistrictsCount} districts`
                        : `المحدد: ${selectedRegions.size} منطقة، ${totalDistrictsCount} حي`
                      }
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleClearAll}>
                      {language === 'en' ? 'Clear All' : 'مسح الكل'}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {Array.from(selectedRegions.entries()).map(([reg, districts]) => {
                      const regData = currentCountryData!.regions.find(r => r.name === reg)!;
                      return (
                        <div key={reg} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="font-medium">
                              {language === 'en' ? reg : regData.nameAr} ({districts.size})
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveRegion(reg)}
                              className="h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-1 ml-2">
                            {Array.from(districts).map(dist => (
                              <Badge key={dist} variant="outline" className="text-xs">
                                {dist}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Regions List */}
              <ScrollArea className="h-[400px] border rounded-lg">
                <div className="p-4 space-y-4">
                  {filteredRegions.map((reg) => {
                    const isRegionSelected = selectedRegions.has(reg.name);
                    const selectedDistricts = selectedRegions.get(reg.name) || new Set();
                    const allDistrictsSelected = selectedDistricts.size === reg.districts.length;
                    const isExpanded = expandedRegions.has(reg.name);

                    return (
                      <div key={reg.name} className="space-y-2 pb-4 border-b last:border-b-0">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`reg-${reg.name}`}
                            checked={isRegionSelected}
                            onCheckedChange={() => handleRegionToggle(reg.name)}
                          />
                          <Label
                            htmlFor={`reg-${reg.name}`}
                            className="text-base font-semibold cursor-pointer flex-1"
                          >
                            {language === 'en' ? reg.name : reg.nameAr}
                          </Label>
                          {isRegionSelected && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleSelectAllDistricts(reg.name, reg.districts)}
                                className="text-xs"
                              >
                                {allDistrictsSelected 
                                  ? (language === 'en' ? 'Unselect All' : 'إلغاء تحديد الكل')
                                  : (language === 'en' ? 'Select All' : 'تحديد الكل')
                                }
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleRegionExpansion(reg.name)}
                                className="h-8 w-8 p-0"
                              >
                                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </Button>
                            </>
                          )}
                        </div>

                        {isRegionSelected && isExpanded && (
                          <div className="ml-6 grid grid-cols-2 gap-2">
                            {reg.districts.map((dist) => (
                              <div key={dist} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`dist-${reg.name}-${dist}`}
                                  checked={selectedDistricts.has(dist)}
                                  onCheckedChange={() => handleDistrictToggle(reg.name, dist)}
                                />
                                <Label
                                  htmlFor={`dist-${reg.name}-${dist}`}
                                  className="text-sm cursor-pointer"
                                >
                                  {dist}
                                </Label>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button onClick={handleSave} disabled={!selectedCountry || selectedRegions.size === 0}>
            {language === 'en' ? 'Save Selection' : 'حفظ التحديد'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export type { MENALocation };
