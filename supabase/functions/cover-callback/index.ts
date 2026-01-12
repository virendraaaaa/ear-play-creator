import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body = await req.json();
    console.log('Received callback from KIE API:', JSON.stringify(body));

    const { code, msg, data } = body;

    if (!data || !data.task_id) {
      console.error('Invalid callback data - missing task_id');
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid callback data' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    const taskId = data.task_id;
    const callbackType = data.callbackType;
    const tracks = data.data || [];

    console.log(`Processing callback for task ${taskId}, type: ${callbackType}, code: ${code}`);

    // Determine status based on callback type and code
    let status: string;
    if (code !== 200) {
      status = 'error';
    } else {
      switch (callbackType) {
        case 'text':
          status = 'text_complete';
          break;
        case 'first':
          status = 'first_track';
          break;
        case 'complete':
          status = 'complete';
          break;
        case 'error':
          status = 'error';
          break;
        default:
          status = 'processing';
      }
    }

    // Update the task in the database
    const { error: updateError } = await supabase
      .from('cover_tasks')
      .update({
        status,
        message: msg,
        callback_type: callbackType,
        tracks: tracks.length > 0 ? tracks : null,
        updated_at: new Date().toISOString(),
      })
      .eq('task_id', taskId);

    if (updateError) {
      console.error('Error updating task:', updateError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to update task' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    console.log(`Task ${taskId} updated successfully with status: ${status}`);

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in cover-callback function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
