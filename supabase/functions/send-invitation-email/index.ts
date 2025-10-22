import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { MailerSend, EmailParams, Sender, Recipient } from "npm:mailersend@2.2.1";

const mailerSend = new MailerSend({
  apiKey: Deno.env.get("MAILERSEND_API_KEY") || "",
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvitationEmailRequest {
  email: string;
  name: string;
  organizationName: string;
  temporaryPassword: string;
  language: 'en' | 'ar';
  loginUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, name, organizationName, temporaryPassword, language, loginUrl }: InvitationEmailRequest = await req.json();

    console.log(`Sending invitation email to ${email} in ${language}`);

    const isArabic = language === 'ar';
    
    const subject = isArabic 
      ? `مرحباً بك في ${organizationName} - منصة إنباكت`
      : `Welcome to ${organizationName} - Inpakt Platform`;

    const html = isArabic ? `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .credentials { background: white; padding: 20px; border-right: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
          .password { font-size: 24px; font-weight: bold; color: #667eea; letter-spacing: 2px; margin: 10px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; border-right: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>مرحباً ${name}!</h1>
        </div>
        <div class="content">
          <p>تمت دعوتك للانضمام إلى <strong>${organizationName}</strong> على منصة إنباكت.</p>
          
          <div class="credentials">
            <p><strong>بيانات تسجيل الدخول المؤقتة:</strong></p>
            <p>البريد الإلكتروني: <strong>${email}</strong></p>
            <p>كلمة المرور المؤقتة:</p>
            <div class="password">${temporaryPassword}</div>
          </div>

          <div class="warning">
            <strong>⚠️ مهم:</strong> يرجى تغيير كلمة المرور بعد أول تسجيل دخول.
          </div>

          <div style="text-align: center;">
            <a href="${loginUrl}" class="button">تسجيل الدخول الآن</a>
          </div>

          <p>إذا كنت بحاجة إلى مساعدة، يرجى الاتصال بنا.</p>
        </div>
        <div class="footer">
          <p>© 2024 منصة إنباكت - منصة تتبع التأثير الاجتماعي</p>
        </div>
      </body>
      </html>
    ` : `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .credentials { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px; }
          .password { font-size: 24px; font-weight: bold; color: #667eea; letter-spacing: 2px; margin: 10px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Welcome ${name}!</h1>
        </div>
        <div class="content">
          <p>You have been invited to join <strong>${organizationName}</strong> on the Inpakt Platform.</p>
          
          <div class="credentials">
            <p><strong>Your temporary login credentials:</strong></p>
            <p>Email: <strong>${email}</strong></p>
            <p>Temporary Password:</p>
            <div class="password">${temporaryPassword}</div>
          </div>

          <div class="warning">
            <strong>⚠️ IMPORTANT:</strong> Please change your password after your first login.
          </div>

          <div style="text-align: center;">
            <a href="${loginUrl}" class="button">Login Now</a>
          </div>

          <p>If you need help, please contact us.</p>
        </div>
        <div class="footer">
          <p>© 2024 Inpakt Platform - Social Impact Tracking Platform</p>
        </div>
      </body>
      </html>
    `;

    const sentFrom = new Sender("MS_v28lJN@test-r83ql3pqkjxgzw1j.mlsender.net", "Inpakt Platform");
    const recipients = [new Recipient(email, name)];

    const emailParams = new EmailParams()
      .setFrom(sentFrom)
      .setTo(recipients)
      .setSubject(subject)
      .setHtml(html);

    const emailResponse = await mailerSend.email.send(emailParams);

    console.log("Invitation email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-invitation-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);