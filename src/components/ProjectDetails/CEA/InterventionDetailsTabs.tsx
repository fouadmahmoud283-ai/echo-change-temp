import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DALYParametersManager } from "./DALYParametersManager";
import { QALYParametersManager } from "./QALYParametersManager";
import { WellbeingDashboard } from "./WellbeingDashboard";
import { Calculator, Activity, Heart, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ceaTranslations } from "@/translations/cea";

interface InterventionDetailsTabsProps {
  interventionId: string;
  projectId: string;
}

export function InterventionDetailsTabs({ interventionId, projectId }: InterventionDetailsTabsProps) {
  const { language, isRTL } = useLanguage();
  const t = ceaTranslations[language];

  return (
    <Tabs defaultValue="daly" className="w-full" dir={isRTL ? "rtl" : "ltr"}>
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="daly" className="flex items-center gap-2">
          <Activity className="w-4 h-4" />
          <span className="hidden sm:inline">{t.dalyTab}</span>
        </TabsTrigger>
        <TabsTrigger value="qaly" className="flex items-center gap-2">
          <Heart className="w-4 h-4" />
          <span className="hidden sm:inline">{t.qalyTab}</span>
        </TabsTrigger>
        <TabsTrigger value="wellbeing" className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">{t.wellbeingTab}</span>
        </TabsTrigger>
        <TabsTrigger value="analysis" className="flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          <span className="hidden sm:inline">{t.summaryTab}</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="daly" className="mt-4">
        <DALYParametersManager interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="qaly" className="mt-4">
        <QALYParametersManager interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="wellbeing" className="mt-4">
        <WellbeingDashboard projectId={projectId} interventionId={interventionId} />
      </TabsContent>

      <TabsContent value="analysis" className="mt-4">
        <div className="text-center py-8 text-muted-foreground">
          <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>{t.summaryMessage}</p>
          <p className="text-sm mt-2">{t.useCEADashboard}</p>
        </div>
      </TabsContent>
    </Tabs>
  );
}
