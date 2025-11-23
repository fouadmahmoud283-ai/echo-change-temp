import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Calculator } from "lucide-react";
import { useDALYParameters, DALYParameter } from "@/hooks/useDALYParameters";
import { calculateDALY } from "@/utils/dalyQalyCalculations";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { ceaTranslations } from "@/translations/cea";

interface DALYParametersManagerProps {
  interventionId: string;
}

export function DALYParametersManager({ interventionId }: DALYParametersManagerProps) {
  const { language, isRTL } = useLanguage();
  const t = ceaTranslations[language];
  const { parameters, library, isLoading, addParameter, updateParameter, deleteParameter } = useDALYParameters(interventionId);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<DALYParameter>>({
    condition_name: "",
    disability_weight: 0,
    age_at_onset: 0,
    duration_years: 1,
    age_weighting_enabled: false,
    discount_rate: 0.03,
    life_expectancy: 80,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateParameter({ id: editingId, ...formData });
      setEditingId(null);
    } else {
      addParameter({ ...formData, intervention_id: interventionId } as Omit<DALYParameter, "id" | "created_at" | "updated_at">);
    }
    setFormData({
      condition_name: "",
      disability_weight: 0,
      age_at_onset: 0,
      duration_years: 1,
      age_weighting_enabled: false,
      discount_rate: 0.03,
      life_expectancy: 80,
    });
    setIsAdding(false);
  };

  const handleUseLibraryWeight = (conditionName: string) => {
    const libEntry = library?.find(l => l.condition_name === conditionName);
    if (libEntry) {
      setFormData({
        ...formData,
        condition_name: `${libEntry.condition_name}${libEntry.severity_level ? ` (${libEntry.severity_level})` : ''}`,
        disability_weight: libEntry.disability_weight,
      });
    }
  };

  if (isLoading) {
    return <div>{t.loadingParameters}...</div>;
  }

  return (
    <div className="space-y-4">
      <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
        <div>
          <h3 className="text-lg font-semibold">{t.dalyParameters}</h3>
          <p className="text-sm text-muted-foreground">
            {t.dalyParametersDescription}
          </p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} size="sm">
          <Plus className={`w-4 h-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
          {t.addParameter}
        </Button>
      </div>

      {(isAdding || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? t.editParameter : t.addParameter}</CardTitle>
            <CardDescription>
              {t.configureDisabilityWeights}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
              <div className="grid md:grid-cols-2 gap-4" dir={isRTL ? 'rtl' : 'ltr'}>
                <div className="space-y-2">
                  <Label>{t.conditionName}</Label>
                  <Input
                    value={formData.condition_name}
                    onChange={(e) => setFormData({ ...formData, condition_name: e.target.value })}
                    placeholder={t.conditionNamePlaceholder}
                    required
                  />
                  {library && library.length > 0 && (
                    <Select onValueChange={handleUseLibraryWeight}>
                      <SelectTrigger>
                        <SelectValue placeholder={t.orSelectFromLibrary} />
                      </SelectTrigger>
                      <SelectContent>
                        {library.map((item) => (
                          <SelectItem key={item.id} value={item.condition_name}>
                            {item.condition_name}
                            {item.severity_level && ` (${item.severity_level})`}
                            {" - "}{item.disability_weight}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t.disabilityWeight} (0-1)</Label>
                  <Input
                    type="number"
                    step="0.001"
                    min="0"
                    max="1"
                    value={formData.disability_weight}
                    onChange={(e) => setFormData({ ...formData, disability_weight: parseFloat(e.target.value) })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    {t.perfectHealthZero}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>{t.ageAtOnset}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.age_at_onset}
                    onChange={(e) => setFormData({ ...formData, age_at_onset: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.duration}</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.duration_years}
                    onChange={(e) => setFormData({ ...formData, duration_years: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.incidenceRate} {t.optionalField}</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={formData.incidence_rate || ""}
                    onChange={(e) => setFormData({ ...formData, incidence_rate: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder={t.per1000Population}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.mortalityRate} {t.optionalField}</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={formData.mortality_rate || ""}
                    onChange={(e) => setFormData({ ...formData, mortality_rate: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.discountRate}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.discount_rate}
                    onChange={(e) => setFormData({ ...formData, discount_rate: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.lifeExpectancy}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.life_expectancy}
                    onChange={(e) => setFormData({ ...formData, life_expectancy: parseFloat(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Switch
                  checked={formData.age_weighting_enabled}
                  onCheckedChange={(checked) => setFormData({ ...formData, age_weighting_enabled: checked })}
                />
                <Label>{t.ageWeighting} ({t.gbdMethodology})</Label>
              </div>

              <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Button type="submit">
                  {editingId ? t.edit : t.addParameter}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingId(null);
                    setFormData({
                      condition_name: "",
                      disability_weight: 0,
                      age_at_onset: 0,
                      duration_years: 1,
                      age_weighting_enabled: false,
                      discount_rate: 0.03,
                      life_expectancy: 80,
                    });
                  }}
                >
                  {t.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {parameters?.map((param) => {
          const calculation = calculateDALY(param);
          return (
            <Card key={param.id}>
              <CardHeader>
                <div className={`flex justify-between items-start ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <CardTitle className="text-base">{param.condition_name}</CardTitle>
                    <CardDescription className={`flex gap-2 mt-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <Badge variant="outline">{t.disabilityWeight}: {param.disability_weight}</Badge>
                      <Badge variant="outline">{t.duration}: {param.duration_years}y</Badge>
                      {param.age_weighting_enabled && <Badge>{t.ageWeighting}</Badge>}
                    </CardDescription>
                  </div>
                  <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setFormData(param);
                        setEditingId(param.id);
                        setIsAdding(false);
                      }}
                    >
                      {t.edit}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteParameter(param.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4" dir={isRTL ? 'rtl' : 'ltr'}>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.yld}</p>
                    <p className="text-lg font-semibold">{calculation.yld.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.yll}</p>
                    <p className="text-lg font-semibold">{calculation.yll.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.totalDaly}</p>
                    <p className="text-lg font-semibold">{calculation.totalDALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.dalyPer1000}</p>
                    <p className="text-lg font-semibold">{calculation.dalyPer1000.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {parameters && parameters.length === 0 && !isAdding && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{t.noParametersYet}</p>
            <p className="text-sm">{t.clickAddToStart}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
