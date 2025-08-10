import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import allianceLogo from "@/assets/alliance-logo.svg";

interface TypingIndicatorProps {
  className?: string;
}

export function TypingIndicator({ className }: TypingIndicatorProps) {
  return (
    <div className={cn("flex items-start space-x-3", className)}>
      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
        <img 
          src={allianceLogo} 
          alt="Alliance University" 
          className="w-6 h-6 object-contain"
        />
      </div>
      <div className="bg-slate-100 rounded-lg rounded-tl-none p-3">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
}
