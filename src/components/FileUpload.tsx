import { useState, useRef } from "react";
import { Upload, Music, X, FileAudio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isUploading: boolean;
  selectedFile: File | null;
  onClear: () => void;
}

const FileUpload = ({ onFileSelect, isUploading, selectedFile, onClear }: FileUploadProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("audio/")) {
        onFileSelect(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {!selectedFile ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300",
            isDragOver
              ? "border-primary bg-primary/10"
              : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-gradient-primary p-4">
              <Upload className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">
                Drag & drop audio file
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                or click to browse (max 8 minutes)
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileAudio className="h-4 w-4" />
              <span>MP3, WAV, FLAC, M4A supported</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gradient-primary">
            <Music className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate font-medium text-foreground">
              {selectedFile.name}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          {!isUploading && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="shrink-0"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
