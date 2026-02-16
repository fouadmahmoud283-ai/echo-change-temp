import { createClient } from '@supabase/supabase-js';
import { corsHeaders } from '../../shared/cors.js';

interface NotificationRequest {
  user_id: string;
  type: "system" | "user" | "ai";
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, any>;
}

async function handler(req) {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = process.env["SUPABASE_URL"] ?? ''!;
    const supabaseServiceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? ''!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { user_id, type, title, message, link, metadata }: NotificationRequest = await req.json();

    console.log("Creating notification for user:", user_id);

    // Check user's notification preferences
    const { data: preferences, error: prefError } = await supabase
      .from("notification_preferences")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle();

    if (prefError) {
      console.error("Error fetching preferences:", prefError);
      throw prefError;
    }

    // If preferences exist, check if this notification type is enabled
    if (preferences) {
      const typesEnabled = preferences.notification_types as { system: boolean; user: boolean; ai: boolean };
      
      if (!preferences.in_app_enabled || !typesEnabled[type]) {
        console.log(`Notification type '${type}' disabled for user ${user_id}`);
        return new Response(
          JSON.stringify({ message: "Notification type disabled for user" }),
          { 
            status: 200, 
            headers: { ...corsHeaders, "Content-Type": "application/json" } 
          }
        );
      }
    }

    // Create the notification
    const { data: notification, error: insertError } = await supabase
      .from("notifications")
      .insert({
        user_id,
        type,
        title,
        message,
        link: link || null,
        metadata: metadata || {},
        is_read: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error creating notification:", insertError);
      throw insertError;
    }

    console.log("Notification created successfully:", notification.id);

    return new Response(
      JSON.stringify({ success: true, notification }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in create-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}

export default handler;
