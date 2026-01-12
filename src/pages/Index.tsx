import { useState, useEffect } from "react";
import { Music4, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import FileUpload from "@/components/FileUpload";
import GenerationForm, { GenerationSettings } from "@/components/GenerationForm";
import TaskStatus from "@/components/TaskStatus";
import AudioPlayer from "@/components/AudioPlayer";

interface Track {
  id: string;
  audio_url: string;
  image_url?: string;
  title?: string;
  tags?: string;
  duration?: number;
}

interface Task {
  id: string;
  task_id: string;
  status: string;
  message?: string;
  callback_type?: string;
  tracks?: Track[];
}

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);

  // Subscribe to realtime updates for the current task
  useEffect(() => {
    if (!currentTask?.task_id) return;

    console.log("Setting up realtime subscription for task:", currentTask.task_id);

    const channel = supabase
      .channel(`task-${currentTask.task_id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "cover_tasks",
          filter: `task_id=eq.${currentTask.task_id}`,
        },
        (payload) => {
          console.log("Received realtime update:", payload);
          const newData = payload.new as Task;
          setCurrentTask({
            ...currentTask,
            status: newData.status,
            message: newData.message,
            callback_type: newData.callback_type,
            tracks: newData.tracks,
          });

          if (newData.status === "complete") {
            toast.success("🎵 Your music cover is ready!");
            setIsGenerating(false);
          } else if (newData.status === "error") {
            toast.error(newData.message || "Generation failed");
            setIsGenerating(false);
          }
        }
      )
      .subscribe();

    return () => {
      console.log("Cleaning up realtime subscription");
      supabase.removeChannel(channel);
    };
  }, [currentTask?.task_id]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setUploadedUrl(null);
    setCurrentTask(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setUploadedUrl(null);
    setCurrentTask(null);
  };

  const uploadFile = async (): Promise<string | null> => {
    if (!selectedFile) return null;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("uploadPath", "audio-covers");
      formData.append("fileName", `${Date.now()}-${selectedFile.name}`);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/upload-file`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: formData,
        }
      );

      const result = await response.json();
      console.log("Upload result:", result);

      if (!result.success && !result.data?.downloadUrl) {
        throw new Error(result.error || "Upload failed");
      }

      const url = result.data?.downloadUrl;
      setUploadedUrl(url);
      toast.success("File uploaded successfully!");
      return url;
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload file");
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerate = async (settings: GenerationSettings) => {
    setIsGenerating(true);
    setCurrentTask(null);

    try {
      // First upload the file if not already uploaded
      let audioUrl = uploadedUrl;
      if (!audioUrl) {
        audioUrl = await uploadFile();
        if (!audioUrl) {
          setIsGenerating(false);
          return;
        }
      }

      // Get the callback URL
      const callbackUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cover-callback`;

      console.log("Generating cover with settings:", settings);
      console.log("Callback URL:", callbackUrl);

      // Call the generate-cover function
      const { data: generateResult, error: generateError } = await supabase.functions.invoke(
        "generate-cover",
        {
          body: {
            uploadUrl: audioUrl,
            prompt: settings.prompt,
            customMode: settings.customMode,
            instrumental: settings.instrumental,
            model: settings.model,
            callBackUrl: callbackUrl,
            style: settings.style || undefined,
            title: settings.title || undefined,
            negativeTags: settings.negativeTags || undefined,
            vocalGender: settings.vocalGender || undefined,
            styleWeight: settings.styleWeight,
            weirdnessConstraint: settings.weirdnessConstraint,
            audioWeight: settings.audioWeight,
          },
        }
      );

      if (generateError) {
        throw generateError;
      }

      console.log("Generate result:", generateResult);

      if (!generateResult?.success || !generateResult?.data?.taskId) {
        throw new Error(generateResult?.error || "Failed to start generation");
      }

      const taskId = generateResult.data.taskId;

      // Save task to database
      const { data: savedTask, error: saveError } = await supabase
        .from("cover_tasks")
        .insert({
          task_id: taskId,
          upload_url: audioUrl,
          prompt: settings.prompt,
          custom_mode: settings.customMode,
          instrumental: settings.instrumental,
          model: settings.model,
          style: settings.style || null,
          title: settings.title || null,
          negative_tags: settings.negativeTags || null,
          vocal_gender: settings.vocalGender || null,
          style_weight: settings.styleWeight,
          weirdness_constraint: settings.weirdnessConstraint,
          audio_weight: settings.audioWeight,
          status: "processing",
        })
        .select()
        .single();

      if (saveError) {
        console.error("Error saving task:", saveError);
      }

      setCurrentTask({
        id: savedTask?.id || "",
        task_id: taskId,
        status: "processing",
      });

      toast.success("Generation started! Please wait...");
    } catch (error) {
      console.error("Generation error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate cover");
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />

        <div className="container relative mx-auto px-4 py-12 md:py-20">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-primary p-3 shadow-glow-primary">
                <Music4 className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                Music Cover Generator
              </h1>
            </div>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Transform your audio with AI-powered cover generation. Upload your track,
              customize the style, and let AI create a stunning cover version.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-20">
        <div className="mx-auto max-w-3xl space-y-8">
          {/* Step 1: Upload */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
                1
              </span>
              <h2 className="text-xl font-semibold text-foreground">
                Upload Your Audio
              </h2>
            </div>
            <FileUpload
              onFileSelect={handleFileSelect}
              isUploading={isUploading}
              selectedFile={selectedFile}
              onClear={handleClearFile}
            />
          </section>

          {/* Step 2: Configure */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
                2
              </span>
              <h2 className="text-xl font-semibold text-foreground">
                Configure Generation
              </h2>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <GenerationForm
                onSubmit={handleGenerate}
                isGenerating={isGenerating || isUploading}
                disabled={!selectedFile}
              />
            </div>
          </section>

          {/* Status */}
          {currentTask && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Generation Status
                </h2>
              </div>
              <TaskStatus
                status={currentTask.status}
                message={currentTask.message}
                callbackType={currentTask.callback_type}
              />
            </section>
          )}

          {/* Results */}
          {currentTask?.status === "complete" && currentTask.tracks && currentTask.tracks.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Music4 className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Your Generated Cover
                </h2>
              </div>
              <AudioPlayer tracks={currentTask.tracks} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
