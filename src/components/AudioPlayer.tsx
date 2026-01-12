import { useState, useRef, useEffect } from "react";
import { Play, Pause, Download, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface Track {
  id: string;
  audio_url: string;
  image_url?: string;
  title?: string;
  tags?: string;
  duration?: number;
}

interface AudioPlayerProps {
  tracks: Track[];
}

const AudioPlayer = ({ tracks }: AudioPlayerProps) => {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const track = tracks[currentTrack];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (currentTrack < tracks.length - 1) {
      setCurrentTrack(currentTrack + 1);
      setTimeout(() => {
        audioRef.current?.play();
        setIsPlaying(true);
      }, 100);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(track.audio_url);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${track.title || "cover"}-${track.id}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  return (
    <div className="space-y-4">
      <audio
        ref={audioRef}
        src={track.audio_url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      {/* Track List */}
      {tracks.length > 1 && (
        <div className="flex gap-2">
          {tracks.map((t, index) => (
            <Button
              key={t.id}
              variant={index === currentTrack ? "default" : "secondary"}
              size="sm"
              onClick={() => {
                setCurrentTrack(index);
                setIsPlaying(false);
                setCurrentTime(0);
              }}
              className={cn(
                index === currentTrack && "bg-gradient-primary text-primary-foreground"
              )}
            >
              Track {index + 1}
            </Button>
          ))}
        </div>
      )}

      {/* Player Card */}
      <div className="overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card to-secondary/50">
        {track.image_url && (
          <div className="aspect-video w-full overflow-hidden">
            <img
              src={track.image_url}
              alt={track.title || "Track cover"}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-4 space-y-4">
          {/* Track Info */}
          <div>
            <h3 className="font-semibold text-foreground text-lg">
              {track.title || `Generated Cover Track ${currentTrack + 1}`}
            </h3>
            {track.tags && (
              <p className="text-sm text-muted-foreground">{track.tags}</p>
            )}
            {track.duration && (
              <p className="text-xs text-muted-foreground mt-1">
                Duration: {formatTime(track.duration)}
              </p>
            )}
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSeek}
              className="cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsMuted(!isMuted)}
              >
                {isMuted ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                max={1}
                step={0.01}
                onValueChange={([v]) => {
                  setVolume(v);
                  setIsMuted(false);
                }}
                className="w-24"
              />
            </div>

            <Button
              size="lg"
              onClick={togglePlay}
              className="bg-gradient-primary text-primary-foreground hover:opacity-90 transition-opacity rounded-full h-14 w-14"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 ml-1" />
              )}
            </Button>

            <Button size="icon" variant="secondary" onClick={handleDownload}>
              <Download className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
