import { useState, useEffect, useRef } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { QuickReplies } from "./QuickReplies";
import { TypingIndicator } from "./TypingIndicator";
import { useChatStream } from "@/hooks/useChatStream";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { streamChat } = useChatStream();

  useEffect(() => {
    loadQuickReplies();
    initConversation();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const loadQuickReplies = async () => {
    const { data } = await supabase
      .from("quick_replies")
      .select("text")
      .eq("active", true)
      .order("display_order");
    
    if (data) {
      setQuickReplies(data.map(r => r.text));
    }
  };

  const initConversation = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { data: conv } = await supabase
        .from("conversations")
        .insert({ user_id: user.id, title: "New Conversation" })
        .select()
        .single();
      
      if (conv) {
        setConversationId(conv.id);
      }
    }
  };

  const saveMessage = async (role: "user" | "assistant", content: string) => {
    if (!conversationId) return null;

    const { data } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        role,
        content,
      })
      .select()
      .single();

    return data;
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    await saveMessage("user", content);
    setIsTyping(true);

    let assistantContent = "";
    const tempAssistantId = `temp-${Date.now()}`;

    try {
      await streamChat({
        messages: [...messages, userMessage].map(m => ({
          role: m.role,
          content: m.content,
        })),
        onDelta: (text) => {
          assistantContent += text;
          setMessages((prev) => {
            const existing = prev.find(m => m.id === tempAssistantId);
            if (existing) {
              return prev.map(m =>
                m.id === tempAssistantId
                  ? { ...m, content: assistantContent }
                  : m
              );
            }
            return [
              ...prev,
              {
                id: tempAssistantId,
                role: "assistant" as const,
                content: assistantContent,
                created_at: new Date().toISOString(),
              },
            ];
          });
        },
        onComplete: async () => {
          setIsTyping(false);
          const savedMessage = await saveMessage("assistant", assistantContent);
          if (savedMessage) {
            setMessages((prev) =>
              prev.map(m =>
                m.id === tempAssistantId
                  ? {
                      id: savedMessage.id,
                      role: savedMessage.role as "user" | "assistant",
                      content: savedMessage.content,
                      created_at: savedMessage.created_at,
                    }
                  : m
              )
            );
          }
        },
        onError: (error) => {
          setIsTyping(false);
          toast.error("Failed to get response. Please try again.");
          console.error(error);
        },
      });
    } catch (error) {
      setIsTyping(false);
      toast.error("An error occurred. Please try again.");
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-background shadow-elegant">
      <ChatHeader />
      
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-3">
              <h3 className="text-2xl font-semibold text-foreground">
                Welcome to AI Assistant
              </h3>
              <p className="text-muted-foreground max-w-md">
                I'm here to help you with any questions or tasks. Start by selecting a quick reply or type your message below.
              </p>
            </div>
          </div>
        )}
        
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            role={message.role}
            content={message.content}
            timestamp={message.created_at}
          />
        ))}
        
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {messages.length === 0 && (
        <QuickReplies
          suggestions={quickReplies}
          onSelect={handleSendMessage}
        />
      )}

      <ChatInput onSend={handleSendMessage} disabled={isTyping} />
    </div>
  );
};