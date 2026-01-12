import { CheckCircle2, Clock, Loader2, AlertCircle, Music } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskStatusProps {
  status: string;
  message?: string;
  callbackType?: string;
}

const TaskStatus = ({ status, message, callbackType }: TaskStatusProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case "pending":
        return {
          icon: Clock,
          color: "text-muted-foreground",
          bgColor: "bg-muted",
          label: "Pending",
          description: "Waiting to start...",
        };
      case "uploading":
        return {
          icon: Loader2,
          color: "text-primary",
          bgColor: "bg-primary/20",
          label: "Uploading",
          description: "Uploading your audio file...",
          animate: true,
        };
      case "processing":
        return {
          icon: Loader2,
          color: "text-primary",
          bgColor: "bg-primary/20",
          label: "Processing",
          description: "AI is generating your cover...",
          animate: true,
        };
      case "text_complete":
        return {
          icon: Loader2,
          color: "text-accent",
          bgColor: "bg-accent/20",
          label: "Lyrics Generated",
          description: "Text generation complete, creating audio...",
          animate: true,
        };
      case "first_track":
        return {
          icon: Music,
          color: "text-accent",
          bgColor: "bg-accent/20",
          label: "First Track Ready",
          description: "First track complete, generating more...",
          animate: true,
        };
      case "complete":
        return {
          icon: CheckCircle2,
          color: "text-green-500",
          bgColor: "bg-green-500/20",
          label: "Complete",
          description: "Your cover is ready!",
        };
      case "error":
        return {
          icon: AlertCircle,
          color: "text-destructive",
          bgColor: "bg-destructive/20",
          label: "Error",
          description: message || "Something went wrong",
        };
      default:
        return {
          icon: Clock,
          color: "text-muted-foreground",
          bgColor: "bg-muted",
          label: status,
          description: message || "Processing...",
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <div className={cn("rounded-full p-3", config.bgColor)}>
        <Icon
          className={cn("h-6 w-6", config.color, config.animate && "animate-spin")}
        />
      </div>
      <div className="flex-1">
        <p className={cn("font-semibold", config.color)}>{config.label}</p>
        <p className="text-sm text-muted-foreground">{config.description}</p>
      </div>
      {callbackType && (
        <div className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
          {callbackType}
        </div>
      )}
    </div>
  );
};

export default TaskStatus;
