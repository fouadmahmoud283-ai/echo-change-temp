import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, MapPin, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EgyptLocation {
  governorates: Array<{
    governorate: string;
    governorateAr: string;
    cities: string[];
  }>;
  country: 'Egypt';
}

interface EgyptMultiLocationSelectorProps {
  value: EgyptLocation | null;
  onChange: (location: EgyptLocation | null) => void;
  children?: React.ReactNode;
}

interface GovernorateData {
  name: string;
  nameAr: string;
  cities: string[];
}

const EGYPT_GOVERNORATES: GovernorateData[] = [
  { name: 'Cairo', nameAr: 'القاهرة', cities: ['Cairo', 'Heliopolis', 'Nasr City', 'Maadi', 'Helwan', 'New Cairo'] },
  { name: 'Giza', nameAr: 'الجيزة', cities: ['Giza', '6th of October', 'Sheikh Zayed', 'Dokki', 'Mohandessin'] },
  { name: 'Alexandria', nameAr: 'الإسكندرية', cities: ['Alexandria', 'Borg El Arab', 'Agami', 'Montaza'] },
  { name: 'Dakahlia', nameAr: 'الدقهلية', cities: ['Mansoura', 'Mit Ghamr', 'Talkha', 'Dekernes'] },
  { name: 'Red Sea', nameAr: 'البحر الأحمر', cities: ['Hurghada', 'Safaga', 'Marsa Alam', 'Qusier'] },
  { name: 'Beheira', nameAr: 'البحيرة', cities: ['Damanhur', 'Rashid', 'Kafr El Dawwar', 'Edko'] },
  { name: 'Fayoum', nameAr: 'الفيوم', cities: ['Fayoum', 'Tamiya', 'Ibshaway', 'Sinnuris'] },
  { name: 'Gharbia', nameAr: 'الغربية', cities: ['Tanta', 'Mahalla El Kubra', 'Zefta', 'Samanoud'] },
  { name: 'Ismailia', nameAr: 'الإسماعيلية', cities: ['Ismailia', 'Fayed', 'Qantara'] },
  { name: 'Menofia', nameAr: 'المنوفية', cities: ['Shibin El Kom', 'Menouf', 'Ashmoun', 'Quwaysna'] },
  { name: 'Minya', nameAr: 'المنيا', cities: ['Minya', 'Mallawi', 'Samalut', 'Matay'] },
  { name: 'Qalyubia', nameAr: 'القليوبية', cities: ['Banha', 'Qalyub', 'Shubra El Kheima', 'Khanka'] },
  { name: 'New Valley', nameAr: 'الوادي الجديد', cities: ['Kharga', 'Dakhla', 'Farafra', 'Balat'] },
  { name: 'Suez', nameAr: 'السويس', cities: ['Suez', 'Ain Sokhna'] },
  { name: 'Aswan', nameAr: 'أسوان', cities: ['Aswan', 'Kom Ombo', 'Edfu', 'Daraw'] },
  { name: 'Assiut', nameAr: 'أسيوط', cities: ['Assiut', 'Abnub', 'Manfalut', 'El Qusiya'] },
  { name: 'Beni Suef', nameAr: 'بني سويف', cities: ['Beni Suef', 'Nasser', 'Fashn', 'Biba'] },
  { name: 'Port Said', nameAr: 'بورسعيد', cities: ['Port Said', 'Port Fouad'] },
  { name: 'Damietta', nameAr: 'دمياط', cities: ['Damietta', 'New Damietta', 'Ras El Bar', 'Faraskur'] },
  { name: 'Sharqia', nameAr: 'الشرقية', cities: ['Zagazig', '10th of Ramadan', 'Bilbeis', 'Minya El Qamh'] },
  { name: 'South Sinai', nameAr: 'جنوب سيناء', cities: ['Sharm El Sheikh', 'Dahab', 'Nuweiba', 'Saint Catherine'] },
  { name: 'Kafr El Sheikh', nameAr: 'كفر الشيخ', cities: ['Kafr El Sheikh', 'Desouk', 'Fuwwah', 'Metobis'] },
  { name: 'Matrouh', nameAr: 'مطروح', cities: ['Marsa Matrouh', 'Alamein', 'Siwa', 'Sidi Barani'] },
  { name: 'Luxor', nameAr: 'الأقصر', cities: ['Luxor', 'Esna', 'Armant'] },
  { name: 'Qena', nameAr: 'قنا', cities: ['Qena', 'Nag Hammadi', 'Qus', 'Naqada'] },
  { name: 'North Sinai', nameAr: 'شمال سيناء', cities: ['Arish', 'Rafah', 'Sheikh Zuweid', 'Bir al-Abd'] },
  { name: 'Sohag', nameAr: 'سوهاج', cities: ['Sohag', 'Akhmim', 'Girga', 'Dar El Salam'] },
];

export default function EgyptMultiLocationSelector({ value, onChange, children }: EgyptMultiLocationSelectorProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGovernorates, setSelectedGovernorates] = useState<Map<string, Set<string>>>(
    new Map(value?.governorates?.map(g => [g.governorate, new Set(g.cities)]) || [])
  );

  const filteredGovernorates = useMemo(() => {
    if (!searchQuery) return EGYPT_GOVERNORATES;
    const query = searchQuery.toLowerCase();
    return EGYPT_GOVERNORATES.filter(gov => 
      gov.name.toLowerCase().includes(query) || 
      gov.nameAr.includes(query) ||
      gov.cities.some(city => city.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  const handleGovernorateToggle = (governorate: string) => {
    setSelectedGovernorates(prev => {
      const newMap = new Map(prev);
      if (newMap.has(governorate)) {
        newMap.delete(governorate);
      } else {
        newMap.set(governorate, new Set());
      }
      return newMap;
    });
  };

  const handleCityToggle = (governorate: string, city: string) => {
    setSelectedGovernorates(prev => {
      const newMap = new Map(prev);
      const cities = newMap.get(governorate) || new Set();
      
      if (cities.has(city)) {
        cities.delete(city);
      } else {
        cities.add(city);
      }
      
      if (cities.size === 0) {
        newMap.delete(governorate);
      } else {
        newMap.set(governorate, cities);
      }
      
      return newMap;
    });
  };

  const handleSelectAllCities = (governorate: string, allCities: string[]) => {
    setSelectedGovernorates(prev => {
      const newMap = new Map(prev);
      const cities = newMap.get(governorate) || new Set();
      
      if (cities.size === allCities.length) {
        // All selected, so unselect all
        newMap.delete(governorate);
      } else {
        // Select all
        newMap.set(governorate, new Set(allCities));
      }
      
      return newMap;
    });
  };

  const handleSave = () => {
    if (selectedGovernorates.size === 0) {
      onChange(null);
    } else {
      const location: EgyptLocation = {
        country: 'Egypt',
        governorates: Array.from(selectedGovernorates.entries()).map(([gov, cities]) => {
          const govData = EGYPT_GOVERNORATES.find(g => g.name === gov)!;
          return {
            governorate: gov,
            governorateAr: govData.nameAr,
            cities: Array.from(cities),
          };
        }),
      };
      onChange(location);
    }
    setOpen(false);
  };

  const handleClearAll = () => {
    setSelectedGovernorates(new Map());
  };

  const handleRemoveGovernorate = (governorate: string) => {
    setSelectedGovernorates(prev => {
      const newMap = new Map(prev);
      newMap.delete(governorate);
      return newMap;
    });
  };

  const totalCitiesCount = useMemo(() => {
    return Array.from(selectedGovernorates.values()).reduce((sum, cities) => sum + cities.size, 0);
  }, [selectedGovernorates]);

  const getLocationDisplay = () => {
    if (!value || !value.governorates || value.governorates.length === 0) {
      return language === 'en' ? 'Select locations' : 'اختر المواقع';
    }

    const govNames = value.governorates.map(g => language === 'en' ? g.governorate : g.governorateAr);
    if (govNames.length <= 2) {
      return govNames.join(', ');
    }
    return language === 'en' 
      ? `${govNames[0]}, ${govNames[1]} (+${govNames.length - 2} more)`
      : `${govNames[0]}, ${govNames[1]} (+${govNames.length - 2} أخrى)`;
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
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Select Egyptian Project Locations' : 'اختر مواقع المشروع في مصر'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={language === 'en' ? 'Search governorates or cities...' : 'البحث عن المحافظات أو المدن...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Selected Summary */}
          {selectedGovernorates.size > 0 && (
            <div className="p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium">
                  {language === 'en' 
                    ? `Selected: ${selectedGovernorates.size} governorates, ${totalCitiesCount} cities`
                    : `المحدد: ${selectedGovernorates.size} محافظة، ${totalCitiesCount} مدينة`
                  }
                </div>
                <Button variant="ghost" size="sm" onClick={handleClearAll}>
                  {language === 'en' ? 'Clear All' : 'مسح الكل'}
                </Button>
              </div>
              <div className="space-y-2">
                {Array.from(selectedGovernorates.entries()).map(([gov, cities]) => {
                  const govData = EGYPT_GOVERNORATES.find(g => g.name === gov)!;
                  return (
                    <div key={gov} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-medium">
                          {language === 'en' ? gov : govData.nameAr} ({cities.size})
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveGovernorate(gov)}
                          className="h-6 w-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-1 ml-2">
                        {Array.from(cities).map(city => (
                          <Badge key={city} variant="outline" className="text-xs">
                            {city}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Governorates List */}
          <ScrollArea className="h-[400px] border rounded-lg">
            <div className="p-4 space-y-4">
              {filteredGovernorates.map((gov) => {
                const isGovernorateSelected = selectedGovernorates.has(gov.name);
                const selectedCities = selectedGovernorates.get(gov.name) || new Set();
                const allCitiesSelected = selectedCities.size === gov.cities.length;

                return (
                  <div key={gov.name} className="space-y-2 pb-4 border-b last:border-b-0">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`gov-${gov.name}`}
                        checked={isGovernorateSelected}
                        onCheckedChange={() => handleGovernorateToggle(gov.name)}
                      />
                      <Label
                        htmlFor={`gov-${gov.name}`}
                        className="text-base font-semibold cursor-pointer flex-1"
                      >
                        {language === 'en' ? gov.name : gov.nameAr}
                      </Label>
                      {isGovernorateSelected && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSelectAllCities(gov.name, gov.cities)}
                          className="text-xs"
                        >
                          {allCitiesSelected 
                            ? (language === 'en' ? 'Unselect All' : 'إلغاء تحديد الكل')
                            : (language === 'en' ? 'Select All' : 'تحديد الكل')
                          }
                        </Button>
                      )}
                    </div>

                    {isGovernorateSelected && (
                      <div className="ml-6 grid grid-cols-2 gap-2">
                        {gov.cities.map((city) => (
                          <div key={city} className="flex items-center space-x-2">
                            <Checkbox
                              id={`city-${gov.name}-${city}`}
                              checked={selectedCities.has(city)}
                              onCheckedChange={() => handleCityToggle(gov.name, city)}
                            />
                            <Label
                              htmlFor={`city-${gov.name}-${city}`}
                              className="text-sm cursor-pointer"
                            >
                              {city}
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          <Button onClick={handleSave}>
            {language === 'en' ? 'Save Selection' : 'حفظ التحديد'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
