import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ceaTranslations } from "@/translations/cea";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import type { CEAAnalysis, CEAIntervention } from "@/types/cea";
import type { CEACalculationResult, ICERResult, SensitivityResult } from "@/utils/ceaCalculations";

interface CEAReportGeneratorProps {
  analysis: CEAAnalysis;
  results: {
    cerResults: CEACalculationResult[];
    icerResults: ICERResult[];
  };
  interventions: CEAIntervention[];
  sensitivityResults?: {
    baseCase: CEACalculationResult;
    results: SensitivityResult[];
    mostInfluential?: SensitivityResult;
  } | null;
}

export const CEAReportGenerator = ({
  analysis,
  results,
  interventions,
  sensitivityResults
}: CEAReportGeneratorProps) => {
  const { language } = useLanguage();
  const t = ceaTranslations[language];

  const generatePDF = async () => {
    try {
      toast.loading("Generating PDF report...");
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = margin;

      // Helper to add page if needed
      const checkPageBreak = (requiredSpace: number) => {
        if (yPosition + requiredSpace > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // Title
      pdf.setFontSize(20);
      pdf.setFont(undefined, 'bold');
      pdf.text('Cost-Effectiveness Analysis Report', margin, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'normal');
      pdf.text(analysis.analysis_name, margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPosition);
      yPosition += 15;

      // Executive Summary
      checkPageBreak(30);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('Executive Summary', margin, yPosition);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      
      const summary = [
        `Analysis Type: ${analysis.analysis_type}`,
        `Time Horizon: ${analysis.time_horizon}`,
        `Discount Rate: ${(analysis.discount_rate || 0) * 100}%`,
        `Perspective: ${analysis.perspective}`,
        `Interventions Analyzed: ${results.cerResults.length}`,
      ];
      
      summary.forEach(line => {
        checkPageBreak(6);
        pdf.text(line, margin, yPosition);
        yPosition += 6;
      });
      yPosition += 10;

      // Cost-Effectiveness Ratios
      checkPageBreak(40);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('Cost-Effectiveness Ratios (CER)', margin, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      
      results.cerResults.forEach((cer, index) => {
        checkPageBreak(25);
        const intervention = interventions.find(i => i.id === cer.interventionId);
        
        pdf.setFont(undefined, 'bold');
        pdf.text(`${index + 1}. ${intervention?.name || 'Unknown'}`, margin, yPosition);
        yPosition += 6;
        
        pdf.setFont(undefined, 'normal');
        pdf.text(`Total Cost: $${cer.totalCost.toLocaleString()}`, margin + 5, yPosition);
        yPosition += 5;
        pdf.text(`Total Outcome: ${cer.totalOutcome.toFixed(2)}`, margin + 5, yPosition);
        yPosition += 5;
        pdf.text(`CER: $${cer.cer.toFixed(2)} per unit outcome`, margin + 5, yPosition);
        yPosition += 8;
      });
      yPosition += 5;

      // Incremental Analysis
      if (results.icerResults.length > 0) {
        checkPageBreak(40);
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        pdf.text('Incremental Cost-Effectiveness Analysis', margin, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        
        results.icerResults.forEach((icer, index) => {
          checkPageBreak(30);
          const intA = interventions.find(i => i.name === icer.interventionA);
          const intB = interventions.find(i => i.name === icer.interventionB);
          
          pdf.setFont(undefined, 'bold');
          pdf.text(`${index + 1}. ${intB?.name} vs ${intA?.name}`, margin, yPosition);
          yPosition += 6;
          
          pdf.setFont(undefined, 'normal');
          pdf.text(`Incremental Cost: $${icer.incrementalCost.toLocaleString()}`, margin + 5, yPosition);
          yPosition += 5;
          pdf.text(`Incremental Outcome: ${icer.incrementalOutcome.toFixed(2)}`, margin + 5, yPosition);
          yPosition += 5;
          
          if (icer.icer !== null) {
            pdf.text(`ICER: $${icer.icer.toFixed(2)} per additional unit`, margin + 5, yPosition);
          } else {
            pdf.text(`ICER: N/A (see interpretation)`, margin + 5, yPosition);
          }
          yPosition += 5;
          
          pdf.text(`Interpretation: ${icer.interpretation}`, margin + 5, yPosition);
          yPosition += 8;
        });
        yPosition += 5;
      }

      // Dominance Analysis
      checkPageBreak(40);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('Dominance Analysis', margin, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      
      const dominant = results.cerResults.filter(r => r.dominance === 'dominant');
      const dominated = results.cerResults.filter(r => r.dominance === 'dominated');
      
      if (dominant.length > 0) {
        pdf.setFont(undefined, 'bold');
        pdf.text('Dominant Interventions:', margin, yPosition);
        yPosition += 6;
        pdf.setFont(undefined, 'normal');
        
        dominant.forEach(d => {
          checkPageBreak(6);
          const intervention = interventions.find(i => i.id === d.interventionId);
          pdf.text(`• ${intervention?.name} (CER: $${d.cer.toFixed(2)})`, margin + 5, yPosition);
          yPosition += 5;
        });
        yPosition += 5;
      }
      
      if (dominated.length > 0) {
        checkPageBreak(10);
        pdf.setFont(undefined, 'bold');
        pdf.text('Dominated Interventions:', margin, yPosition);
        yPosition += 6;
        pdf.setFont(undefined, 'normal');
        
        dominated.forEach(d => {
          checkPageBreak(6);
          const intervention = interventions.find(i => i.id === d.interventionId);
          pdf.text(`• ${intervention?.name} (CER: $${d.cer.toFixed(2)})`, margin + 5, yPosition);
          yPosition += 5;
        });
        yPosition += 5;
      }

      // Sensitivity Analysis
      if (sensitivityResults && sensitivityResults.results.length > 0) {
        checkPageBreak(40);
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        pdf.text('Sensitivity Analysis', margin, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        pdf.text(`Base Case CER: $${sensitivityResults.baseCase.cer.toFixed(2)}`, margin, yPosition);
        yPosition += 10;
        
        pdf.setFont(undefined, 'bold');
        pdf.text('Parameter Variations:', margin, yPosition);
        yPosition += 6;
        pdf.setFont(undefined, 'normal');
        
        sensitivityResults.results.forEach(result => {
          checkPageBreak(15);
          pdf.text(result.parameterName, margin, yPosition);
          yPosition += 5;
          pdf.text(`  Low: $${result.lowCER.toFixed(2)} (${result.lowValue})`, margin + 5, yPosition);
          yPosition += 5;
          pdf.text(`  High: $${result.highCER.toFixed(2)} (${result.highValue})`, margin + 5, yPosition);
          yPosition += 5;
          pdf.text(`  Impact: $${result.impact.toFixed(2)}`, margin + 5, yPosition);
          yPosition += 7;
        });
        
        if (sensitivityResults.mostInfluential) {
          checkPageBreak(10);
          pdf.setFont(undefined, 'bold');
          pdf.text(`Most Influential Parameter: ${sensitivityResults.mostInfluential.parameterName}`, margin, yPosition);
          yPosition += 6;
          pdf.setFont(undefined, 'normal');
          pdf.text(`Impact Range: $${sensitivityResults.mostInfluential.impact.toFixed(2)}`, margin + 5, yPosition);
          yPosition += 10;
        }
      }

      // Recommendations
      checkPageBreak(50);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('Recommendations', margin, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      
      const recommendations: string[] = [];
      
      if (dominant.length > 0) {
        const topIntervention = interventions.find(i => i.id === dominant[0].interventionId);
        recommendations.push(
          `1. Prioritize ${topIntervention?.name} as it demonstrates dominance with lower costs and better outcomes.`
        );
      }
      
      if (results.cerResults.length > 0) {
        const sortedByEfficiency = [...results.cerResults].sort((a, b) => a.cer - b.cer);
        const mostEfficient = interventions.find(i => i.id === sortedByEfficiency[0].interventionId);
        recommendations.push(
          `2. ${mostEfficient?.name} offers the best value at $${sortedByEfficiency[0].cer.toFixed(2)} per unit outcome.`
        );
      }
      
      if (dominated.length > 0) {
        recommendations.push(
          `3. Consider revising or discontinuing dominated interventions to optimize resource allocation.`
        );
      }
      
      if (sensitivityResults?.mostInfluential) {
        recommendations.push(
          `4. Focus on improving ${sensitivityResults.mostInfluential.parameterName} as it has the highest impact on cost-effectiveness.`
        );
      }
      
      recommendations.push(
        `5. Conduct regular monitoring and evaluation to track actual costs and outcomes against projections.`
      );
      
      recommendations.forEach(rec => {
        const lines = pdf.splitTextToSize(rec, pageWidth - 2 * margin);
        checkPageBreak(lines.length * 6);
        pdf.text(lines, margin, yPosition);
        yPosition += lines.length * 6 + 3;
      });

      // Save PDF
      pdf.save(`CEA_Report_${analysis.analysis_name}_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.dismiss();
      toast.success("PDF report generated successfully");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.dismiss();
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t.generateReport}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {t.generateReportDesc}
          </p>
        </div>
        <Button onClick={generatePDF} className="gap-2">
          <Download className="h-4 w-4" />
          {t.downloadPDF}
        </Button>
      </div>
    </div>
  );
};
