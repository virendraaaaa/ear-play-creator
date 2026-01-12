import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface GenerationSettings {
  prompt: string;
  customMode: boolean;
  instrumental: boolean;
  model: "V4" | "V4_5" | "V4_5PLUS" | "V4_5ALL" | "V5";
  style: string;
  title: string;
  negativeTags: string;
  vocalGender: "m" | "f" | "";
  styleWeight: number;
  weirdnessConstraint: number;
  audioWeight: number;
}

interface GenerationFormProps {
  onSubmit: (settings: GenerationSettings) => void;
  isGenerating: boolean;
  disabled: boolean;
}

const GenerationForm = ({ onSubmit, isGenerating, disabled }: GenerationFormProps) => {
  const [settings, setSettings] = useState<GenerationSettings>({
    prompt: "",
    customMode: false,
    instrumental: false,
    model: "V4",
    style: "",
    title: "",
    negativeTags: "",
    vocalGender: "",
    styleWeight: 0.65,
    weirdnessConstraint: 0.65,
    audioWeight: 0.65,
  });

  const getPromptLimit = () => {
    if (!settings.customMode) return 500;
    if (settings.model === "V4") return 3000;
    return 5000;
  };

  const getStyleLimit = () => {
    if (settings.model === "V4") return 200;
    return 1000;
  };

  const getTitleLimit = () => {
    if (settings.model === "V4" || settings.model === "V4_5ALL") return 80;
    return 100;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(settings);
  };

  const isValid = () => {
    if (settings.customMode) {
      if (!settings.style || !settings.title) return false;
      if (!settings.instrumental && !settings.prompt) return false;
    } else {
      if (!settings.prompt) return false;
    }
    return true;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mode Selection */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
          <div>
            <Label htmlFor="customMode" className="text-base font-medium">
              Custom Mode
            </Label>
            <p className="text-sm text-muted-foreground">
              Advanced control over generation
            </p>
          </div>
          <Switch
            id="customMode"
            checked={settings.customMode}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, customMode: checked })
            }
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
          <div>
            <Label htmlFor="instrumental" className="text-base font-medium">
              Instrumental
            </Label>
            <p className="text-sm text-muted-foreground">No vocals, only music</p>
          </div>
          <Switch
            id="instrumental"
            checked={settings.instrumental}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, instrumental: checked })
            }
          />
        </div>
      </div>

      {/* Model Selection */}
      <div className="space-y-2">
        <Label htmlFor="model">AI Model</Label>
        <Select
          value={settings.model}
          onValueChange={(value) =>
            setSettings({ ...settings, model: value as GenerationSettings["model"] })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select model" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="V5">V5 - Superior expression, faster</SelectItem>
            <SelectItem value="V4_5PLUS">V4.5+ - Richer sound, max 8 min</SelectItem>
            <SelectItem value="V4_5">V4.5 - Smarter prompts, faster</SelectItem>
            <SelectItem value="V4_5ALL">V4.5ALL - Smart & fast, max 8 min</SelectItem>
            <SelectItem value="V4">V4 - Improved vocals, max 4 min</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Prompt */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="prompt">
            {settings.customMode && !settings.instrumental ? "Lyrics" : "Prompt"}
            {(!settings.customMode || !settings.instrumental) && (
              <span className="text-destructive ml-1">*</span>
            )}
          </Label>
          <span className="text-xs text-muted-foreground">
            {settings.prompt.length}/{getPromptLimit()}
          </span>
        </div>
        <Textarea
          id="prompt"
          placeholder={
            settings.customMode && !settings.instrumental
              ? "Enter exact lyrics to be sung..."
              : "Describe the music you want to create..."
          }
          value={settings.prompt}
          onChange={(e) =>
            setSettings({
              ...settings,
              prompt: e.target.value.slice(0, getPromptLimit()),
            })
          }
          className="min-h-[100px] resize-none"
        />
      </div>

      {/* Custom Mode Fields */}
      {settings.customMode && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="style">
                  Style <span className="text-destructive">*</span>
                </Label>
                <span className="text-xs text-muted-foreground">
                  {settings.style.length}/{getStyleLimit()}
                </span>
              </div>
              <Input
                id="style"
                placeholder="e.g. Pop, Rock, Jazz, Classical"
                value={settings.style}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    style: e.target.value.slice(0, getStyleLimit()),
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <span className="text-xs text-muted-foreground">
                  {settings.title.length}/{getTitleLimit()}
                </span>
              </div>
              <Input
                id="title"
                placeholder="Enter track title"
                value={settings.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    title: e.target.value.slice(0, getTitleLimit()),
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="negativeTags">Negative Tags (optional)</Label>
            <Input
              id="negativeTags"
              placeholder="Styles to avoid: e.g. Heavy Metal, Upbeat Drums"
              value={settings.negativeTags}
              onChange={(e) =>
                setSettings({ ...settings, negativeTags: e.target.value })
              }
            />
          </div>

          {/* Vocal Gender */}
          {!settings.instrumental && (
            <div className="space-y-2">
              <Label htmlFor="vocalGender">Vocal Gender</Label>
              <Select
                value={settings.vocalGender}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    vocalGender: value as GenerationSettings["vocalGender"],
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select vocal gender (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="m">Male</SelectItem>
                  <SelectItem value="f">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Advanced Sliders */}
          <div className="space-y-6 rounded-lg border border-border bg-secondary/20 p-4">
            <h4 className="font-medium">Advanced Settings</h4>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Style Weight</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.styleWeight.toFixed(2)}
                  </span>
                </div>
                <Slider
                  value={[settings.styleWeight]}
                  onValueChange={([value]) =>
                    setSettings({ ...settings, styleWeight: value })
                  }
                  min={0}
                  max={1}
                  step={0.01}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Weirdness Constraint</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.weirdnessConstraint.toFixed(2)}
                  </span>
                </div>
                <Slider
                  value={[settings.weirdnessConstraint]}
                  onValueChange={([value]) =>
                    setSettings({ ...settings, weirdnessConstraint: value })
                  }
                  min={0}
                  max={1}
                  step={0.01}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Audio Weight</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.audioWeight.toFixed(2)}
                  </span>
                </div>
                <Slider
                  value={[settings.audioWeight]}
                  onValueChange={([value]) =>
                    setSettings({ ...settings, audioWeight: value })
                  }
                  min={0}
                  max={1}
                  step={0.01}
                />
              </div>
            </div>
          </div>
        </>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full bg-gradient-primary text-primary-foreground hover:opacity-90 transition-opacity"
        disabled={disabled || !isValid() || isGenerating}
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            Generate Cover
          </>
        )}
      </Button>
    </form>
  );
};

export default GenerationForm;
