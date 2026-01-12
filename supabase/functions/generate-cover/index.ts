import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateCoverRequest {
  uploadUrl: string;
  prompt: string;
  customMode: boolean;
  instrumental: boolean;
  model: 'V4' | 'V4_5' | 'V4_5PLUS' | 'V4_5ALL' | 'V5';
  callBackUrl: string;
  style?: string;
  title?: string;
  negativeTags?: string;
  vocalGender?: 'm' | 'f';
  styleWeight?: number;
  weirdnessConstraint?: number;
  audioWeight?: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const KIE_API_KEY = Deno.env.get('KIE_API_KEY');
    
    if (!KIE_API_KEY) {
      console.error('KIE_API_KEY is not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'API key not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    const body: GenerateCoverRequest = await req.json();
    console.log('Generate cover request:', JSON.stringify(body));

    // Validate required fields
    if (!body.uploadUrl) {
      return new Response(
        JSON.stringify({ success: false, error: 'uploadUrl is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    if (!body.prompt && (body.customMode === false || !body.instrumental)) {
      return new Response(
        JSON.stringify({ success: false, error: 'prompt is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Build request payload based on mode
    const payload: Record<string, unknown> = {
      uploadUrl: body.uploadUrl,
      customMode: body.customMode ?? false,
      instrumental: body.instrumental ?? false,
      model: body.model || 'V4',
      callBackUrl: body.callBackUrl,
    };

    if (body.prompt) payload.prompt = body.prompt;
    if (body.customMode && body.style) payload.style = body.style;
    if (body.customMode && body.title) payload.title = body.title;
    if (body.negativeTags) payload.negativeTags = body.negativeTags;
    if (body.vocalGender) payload.vocalGender = body.vocalGender;
    if (body.styleWeight !== undefined) payload.styleWeight = body.styleWeight;
    if (body.weirdnessConstraint !== undefined) payload.weirdnessConstraint = body.weirdnessConstraint;
    if (body.audioWeight !== undefined) payload.audioWeight = body.audioWeight;

    console.log('Sending to KIE API:', JSON.stringify(payload));

    const response = await fetch('https://api.kie.ai/api/v1/generate/upload-cover', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KIE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log('KIE API generate response:', JSON.stringify(result));

    if (!response.ok || result.code !== 200) {
      console.error('KIE API error:', result);
      return new Response(
        JSON.stringify({ success: false, error: result.msg || 'Generation failed', data: result }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: response.status }
      );
    }

    return new Response(
      JSON.stringify({ success: true, ...result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-cover function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
