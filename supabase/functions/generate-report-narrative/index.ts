import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reportData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build context from report data
    const context = buildReportContext(reportData);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are an expert report writer for NGO and development projects. Generate professional, data-driven narratives based on project metrics. Focus on:
- Key achievements and impact
- Challenges and lessons learned
- Trends and patterns in the data
- Recommendations for improvement
- Clear, concise language (200-300 words)`
          },
          {
            role: 'user',
            content: context
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const narrative = data.choices[0].message.content;

    return new Response(JSON.stringify({ narrative }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-report-narrative:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function buildReportContext(reportData: any): string {
  const sections = [];

  // Project Overview
  if (reportData.project) {
    sections.push(`Project: ${reportData.project.name}`);
    sections.push(`Status: ${reportData.project.status}`);
    sections.push(`Budget: ${reportData.project.currency} ${reportData.project.budget?.toLocaleString() || 'N/A'}`);
  }

  // Indicators
  if (reportData.indicators?.length > 0) {
    sections.push(`\nKey Indicators (${reportData.indicators.length} total):`);
    reportData.indicators.slice(0, 5).forEach((ind: any) => {
      sections.push(`- ${ind.name}: ${ind.actual_value || 0} / ${ind.target_value || 0} ${ind.unit || ''}`);
    });
  }

  // Beneficiaries
  if (reportData.beneficiaries?.length > 0) {
    const totalBeneficiaries = reportData.beneficiaries.reduce((sum: number, b: any) => sum + (b.count || 0), 0);
    sections.push(`\nBeneficiaries: ${totalBeneficiaries} people across ${reportData.beneficiaries.length} groups`);
  }

  // Financials
  if (reportData.financials) {
    const { totalBudget, totalExpenses, totalIncome, budgetUtilization } = reportData.financials;
    sections.push(`\nFinancials:`);
    sections.push(`- Budget Utilization: ${budgetUtilization?.toFixed(1)}%`);
    sections.push(`- Total Expenses: ${totalExpenses?.toLocaleString() || 0}`);
    sections.push(`- Total Income: ${totalIncome?.toLocaleString() || 0}`);
  }

  // Team
  if (reportData.team?.length > 0) {
    sections.push(`\nTeam: ${reportData.team.length} members`);
  }

  sections.push(`\nGenerate a comprehensive executive summary highlighting achievements, challenges, and recommendations based on this data.`);

  return sections.join('\n');
}
