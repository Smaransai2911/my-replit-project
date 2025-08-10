import { useState, useEffect, useRef, useCallback } from 'react';

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: string;
  sessionId: string;
}

interface WebSocketHook {
  messages: Message[];
  sendMessage: (content: string) => void;
  sendContact: (phone: string, email: string) => void;
  isConnected: boolean;
  isTyping: boolean;
}

export function useWebSocket(): WebSocketHook {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'message') {
          setMessages(prev => [...prev, data.data]);
        }
        
        if (data.type === 'typing') {
          setIsTyping(data.data.isTyping);
        }
        
        if (data.type === 'contact_saved') {
          // Handle contact saved confirmation
          console.log('Contact information saved successfully');
        }
        
        if (data.type === 'error') {
          console.error('WebSocket error:', data.data.message);
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      // Attempt to reconnect after 3 seconds
      setTimeout(connect, 3000);
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [connect]);

  const sendMessage = useCallback((content: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        type: 'message',
        data: { content }
      }));
    }
  }, []);

  const sendContact = useCallback((phone: string, email: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        type: 'contact',
        data: { phone, email }
      }));
    }
  }, []);

  return {
    messages,
    sendMessage,
    sendContact,
    isConnected,
    isTyping
  };
}
