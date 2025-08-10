import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertMessageSchema, insertContactSchema } from "@shared/schema";
import { randomUUID } from "crypto";

interface WebSocketWithSession extends WebSocket {
  sessionId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Create WebSocket server on /ws path to avoid conflicts with Vite HMR
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store active connections
  const connections = new Map<string, WebSocketWithSession>();

  wss.on('connection', (ws: WebSocketWithSession) => {
    // Generate a session ID for this connection
    const sessionId = randomUUID();
    ws.sessionId = sessionId;
    connections.set(sessionId, ws);

    console.log(`New WebSocket connection established: ${sessionId}`);

    // Send welcome message
    const welcomeMessage = {
      id: randomUUID(),
      content: "Hello! I'm your university assistant. I can help you with information about courses, admissions, campus facilities, and more. How can I assist you today?",
      isBot: true,
      timestamp: new Date().toISOString(),
      sessionId
    };

    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'message',
        data: welcomeMessage
      }));
    }

    // Store welcome message
    storage.createMessage({
      content: welcomeMessage.content,
      isBot: true,
      sessionId
    });

    ws.on('message', async (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        
        if (parsed.type === 'message') {
          const { content } = parsed.data;
          
          // Validate and store user message
          const userMessage = await storage.createMessage({
            content,
            isBot: false,
            sessionId
          });

          // Broadcast user message back to confirm receipt
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'message',
              data: {
                id: userMessage.id,
                content: userMessage.content,
                isBot: false,
                timestamp: userMessage.timestamp.toISOString(),
                sessionId
              }
            }));
          }

          // Show typing indicator
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'typing',
              data: { isTyping: true }
            }));
          }

          // Generate bot response after delay
          setTimeout(async () => {
            const botResponse = generateBotResponse(content.toLowerCase());
            
            const botMessage = await storage.createMessage({
              content: botResponse,
              isBot: true,
              sessionId
            });

            // Send bot response
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type: 'typing',
                data: { isTyping: false }
              }));

              ws.send(JSON.stringify({
                type: 'message',
                data: {
                  id: botMessage.id,
                  content: botMessage.content,
                  isBot: true,
                  timestamp: botMessage.timestamp.toISOString(),
                  sessionId
                }
              }));
            }
          }, 1500);
        }
        
        if (parsed.type === 'contact') {
          const { phone, email } = parsed.data;
          
          // Validate contact data
          const validatedContact = insertContactSchema.parse({
            phone,
            email,
            sessionId
          });

          await storage.createContact(validatedContact);

          // Send confirmation
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'contact_saved',
              data: { success: true }
            }));
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            data: { message: 'Invalid message format' }
          }));
        }
      }
    });

    ws.on('close', () => {
      console.log(`WebSocket connection closed: ${sessionId}`);
      connections.delete(sessionId);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for ${sessionId}:`, error);
      connections.delete(sessionId);
    });
  });

  // REST API endpoints for additional functionality
  app.post('/api/contacts', async (req, res) => {
    try {
      const validatedContact = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedContact);
      res.json(contact);
    } catch (error) {
      res.status(400).json({ error: 'Invalid contact data' });
    }
  });

  app.get('/api/messages/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getMessagesBySession(sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  });

  return httpServer;
}

function generateBotResponse(userMessage: string): string {
  // Simple bot response logic based on message content
  if (userMessage.includes('contact') || userMessage.includes('phone') || userMessage.includes('email')) {
    return "I'd be happy to help you get in touch with the right department. Would you like to provide your contact information so someone can reach out to you?";
  }
  
  if (userMessage.includes('course') || userMessage.includes('program') || userMessage.includes('major')) {
    return "Great question about our academic programs! We offer a wide variety of courses and degree programs. Are you interested in a specific field of study? I can provide details about requirements, curriculum, and career opportunities.";
  }
  
  if (userMessage.includes('admission') || userMessage.includes('apply') || userMessage.includes('requirement')) {
    return "I can help you with admissions information! Our application process varies by program, but generally includes: application form, transcripts, test scores (SAT/ACT), and personal statement. What specific program are you interested in applying to?";
  }
  
  if (userMessage.includes('campus') || userMessage.includes('tour') || userMessage.includes('visit')) {
    return "Our campus is beautiful and full of opportunities! We offer guided tours every weekday at 10 AM and 2 PM, and Saturdays at 11 AM. Tours include academic buildings, residence halls, dining facilities, and recreation centers. Would you like to schedule a visit?";
  }
  
  if (userMessage.includes('financial') || userMessage.includes('aid') || userMessage.includes('scholarship') || userMessage.includes('cost') || userMessage.includes('tuition')) {
    return "Financial aid is available to help make your education affordable! We offer federal grants, loans, work-study programs, and merit-based scholarships. The financial aid office can help you explore all your options. Would you like information about the application process?";
  }
  
  if (userMessage.includes('housing') || userMessage.includes('dorm') || userMessage.includes('residence')) {
    return "We have excellent on-campus housing options! Our residence halls offer various room types, from traditional doubles to suite-style living. All rooms include internet, utilities, and access to dining facilities. Housing applications typically open in February for the following academic year.";
  }
  
  if (userMessage.includes('hello') || userMessage.includes('hi') || userMessage.includes('hey')) {
    return "Hello! Welcome to our university. I'm here to help you with any questions about our programs, admissions, campus life, or anything else you'd like to know. What would you like to learn about today?";
  }
  
  if (userMessage.includes('thank') || userMessage.includes('thanks')) {
    return "You're very welcome! I'm glad I could help. Is there anything else you'd like to know about our university? I'm here whenever you need assistance.";
  }
  
  // Default response
  return "I understand you're asking about that topic. Let me help you with more information. Could you please be more specific about what you'd like to know? I can assist with courses, admissions, campus facilities, financial aid, housing, and much more.";
}
