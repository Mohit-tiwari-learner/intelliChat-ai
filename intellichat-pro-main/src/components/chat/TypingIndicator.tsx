import { Bot } from "lucide-react";

export const TypingIndicator = () => {
  return (
    <div className="flex gap-3 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-card border border-border shrink-0">
        <Bot className="w-4 h-4 text-primary" />
      </div>
      
      <div className="flex items-center px-4 py-3 rounded-2xl rounded-tl-sm bg-chat-bot-bg border border-border">
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};