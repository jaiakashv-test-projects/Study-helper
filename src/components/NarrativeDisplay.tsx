import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen } from "lucide-react";

interface NarrativeDisplayProps {
  narrative: string;
}

export function NarrativeDisplay({ narrative }: NarrativeDisplayProps) {
  if (!narrative) {
    return (
      <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
        <BookOpen className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-center">
          Your narrative will appear here after transformation
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Generated Narrative</h3>
        <span className="text-xs text-muted-foreground">
          {narrative.split(" ").length} words
        </span>
      </div>
      <ScrollArea className="h-[300px] rounded-lg border border-border bg-card p-4">
        <p className="font-serif text-base leading-relaxed text-card-foreground whitespace-pre-wrap">
          {narrative}
        </p>
      </ScrollArea>
    </div>
  );
}
