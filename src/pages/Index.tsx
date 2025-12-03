import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { NoteInput } from "@/components/NoteInput";
import { AudioPlayer } from "@/components/AudioPlayer";
import { NarrativeDisplay } from "@/components/NarrativeDisplay";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { transformToNarrative, LanguageMode } from "@/lib/gemini";
import { useToast } from "@/hooks/use-toast";
import { Headphones, BookOpen, Sparkles } from "lucide-react";

const Index = () => {
  const [notes, setNotes] = useState("");
  const [narrative, setNarrative] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [languageMode, setLanguageMode] = useState<LanguageMode>("english");
  const { toast } = useToast();

  const {
    speak,
    pause,
    resume,
    stop,
    isSpeaking,
    isPaused,
    voices,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    progress,
    isSupported,
  } = useSpeechSynthesis();

  const handleTransform = async () => {
    if (!notes.trim()) return;

    setIsLoading(true);
    try {
      const result = await transformToNarrative(notes, languageMode);
      setNarrative(result);
      toast({
        title: "Transformation complete!",
        description: languageMode === "tanglish" 
          ? "Your notes are ready in Tamil+English. Press play to listen!"
          : "Your notes have been converted to a narrative. Press play to listen.",
      });
    } catch (error) {
      console.error("Error transforming notes:", error);
      toast({
        title: "Error",
        description: "Failed to transform notes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlay = () => {
    if (narrative) {
      speak(narrative);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Headphones className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">StudySpeak</h1>
              <p className="text-sm text-muted-foreground">
                Transform your notes into voice
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Learn by Listening
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Paste your study notes and let AI transform them into an engaging narrative. 
            Then listen and learn on the go.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/50">
            <BookOpen className="h-5 w-5 text-accent-foreground" />
            <span className="text-sm text-foreground">Paste any study notes</span>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/50">
            <Sparkles className="h-5 w-5 text-accent-foreground" />
            <span className="text-sm text-foreground">AI creates engaging narrative</span>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/50">
            <Headphones className="h-5 w-5 text-accent-foreground" />
            <span className="text-sm text-foreground">Listen and understand</span>
          </div>
        </div>

        {/* Main Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Input */}
          <Card className="bg-card border-border shadow-md">
            <CardContent className="p-6">
              <NoteInput
                value={notes}
                onChange={setNotes}
                onTransform={handleTransform}
                isLoading={isLoading}
                languageMode={languageMode}
                onLanguageModeChange={setLanguageMode}
              />
            </CardContent>
          </Card>

          {/* Right Column - Output & Player */}
          <div className="space-y-6">
            <Card className="bg-card border-border shadow-md">
              <CardContent className="p-6">
                <NarrativeDisplay narrative={narrative} />
              </CardContent>
            </Card>

            <Card className="bg-card border-border shadow-md">
              <CardContent className="p-6">
                <AudioPlayer
                  narrative={narrative}
                  isSpeaking={isSpeaking}
                  isPaused={isPaused}
                  progress={progress}
                  rate={rate}
                  voices={voices}
                  selectedVoice={selectedVoice}
                  isSupported={isSupported}
                  onPlay={handlePlay}
                  onPause={pause}
                  onResume={resume}
                  onStop={stop}
                  onRateChange={setRate}
                  onVoiceChange={setSelectedVoice}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Powered by Gemini AI • Built with Lovable
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
