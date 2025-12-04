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
    const { surveyId, questionId, analysisType, textResponses } = await req.json();

    if (!textResponses || textResponses.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No text responses provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build prompts based on analysis type
    let systemPrompt = '';
    let userPrompt = '';
    const combinedText = textResponses.join('\n---\n');

    if (analysisType === 'themes' || analysisType === 'all') {
      systemPrompt = `You are an expert qualitative researcher specializing in thematic analysis. Analyze the provided survey responses and identify recurring themes, patterns, and categories. Return your analysis as valid JSON.`;
      userPrompt = `Analyze the following survey responses and identify the main themes. For each theme, provide:
1. A name (in English)
2. An Arabic translation of the name
3. A brief description (in English)
4. An Arabic translation of the description
5. 2-3 example quotes from the responses
6. The frequency (how many responses mention this theme)

Survey Responses:
${combinedText}

Return ONLY valid JSON in this format:
{
  "themes": [
    {
      "name": "Theme Name",
      "name_ar": "اسم الموضوع",
      "description": "Brief description of what this theme represents",
      "description_ar": "وصف مختصر",
      "examples": ["quote1", "quote2"],
      "frequency": 5
    }
  ]
}`;
    } else if (analysisType === 'sentiment') {
      systemPrompt = `You are an expert in sentiment analysis. Analyze the emotional tone and sentiment of survey responses. Return your analysis as valid JSON.`;
      userPrompt = `Analyze the sentiment of each of the following survey responses. Classify each as positive, neutral, or negative, and provide a confidence score (0-1).

Survey Responses:
${combinedText}

Return ONLY valid JSON in this format:
{
  "sentiment": {
    "overall": "positive|neutral|negative",
    "breakdown": { "positive": 40, "neutral": 35, "negative": 25 },
    "details": [
      { "text": "original response", "sentiment": "positive", "confidence": 0.85 }
    ]
  }
}`;
    } else if (analysisType === 'key_phrases') {
      systemPrompt = `You are an expert at extracting key phrases and important terms from text. Identify the most significant and frequently occurring phrases.`;
      userPrompt = `Extract the most important and frequently occurring key phrases from these survey responses.

Survey Responses:
${combinedText}

Return ONLY valid JSON in this format:
{
  "keyPhrases": [
    { "phrase": "important phrase", "frequency": 10 }
  ]
}`;
    } else if (analysisType === 'summary') {
      systemPrompt = `You are an expert at summarizing qualitative data. Create concise, insightful summaries that capture the essence of survey responses.`;
      userPrompt = `Create a comprehensive summary of these survey responses. Highlight main findings, common concerns, and notable insights. Provide the summary in both English and Arabic.

Survey Responses:
${combinedText}

Return ONLY valid JSON in this format:
{
  "summary": {
    "en": "English summary here...",
    "ar": "ملخص بالعربية هنا..."
  }
}`;
    }

    console.log(`Analyzing ${textResponses.length} responses for ${analysisType}`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content in AI response');
    }

    // Parse the JSON response
    let parsedContent;
    try {
      // Extract JSON from potential markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      parsedContent = JSON.parse(jsonMatch[1].trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      throw new Error('Failed to parse AI response as JSON');
    }

    // Save insights to database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    let userId = null;
    if (authHeader) {
      const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
      userId = user?.id;
    }

    // Save each type of insight
    const insightTypes = Object.keys(parsedContent) as Array<'themes' | 'sentiment' | 'summary' | 'key_phrases'>;
    for (const type of insightTypes) {
      if (parsedContent[type]) {
        const mappedType = type === 'keyPhrases' ? 'key_phrases' : type;
        await supabase.from('survey_qualitative_insights').insert({
          survey_id: surveyId,
          question_id: questionId || null,
          insight_type: mappedType,
          content: parsedContent[type],
          generated_by: userId,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        });
      }
    }

    console.log('Analysis completed and saved');

    return new Response(
      JSON.stringify(parsedContent),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in analyze-qualitative:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
