import { ChatInterface } from "@/components/chat/ChatInterface";
import { AuthGuard } from "@/components/auth/AuthGuard";

const Index = () => {
  return (
    <AuthGuard>
      <ChatInterface />
    </AuthGuard>
  );
};

export default Index;