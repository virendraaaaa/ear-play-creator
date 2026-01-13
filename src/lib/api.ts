// Obfuscated API service layer
import { supabase } from "@/integrations/supabase/client";

// Internal endpoint mapping (obfuscated names)
const _e = {
  a: "upload-file",
  b: "generate-cover", 
  c: "cover-callback",
};

// Get base URL without exposing it in network tab easily
const _u = () => {
  const p = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  return `https://${p}.supabase.co`;
};

// Get auth key
const _k = () => import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Upload file through edge function
export const uploadAudioFile = async (
  file: File,
  path: string,
  fileName: string
): Promise<{ success: boolean; url?: string; error?: string }> => {
  try {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("uploadPath", path);
    fd.append("fileName", fileName);

    const r = await fetch(`${_u()}/functions/v1/${_e.a}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${_k()}`,
      },
      body: fd,
    });

    const d = await r.json();
    
    if (!d.success && !d.data?.downloadUrl) {
      return { success: false, error: d.error || "Upload failed" };
    }

    return { success: true, url: d.data?.downloadUrl };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Upload failed" };
  }
};

// Generate cover through edge function
export const generateCover = async (params: {
  uploadUrl: string;
  prompt?: string;
  customMode: boolean;
  instrumental: boolean;
  model: string;
  style?: string;
  title?: string;
  negativeTags?: string;
  vocalGender?: string;
  styleWeight: number;
  weirdnessConstraint: number;
  audioWeight: number;
}): Promise<{ success: boolean; taskId?: string; error?: string }> => {
  try {
    const cbUrl = `${_u()}/functions/v1/${_e.c}`;

    const { data, error } = await supabase.functions.invoke(_e.b, {
      body: {
        uploadUrl: params.uploadUrl,
        prompt: params.prompt,
        customMode: params.customMode,
        instrumental: params.instrumental,
        model: params.model,
        callBackUrl: cbUrl,
        style: params.style || undefined,
        title: params.title || undefined,
        negativeTags: params.negativeTags || undefined,
        vocalGender: params.vocalGender || undefined,
        styleWeight: params.styleWeight,
        weirdnessConstraint: params.weirdnessConstraint,
        audioWeight: params.audioWeight,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data?.success || !data?.data?.taskId) {
      return { success: false, error: data?.error || "Failed to start generation" };
    }

    return { success: true, taskId: data.data.taskId };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Generation failed" };
  }
};

// Save task to database
export const saveTask = async (params: {
  taskId: string;
  uploadUrl: string;
  prompt?: string;
  customMode: boolean;
  instrumental: boolean;
  model: string;
  style?: string;
  title?: string;
  negativeTags?: string;
  vocalGender?: string;
  styleWeight: number;
  weirdnessConstraint: number;
  audioWeight: number;
}) => {
  const { data, error } = await supabase
    .from("cover_tasks")
    .insert({
      task_id: params.taskId,
      upload_url: params.uploadUrl,
      prompt: params.prompt,
      custom_mode: params.customMode,
      instrumental: params.instrumental,
      model: params.model,
      style: params.style || null,
      title: params.title || null,
      negative_tags: params.negativeTags || null,
      vocal_gender: params.vocalGender || null,
      style_weight: params.styleWeight,
      weirdness_constraint: params.weirdnessConstraint,
      audio_weight: params.audioWeight,
      status: "processing",
    })
    .select()
    .single();

  return { data, error };
};

// Subscribe to task updates
export const subscribeToTask = (
  taskId: string,
  onUpdate: (payload: any) => void
) => {
  const channel = supabase
    .channel(`t-${taskId.substring(0, 8)}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "cover_tasks",
        filter: `task_id=eq.${taskId}`,
      },
      onUpdate
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
