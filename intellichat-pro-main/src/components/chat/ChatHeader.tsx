import { Bot, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  onSettingsClick?: () => void;
}

export const ChatHeader = ({ onSettingsClick }: ChatHeaderProps) => {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-gradient-subtle">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-primary shadow-glow">
          <Bot className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">AI Assistant</h2>
          <p className="text-sm text-muted-foreground">Always here to help</p>
        </div>
      </div>
      {onSettingsClick && (
        <Button variant="ghost" size="icon" onClick={onSettingsClick}>
          <Settings className="w-5 h-5" />
        </Button>
      )}
    </div>
  );
};