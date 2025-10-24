import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ScheduledReport {
  id: string;
  project_id: string;
  report_template_id: string;
  frequency: 'weekly' | 'monthly' | 'quarterly';
  recipients: string[];
  next_run_date: string;
  is_active: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Processing scheduled reports...');

    // Get all active schedules that are due
    const now = new Date().toISOString();
    const { data: dueSchedules, error: fetchError } = await supabase
      .from('report_schedules')
      .select('*')
      .eq('is_active', true)
      .lte('next_run_date', now);

    if (fetchError) {
      throw fetchError;
    }

    console.log(`Found ${dueSchedules?.length || 0} due schedules`);

    for (const schedule of (dueSchedules || [])) {
      try {
        console.log(`Processing schedule ${schedule.id}`);

        // Fetch project data
        const { data: project } = await supabase
          .from('projects')
          .select('*')
          .eq('id', schedule.project_id)
          .single();

        if (!project) {
          console.error(`Project not found: ${schedule.project_id}`);
          continue;
        }

        // Fetch template
        const { data: template } = await supabase
          .from('report_templates')
          .select('*')
          .eq('id', schedule.report_template_id)
          .single();

        if (!template) {
          console.error(`Template not found: ${schedule.report_template_id}`);
          continue;
        }

        // Generate report data
        const reportData = await generateReportData(supabase, schedule.project_id, template);

        // Send email to recipients
        await sendReportEmail(schedule.recipients, project, reportData, template);

        // Calculate next run date
        const nextRunDate = calculateNextRunDate(schedule.frequency);

        // Update schedule
        await supabase
          .from('report_schedules')
          .update({
            last_run_date: now,
            next_run_date: nextRunDate,
          })
          .eq('id', schedule.id);

        console.log(`Successfully processed schedule ${schedule.id}`);
      } catch (error) {
        console.error(`Error processing schedule ${schedule.id}:`, error);
        
        // Update schedule with error
        await supabase
          .from('report_schedules')
          .update({
            last_run_date: now,
          })
          .eq('id', schedule.id);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: dueSchedules?.length || 0 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in process-scheduled-reports:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateReportData(supabase: any, projectId: string, template: any) {
  // Fetch all required data based on template sections
  const sections = template.sections || [];
  const data: any = { overview: {}, sections: {} };

  // Fetch project overview
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single();

  data.overview = {
    projectName: project?.name,
    projectDescription: project?.description,
    status: project?.status,
    generatedDate: new Date().toISOString(),
  };

  // Fetch indicators if included
  if (sections.includes('indicators')) {
    const { data: indicators } = await supabase
      .from('indicators')
      .select('*')
      .eq('project_id', projectId);
    data.sections.indicators = indicators || [];
  }

  // Fetch financials if included
  if (sections.includes('financials')) {
    const { data: expenses } = await supabase
      .from('financial_expenses')
      .select('*')
      .eq('project_id', projectId);
    
    const { data: income } = await supabase
      .from('financial_income')
      .select('*')
      .eq('project_id', projectId);

    data.sections.financials = {
      expenses: expenses || [],
      income: income || [],
    };
  }

  // Fetch beneficiaries if included
  if (sections.includes('beneficiaries')) {
    const { data: beneficiaries } = await supabase
      .from('beneficiaries')
      .select('*')
      .eq('project_id', projectId);
    data.sections.beneficiaries = beneficiaries || [];
  }

  return data;
}

async function sendReportEmail(recipients: string[], project: any, reportData: any, template: any) {
  const mailersendApiKey = Deno.env.get('MAILERSEND_API_KEY');
  
  if (!mailersendApiKey) {
    console.error('MAILERSEND_API_KEY not configured');
    return;
  }

  const emailBody = generateEmailBody(project, reportData, template);

  for (const recipient of recipients) {
    try {
      const response = await fetch('https://api.mailersend.com/v1/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mailersendApiKey}`,
        },
        body: JSON.stringify({
          from: {
            email: 'noreply@yourdomain.com',
            name: 'Project Reports',
          },
          to: [
            {
              email: recipient,
            },
          ],
          subject: `${template.name} - ${project.name}`,
          html: emailBody,
        }),
      });

      if (!response.ok) {
        console.error(`Failed to send email to ${recipient}:`, await response.text());
      } else {
        console.log(`Email sent successfully to ${recipient}`);
      }
    } catch (error) {
      console.error(`Error sending email to ${recipient}:`, error);
    }
  }
}

function generateEmailBody(project: any, reportData: any, template: any): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .section { margin-bottom: 20px; padding: 15px; background: white; border-radius: 8px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${template.name}</h1>
        </div>
        <div class="content">
          <div class="section">
            <h2>Project: ${project.name}</h2>
            <p>${project.description || ''}</p>
            <p><strong>Status:</strong> ${project.status}</p>
          </div>
          <div class="section">
            <p>Your scheduled report has been generated. Please log in to the system to view the full report.</p>
          </div>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function calculateNextRunDate(frequency: 'weekly' | 'monthly' | 'quarterly'): string {
  const now = new Date();
  
  switch (frequency) {
    case 'weekly':
      now.setDate(now.getDate() + 7);
      break;
    case 'monthly':
      now.setMonth(now.getMonth() + 1);
      break;
    case 'quarterly':
      now.setMonth(now.getMonth() + 3);
      break;
  }
  
  return now.toISOString();
}
