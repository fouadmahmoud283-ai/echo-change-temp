import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Search } from 'lucide-react';

interface Location {
  latitude: number;
  longitude: number;
  address: string;
  country: string;
  region?: string;
  city?: string;
}

interface LocationSelectorProps {
  value: Location | null;
  onChange: (location: Location | null) => void;
  children: React.ReactNode;
}

const countries = [
  { code: 'SA', name: 'Saudi Arabia', nameAr: 'المملكة العربية السعودية' },
  { code: 'AE', name: 'United Arab Emirates', nameAr: 'دولة الإمارات العربية المتحدة' },
  { code: 'EG', name: 'Egypt', nameAr: 'مصر' },
  { code: 'JO', name: 'Jordan', nameAr: 'الأردن' },
  { code: 'LB', name: 'Lebanon', nameAr: 'لبنان' },
  { code: 'MA', name: 'Morocco', nameAr: 'المغرب' },
  { code: 'TN', name: 'Tunisia', nameAr: 'تونس' },
];

const sampleLocations: Record<string, Location[]> = {
  SA: [
    {
      latitude: 24.7136,
      longitude: 46.6753,
      address: 'Riyadh, Saudi Arabia',
      country: 'Saudi Arabia',
      region: 'Riyadh Province',
      city: 'Riyadh'
    },
    {
      latitude: 21.3891,
      longitude: 39.8579,
      address: 'Jeddah, Saudi Arabia', 
      country: 'Saudi Arabia',
      region: 'Mecca Province',
      city: 'Jeddah'
    },
    {
      latitude: 26.3927,
      longitude: 50.0982,
      address: 'Dammam, Saudi Arabia',
      country: 'Saudi Arabia', 
      region: 'Eastern Province',
      city: 'Dammam'
    }
  ],
  AE: [
    {
      latitude: 25.2048,
      longitude: 55.2708,
      address: 'Dubai, UAE',
      country: 'United Arab Emirates',
      region: 'Dubai Emirate',
      city: 'Dubai'
    },
    {
      latitude: 24.4539,
      longitude: 54.3773,
      address: 'Abu Dhabi, UAE',
      country: 'United Arab Emirates',
      region: 'Abu Dhabi Emirate', 
      city: 'Abu Dhabi'
    }
  ],
  EG: [
    {
      latitude: 30.0444,
      longitude: 31.2357,
      address: 'Cairo, Egypt',
      country: 'Egypt',
      region: 'Cairo Governorate',
      city: 'Cairo'
    },
    {
      latitude: 31.2001,
      longitude: 29.9187,
      address: 'Alexandria, Egypt',
      country: 'Egypt',
      region: 'Alexandria Governorate',
      city: 'Alexandria'
    }
  ]
};

export default function LocationSelector({ value, onChange, children }: LocationSelectorProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [customLocation, setCustomLocation] = useState({
    address: '',
    latitude: '',
    longitude: ''
  });

  const filteredLocations = selectedCountry 
    ? (sampleLocations[selectedCountry] || []).filter(location =>
        location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        location.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        location.region?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleLocationSelect = (location: Location) => {
    onChange(location);
    setOpen(false);
  };

  const handleCustomLocationAdd = () => {
    if (customLocation.address && customLocation.latitude && customLocation.longitude) {
      const location: Location = {
        latitude: parseFloat(customLocation.latitude),
        longitude: parseFloat(customLocation.longitude),
        address: customLocation.address,
        country: selectedCountry ? countries.find(c => c.code === selectedCountry)?.name || 'Unknown' : 'Custom Location'
      };
      handleLocationSelect(location);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {language === 'en' ? 'Select Project Location' : 'اختر موقع المشروع'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Country Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {language === 'en' ? 'Country' : 'البلد'}
            </Label>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger>
                <SelectValue placeholder={language === 'en' ? 'Select a country' : 'اختر البلد'} />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {language === 'en' ? country.name : country.nameAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          {selectedCountry && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Search Locations' : 'البحث في المواقع'}
              </Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'en' ? 'Search cities or regions...' : 'البحث في المدن أو المناطق...'}
                  className="pl-8"
                />
              </div>
            </div>
          )}

          {/* Location List */}
          {selectedCountry && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Available Locations' : 'المواقع المتاحة'}
              </Label>
              <div className="space-y-2">
                {filteredLocations.map((location, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-accent"
                    onClick={() => handleLocationSelect(location)}
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">{location.city}</p>
                        <p className="text-xs text-muted-foreground">{location.region}</p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </div>
                  </div>
                ))}
                
                {filteredLocations.length === 0 && searchQuery && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    {language === 'en' ? 'No locations found' : 'لم يتم العثور على مواقع'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Custom Location Input */}
          {selectedCountry && (
            <div className="space-y-4 border-t pt-4">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Or Add Custom Location' : 'أو أضف موقعًا مخصصًا'}
              </Label>
              
              <div className="space-y-3">
                <Input
                  value={customLocation.address}
                  onChange={(e) => setCustomLocation(prev => ({ ...prev, address: e.target.value }))}
                  placeholder={language === 'en' ? 'Address or location name' : 'العنوان أو اسم الموقع'}
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    step="any"
                    value={customLocation.latitude}
                    onChange={(e) => setCustomLocation(prev => ({ ...prev, latitude: e.target.value }))}
                    placeholder={language === 'en' ? 'Latitude' : 'خط العرض'}
                  />
                  <Input
                    type="number"
                    step="any"
                    value={customLocation.longitude}
                    onChange={(e) => setCustomLocation(prev => ({ ...prev, longitude: e.target.value }))}
                    placeholder={language === 'en' ? 'Longitude' : 'خط الطول'}
                  />
                </div>
                
                <Button 
                  onClick={handleCustomLocationAdd}
                  disabled={!customLocation.address || !customLocation.latitude || !customLocation.longitude}
                  className="w-full"
                >
                  {language === 'en' ? 'Add Custom Location' : 'إضافة موقع مخصص'}
                </Button>
              </div>
            </div>
          )}

          {/* Current Selection Display */}
          {value && (
            <div className="space-y-2 border-t pt-4">
              <Label className="text-sm font-medium">
                {language === 'en' ? 'Current Selection' : 'الاختيار الحالي'}
              </Label>
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">{value.address}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            {language === 'en' ? 'Cancel' : 'إلغاء'}
          </Button>
          {value && (
            <Button onClick={() => {
              onChange(null);
              setOpen(false);
            }}>
              {language === 'en' ? 'Clear Selection' : 'مسح الاختيار'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}