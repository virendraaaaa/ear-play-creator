import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const uploadPath = formData.get('uploadPath') as string || 'audio-uploads';
    const fileName = formData.get('fileName') as string || file.name;

    if (!file) {
      console.error('No file provided in request');
      return new Response(
        JSON.stringify({ success: false, error: 'No file provided' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    console.log(`Uploading file: ${fileName}, size: ${file.size} bytes`);

    // Create form data for KIE API
    const kieFormData = new FormData();
    kieFormData.append('file', file);
    kieFormData.append('uploadPath', uploadPath);
    kieFormData.append('fileName', fileName);

    const response = await fetch('https://kieai.redpandaai.co/api/file-stream-upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KIE_API_KEY}`,
      },
      body: kieFormData,
    });

    const result = await response.json();
    console.log('KIE API upload response:', JSON.stringify(result));

    if (!response.ok) {
      console.error('KIE API error:', result);
      return new Response(
        JSON.stringify({ success: false, error: result.msg || 'Upload failed' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: response.status }
      );
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in upload-file function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
