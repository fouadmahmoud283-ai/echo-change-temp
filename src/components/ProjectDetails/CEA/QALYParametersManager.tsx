import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Heart } from "lucide-react";
import { useQALYParameters, QALYParameter } from "@/hooks/useQALYParameters";
import { calculateQALY } from "@/utils/dalyQalyCalculations";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { ceaTranslations } from "@/translations/cea";

interface QALYParametersManagerProps {
  interventionId: string;
}

export function QALYParametersManager({ interventionId }: QALYParametersManagerProps) {
  const { language, isRTL } = useLanguage();
  const t = ceaTranslations[language];
  const { parameters, library, isLoading, addParameter, updateParameter, deleteParameter } = useQALYParameters(interventionId);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<QALYParameter>>({
    health_state_name: "",
    utility_score: 0,
    baseline_utility: 0,
    duration_years: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateParameter({ id: editingId, ...formData });
      setEditingId(null);
    } else {
      addParameter({ ...formData, intervention_id: interventionId } as Omit<QALYParameter, "id" | "created_at" | "updated_at">);
    }
    setFormData({
      health_state_name: "",
      utility_score: 0,
      baseline_utility: 0,
      duration_years: 1,
    });
    setIsAdding(false);
  };

  const handleUseLibraryUtility = (healthStateName: string) => {
    const libEntry = library?.find(l => l.health_state_name === healthStateName);
    if (libEntry) {
      setFormData({
        ...formData,
        health_state_name: libEntry.health_state_name,
        utility_score: libEntry.utility_score,
        measurement_method: libEntry.measurement_instrument,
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
          <h3 className="text-lg font-semibold">{t.qalyParameters}</h3>
          <p className="text-sm text-muted-foreground">
            {t.qalyParametersDescription}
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
              {t.configureUtilityScores}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
              <div className="grid md:grid-cols-2 gap-4" dir={isRTL ? 'rtl' : 'ltr'}>
                <div className="space-y-2">
                  <Label>{t.healthStateName}</Label>
                  <Input
                    value={formData.health_state_name}
                    onChange={(e) => setFormData({ ...formData, health_state_name: e.target.value })}
                    placeholder={t.healthStatePlaceholder}
                    required
                  />
                  {library && library.length > 0 && (
                    <Select onValueChange={handleUseLibraryUtility}>
                      <SelectTrigger>
                        <SelectValue placeholder={t.orSelectFromLibrary} />
                      </SelectTrigger>
                      <SelectContent>
                        {library.map((item) => (
                          <SelectItem key={item.id} value={item.health_state_name}>
                            {item.health_state_name} - {item.utility_score}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t.utilityScore} (0-1)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.utility_score}
                    onChange={(e) => setFormData({ ...formData, utility_score: parseFloat(e.target.value) })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    {t.deathZero}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>{t.baselineUtility} {t.optionalField}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={formData.baseline_utility || ""}
                    onChange={(e) => setFormData({ ...formData, baseline_utility: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder={t.preInterventionUtility}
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
                  <Label>{t.populationAffected} {t.optionalField}</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.population_affected || ""}
                    onChange={(e) => setFormData({ ...formData, population_affected: e.target.value ? parseInt(e.target.value) : undefined })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t.measurementMethod} {t.optionalField}</Label>
                  <Input
                    value={formData.measurement_method || ""}
                    onChange={(e) => setFormData({ ...formData, measurement_method: e.target.value })}
                    placeholder={t.measurementPlaceholder}
                  />
                </div>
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
                      health_state_name: "",
                      utility_score: 0,
                      baseline_utility: 0,
                      duration_years: 1,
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
          const calculation = calculateQALY(param);
          return (
            <Card key={param.id}>
              <CardHeader>
                <div className={`flex justify-between items-start ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div>
                    <CardTitle className="text-base">{param.health_state_name}</CardTitle>
                    <CardDescription className={`flex gap-2 mt-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <Badge variant="outline">{t.utilityScore}: {param.utility_score}</Badge>
                      <Badge variant="outline">{t.duration}: {param.duration_years}y</Badge>
                      {param.measurement_method && (
                        <Badge variant="secondary">{param.measurement_method}</Badge>
                      )}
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
                    <p className="text-sm text-muted-foreground">{t.baselineQaly}</p>
                    <p className="text-lg font-semibold">{calculation.baselineQALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.interventionQaly}</p>
                    <p className="text-lg font-semibold">{calculation.interventionQALY.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.qalyGained}</p>
                    <p className="text-lg font-semibold text-green-600">{calculation.qalyGained.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t.perPerson}</p>
                    <p className="text-lg font-semibold">{calculation.qalyPerPerson.toFixed(3)}</p>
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
            <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{t.noParametersYet}</p>
            <p className="text-sm">{t.clickAddToStart}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
