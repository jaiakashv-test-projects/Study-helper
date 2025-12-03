import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Pause, Square, Volume2, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AudioPlayerProps {
  narrative: string;
  isSpeaking: boolean;
  isPaused: boolean;
  progress: number;
  rate: number;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  isSupported: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRateChange: (rate: number) => void;
  onVoiceChange: (voice: SpeechSynthesisVoice) => void;
}

export function AudioPlayer({
  narrative,
  isSpeaking,
  isPaused,
  progress,
  rate,
  voices,
  selectedVoice,
  isSupported,
  onPlay,
  onPause,
  onResume,
  onStop,
  onRateChange,
  onVoiceChange,
}: AudioPlayerProps) {
  if (!isSupported) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Text-to-speech is not supported in your browser. Please try Chrome, Edge, or Safari.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Audio Player</h3>
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {isSpeaking ? (isPaused ? "Paused" : "Playing") : "Ready"}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <Progress value={progress} className="h-2" />

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-4">
        {!isSpeaking ? (
          <Button
            onClick={onPlay}
            disabled={!narrative}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full h-14 w-14"
          >
            <Play className="h-6 w-6 ml-1" />
          </Button>
        ) : isPaused ? (
          <Button
            onClick={onResume}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full h-14 w-14"
          >
            <Play className="h-6 w-6 ml-1" />
          </Button>
        ) : (
          <Button
            onClick={onPause}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full h-14 w-14"
          >
            <Pause className="h-6 w-6" />
          </Button>
        )}
        <Button
          onClick={onStop}
          disabled={!isSpeaking}
          variant="outline"
          size="lg"
          className="rounded-full h-12 w-12 border-border"
        >
          <Square className="h-5 w-5" />
        </Button>
      </div>

      {!narrative && (
        <p className="text-center text-sm text-muted-foreground">
          Transform your notes first to enable playback
        </p>
      )}

      {/* Speed Control */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm text-muted-foreground">Speed</label>
          <span className="text-sm font-medium text-foreground">{rate}x</span>
        </div>
        <Slider
          value={[rate]}
          onValueChange={([value]) => onRateChange(value)}
          min={0.5}
          max={2}
          step={0.1}
          className="w-full"
        />
      </div>

      {/* Voice Selection */}
      {voices.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Voice</label>
          <Select
            value={selectedVoice?.name || ""}
            onValueChange={(name) => {
              const voice = voices.find((v) => v.name === name);
              if (voice) onVoiceChange(voice);
            }}
          >
            <SelectTrigger className="w-full bg-card border-border">
              <SelectValue placeholder="Select a voice" />
            </SelectTrigger>
            <SelectContent>
              {voices.map((voice) => (
                <SelectItem key={voice.name} value={voice.name}>
                  {voice.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {voices.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Loading voices...
        </p>
      )}
    </div>
  );
}
