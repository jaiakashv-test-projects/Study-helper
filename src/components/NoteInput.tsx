import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { LanguageMode } from "@/lib/gemini";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface NoteInputProps {
  value: string;
  onChange: (value: string) => void;
  onTransform: () => void;
  isLoading: boolean;
  languageMode: LanguageMode;
  onLanguageModeChange: (mode: LanguageMode) => void;
}

export function NoteInput({ 
  value, 
  onChange, 
  onTransform, 
  isLoading,
  languageMode,
  onLanguageModeChange 
}: NoteInputProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          Paste your study notes
        </label>
        <span className="text-xs text-muted-foreground">
          {value.length} characters
        </span>
      </div>
      <Textarea
        placeholder="Paste your study notes here... 

Example:
Photosynthesis is the process by which plants convert light energy into chemical energy. It occurs in the chloroplasts. The equation is: 6CO2 + 6H2O + light → C6H12O6 + 6O2..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[180px] resize-none bg-card border-border focus:ring-primary font-serif text-base leading-relaxed"
      />
      
      {/* Language Mode Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Explanation Language
        </label>
        <ToggleGroup 
          type="single" 
          value={languageMode}
          onValueChange={(value) => value && onLanguageModeChange(value as LanguageMode)}
          className="justify-start"
        >
          <ToggleGroupItem 
            value="english" 
            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            English
          </ToggleGroupItem>
          <ToggleGroupItem 
            value="tanglish"
            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            Tamil + English
          </ToggleGroupItem>
        </ToggleGroup>
        <p className="text-xs text-muted-foreground">
          {languageMode === "tanglish" 
            ? "Explanation in natural Tamil-English mix (Tanglish)" 
            : "Explanation in clear English"}
        </p>
      </div>

      <Button
        onClick={onTransform}
        disabled={!value.trim() || isLoading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Transforming with AI...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Transform to Narrative
          </>
        )}
      </Button>
    </div>
  );
}
