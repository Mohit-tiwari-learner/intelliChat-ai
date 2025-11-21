import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface QuickRepliesProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
}

export const QuickReplies = ({ suggestions, onSelect }: QuickRepliesProps) => {
  if (suggestions.length === 0) return null;

  return (
    <div className="px-6 py-3 border-t border-border bg-muted/30">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">Quick replies</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, index) => (
          <Button
            key={index}
            variant="outline"
            size="sm"
            onClick={() => onSelect(suggestion)}
            className="text-sm hover:bg-accent hover:text-accent-foreground hover:border-primary/50 transition-all"
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
};