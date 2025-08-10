import { cn } from "@/lib/utils";
import { GraduationCap, User } from "lucide-react";
import allianceLogo from "@/assets/alliance-logo.svg";

interface MessageBubbleProps {
  content: string;
  isBot: boolean;
  timestamp: string;
  className?: string;
}

export function MessageBubble({ content, isBot, timestamp, className }: MessageBubbleProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes === 0) return 'Just now';
    if (diffInMinutes === 1) return '1 minute ago';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    return date.toLocaleDateString();
  };

  if (isBot) {
    return (
      <div className={cn("flex items-start space-x-3", className)}>
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
          <img 
            src={allianceLogo} 
            alt="Alliance University" 
            className="w-6 h-6 object-contain"
          />
        </div>
        <div className="bg-slate-100 rounded-lg rounded-tl-none p-3 max-w-md">
          <p className="text-slate-800 text-sm leading-relaxed">{content}</p>
          <span className="text-xs text-slate-500 mt-1 block">{formatTime(timestamp)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-start space-x-3 justify-end", className)}>
      <div className="bg-blue-600 text-white rounded-lg rounded-tr-none p-3 max-w-md">
        <p className="text-sm leading-relaxed">{content}</p>
        <span className="text-xs text-blue-200 mt-1 block">{formatTime(timestamp)}</span>
      </div>
      <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center flex-shrink-0">
        <User className="text-slate-600 w-4 h-4" />
      </div>
    </div>
  );
}
