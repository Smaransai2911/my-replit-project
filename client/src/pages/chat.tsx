import { useState, useRef, useEffect } from "react";
import { Send, GraduationCap } from "lucide-react";
import allianceLogo from "@/assets/alliance-logo.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageBubble } from "@/components/ui/message-bubble";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { ContactModal } from "@/components/ui/contact-modal";
import { useWebSocket } from "@/hooks/use-websocket";

const QUICK_ACTIONS = [
  "📚 B.Tech Programs",
  "💼 MBA Program", 
  "📝 Admissions Process",
  "🎯 Placements & Careers",
  "🏆 Scholarships",
  "🏫 Campus Tour"
];

export default function Chat() {
  const [inputValue, setInputValue] = useState("");
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, sendContact, isConnected, isTyping } = useWebSocket();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = inputValue.trim();
    
    if (message && isConnected) {
      sendMessage(message);
      setInputValue("");
      
      // Check if message contains contact-related keywords
      if (message.toLowerCase().includes('contact') || 
          message.toLowerCase().includes('phone') || 
          message.toLowerCase().includes('email')) {
        setTimeout(() => setIsContactModalOpen(true), 2000);
      }
    }
  };

  const handleQuickAction = (action: string) => {
    if (isConnected) {
      sendMessage(action);
    }
  };

  const handleSaveContact = (phone: string, email: string) => {
    sendContact(phone, email);
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-white shadow-lg">
      {/* Chat Header */}
      <header className="bg-blue-600 text-white p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
            <img 
              src={allianceLogo} 
              alt="Alliance University Logo" 
              className="w-8 h-8 object-contain"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Alliance University Assistant</h1>
            <p className="text-blue-100 text-sm">
              {isConnected ? 'Online • Ready to help with admissions & courses' : 'Connecting...'}
            </p>
          </div>
        </div>
      </header>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            content={message.content}
            isBot={message.isBot}
            timestamp={message.timestamp}
          />
        ))}
        
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-slate-200 p-4">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Type your message here..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={!isConnected}
            />
          </div>
          <Button
            type="submit"
            disabled={!inputValue.trim() || !isConnected}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 px-6 py-3 rounded-lg"
          >
            <Send className="w-4 h-4 mr-2" />
            Send
          </Button>
        </form>
        
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mt-3">
          {QUICK_ACTIONS.map((action) => (
            <Button
              key={action}
              variant="secondary"
              size="sm"
              onClick={() => handleQuickAction(action)}
              disabled={!isConnected}
              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm rounded-full"
            >
              {action}
            </Button>
          ))}
        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onSave={handleSaveContact}
      />
    </div>
  );
}
