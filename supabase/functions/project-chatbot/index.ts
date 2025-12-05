import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, projectId, organizationId, language = 'en' } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Get auth token from request
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create Supabase client with user's auth token
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Build context from project data
    let projectContext = "";
    
    if (projectId) {
      // Fetch project details
      const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();
      
      if (project) {
        projectContext += `\n## Current Project: ${project.name}
- Description: ${project.description || 'N/A'}
- Status: ${project.status}
- Budget: ${project.budget ? `${project.budget} ${project.currency || 'USD'}` : 'Not set'}
- Duration: ${project.start_date} to ${project.end_date}
- Donor: ${project.donor || 'N/A'}
- SDGs: ${project.sdgs?.join(', ') || 'None'}`;

        // Fetch beneficiaries
        const { data: beneficiaries } = await supabase
          .from('beneficiaries')
          .select('*')
          .eq('project_id', projectId);
        
        if (beneficiaries?.length) {
          const totalCount = beneficiaries.reduce((sum, b) => sum + (b.count || 0), 0);
          projectContext += `\n\n## Beneficiaries (Total: ${totalCount})`;
          beneficiaries.forEach(b => {
            projectContext += `\n- ${b.group_name}: ${b.count || 0} (${b.category || 'General'})`;
          });
        }

        // Fetch indicators
        const { data: indicators } = await supabase
          .from('indicators')
          .select('*')
          .eq('project_id', projectId);
        
        if (indicators?.length) {
          projectContext += `\n\n## Indicators (${indicators.length} total)`;
          indicators.slice(0, 10).forEach(ind => {
            projectContext += `\n- ${ind.name}: Current=${ind.actual_value || 'N/A'}, Target=${ind.target_value || 'N/A'} (${ind.type})`;
          });
        }

        // Fetch financial summary
        const { data: expenses } = await supabase
          .from('financial_expenses')
          .select('amount, category')
          .eq('project_id', projectId);
        
        const { data: income } = await supabase
          .from('financial_income')
          .select('amount, source')
          .eq('project_id', projectId);
        
        if (expenses?.length || income?.length) {
          const totalExpenses = expenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
          const totalIncome = income?.reduce((sum, i) => sum + (i.amount || 0), 0) || 0;
          projectContext += `\n\n## Financial Summary
- Total Income: ${totalIncome}
- Total Expenses: ${totalExpenses}
- Net: ${totalIncome - totalExpenses}`;
          
          if (expenses?.length) {
            const byCategory: Record<string, number> = {};
            expenses.forEach(e => {
              byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
            });
            projectContext += `\n- Expenses by category: ${Object.entries(byCategory).map(([k, v]) => `${k}: ${v}`).join(', ')}`;
          }
        }

        // Fetch team
        const { data: team } = await supabase
          .from('project_team')
          .select(`
            user_id,
            role_id,
            roles(name),
            profiles:user_id(name)
          `)
          .eq('project_id', projectId);
        
        if (team?.length) {
          projectContext += `\n\n## Team (${team.length} members)`;
          team.forEach((member: any) => {
            const memberName = member.profiles?.name || 'Unknown';
            const roleName = member.roles?.name || 'Team Member';
            projectContext += `\n- ${memberName} (${roleName})`;
          });
        }

        // Fetch surveys summary
        const { data: surveys } = await supabase
          .from('surveys')
          .select('id, title, status')
          .eq('project_id', projectId);
        
        if (surveys?.length) {
          projectContext += `\n\n## Surveys (${surveys.length} total)`;
          for (const survey of surveys.slice(0, 5)) {
            const { count } = await supabase
              .from('survey_responses')
              .select('*', { count: 'exact', head: true })
              .eq('survey_id', survey.id);
            projectContext += `\n- ${survey.title}: ${survey.status} (${count || 0} responses)`;
          }
        }
      }
    }

    // Fetch organization's projects list if no specific project
    if (!projectId && organizationId) {
      const { data: projects } = await supabase
        .from('projects')
        .select('id, name, status, budget, start_date, end_date')
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (projects?.length) {
        projectContext += `\n## Your Projects (${projects.length} total)`;
        projects.forEach(p => {
          projectContext += `\n- ${p.name}: ${p.status} (Budget: ${p.budget || 'N/A'})`;
        });
      }
    }

    const systemPrompt = `You are InPakt AI Assistant, helping users understand their project data and impact metrics.

${language === 'ar' ? 'IMPORTANT: Respond in Arabic (العربية) as the user is using Arabic interface.' : 'Respond in English.'}

You have access to the following project data:
${projectContext || 'No project data available. The user may need to select a project first.'}

Guidelines:
- Be concise and data-driven in your responses
- If asked about data not available, explain what information you do have
- Help users understand their project progress, beneficiaries, indicators, and financials
- Provide insights and suggestions when appropriate
- Format numbers clearly and use bullet points for lists
- If the user asks about a specific project and none is selected, suggest they navigate to that project first`;

    console.log("Calling Lovable AI with context length:", projectContext.length);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("project-chatbot error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
