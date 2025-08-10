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
      content: "Hello! Welcome to Alliance University, Bangalore! 🎓 I'm your virtual assistant and I'm here to help you with information about our courses, admissions, placements, campus facilities, and more. How can I assist you today?",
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
  // Alliance University specific bot response logic
  
  // Phone number validation (10 digits)
  const phoneRegex = /^\d{10}$/;
  const phoneNumber = userMessage.replace(/\D/g, '');
  if (phoneRegex.test(phoneNumber)) {
    return "✅ Phone number accepted! Our admissions team will contact you soon. You can also call our admissions helpline at +91 96200 09825 for immediate assistance.";
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(userMessage.trim())) {
    return "📧 Email looks good! We'll send you detailed information about Alliance University programs and admissions. For immediate queries, you can also write to enquiry@alliance.edu.in";
  }
  
  if (userMessage.includes('contact') || userMessage.includes('phone') || userMessage.includes('email')) {
    return "I'd be happy to help you connect with Alliance University! 📞 Call us at +91 80 4619 9000 or email enquiry@alliance.edu.in. For admissions, contact +91 96200 09825. Would you like to share your contact details for a callback?";
  }
  
  if (userMessage.includes('course') || userMessage.includes('program') || userMessage.includes('major') || userMessage.includes('degree')) {
    return "Alliance University offers diverse programs! 🎓 We have B.Tech (AI/ML, CSE, Mechanical, Civil), MBA, BBA, BCom, Law (BA LLB, BBA LLB), Design, and PhD programs. Which field interests you? Engineering, Business, Law, or Liberal Arts?";
  }
  
  if (userMessage.includes('btech') || userMessage.includes('engineering') || userMessage.includes('computer') || userMessage.includes('ai') || userMessage.includes('ml')) {
    return "Our B.Tech programs are excellent! 💻 We offer CSE, AI & Data Science, AI & Machine Learning, Aerospace, Mechanical, Civil, ECE, Cyber Security, Cloud Computing, and Blockchain. Fees: ₹6.25-20 lakhs. Admission via JEE Main/CUET. Want specific details?";
  }
  
  if (userMessage.includes('mba') || userMessage.includes('business') || userMessage.includes('management')) {
    return "Our MBA program is IACBE accredited! 📈 Duration: 2 years, Fees: ₹15-18 lakhs. We accept CAT/XAT/MAT/GMAT scores. Average placement: ₹8.3 LPA, Highest: ₹60 LPA. 800+ recruiters participate. Interested in a specific specialization?";
  }
  
  if (userMessage.includes('admission') || userMessage.includes('apply') || userMessage.includes('requirement') || userMessage.includes('eligibility')) {
    return "Admissions are open! 📝 UG: 12th with 50% marks, Entrance exams (JEE/CUET/CLAT). PG: Bachelor's with 50%, relevant entrance scores. Application fee: ₹1,000. Apply at apply.alliance.edu.in. Need help with a specific program?";
  }
  
  if (userMessage.includes('fee') || userMessage.includes('cost') || userMessage.includes('tuition') || userMessage.includes('price')) {
    return "Alliance University fee structure: 💰 B.Tech: ₹6.25-20L, MBA: ₹15-18L, BCom: ₹3-6L, Law programs vary. Scholarships available worth ₹6 crores annually! Merit-based & category-based scholarships. Want details for a specific program?";
  }
  
  if (userMessage.includes('campus') || userMessage.includes('tour') || userMessage.includes('visit') || userMessage.includes('facilities')) {
    return "Our 60-acre green campus in Bangalore is amazing! 🏫 Modern classrooms, labs, library, hostels, sports complex, Wi-Fi campus. Located at Anekal, 21km from city center. We offer campus tours! Would you like to schedule a visit?";
  }
  
  if (userMessage.includes('placement') || userMessage.includes('job') || userMessage.includes('career') || userMessage.includes('recruiters')) {
    return "Excellent placements! 🎯 800+ recruiters, 6000+ offers, Average: ₹8.3 LPA, Highest: ₹60 LPA. Top recruiters: Accenture, IBM, HDFC, KPMG, Mahindra, Dell, Oracle. 100% placement record claimed. Which program placement interests you?";
  }
  
  if (userMessage.includes('scholarship') || userMessage.includes('financial aid')) {
    return "Great scholarship opportunities! 🏆 Total ₹6 crores annually. Merit-based (CUET/JEE scores), Category-based (SC/ST/OBC), Alumni scholarships. Employee discounts available. Co-curricular scholarships too! Want to know eligibility criteria?";
  }
  
  if (userMessage.includes('law') || userMessage.includes('legal')) {
    return "Alliance School of Law is top-ranked! ⚖️ We offer BA LLB (5 years) and BBA LLB programs. CLAT entrance required. Excellent moot court facilities and legal internships. Strong placement record in law firms and corporates. Interested in more details?";
  }
  
  if (userMessage.includes('hostel') || userMessage.includes('accommodation') || userMessage.includes('housing')) {
    return "Comfortable on-campus hostels available! 🏠 Separate boys' and girls' hostels with modern amenities, Wi-Fi, dining facilities, and 24/7 security. Room types from sharing to single occupancy. Safe and convenient campus living. Need accommodation details?";
  }
  
  if (userMessage.includes('location') || userMessage.includes('bangalore') || userMessage.includes('address')) {
    return "We're located in Bangalore! 📍 Address: Chikkahagade Cross, Chandapura-Anekal Main Road, Anekal, Bengaluru-562106. 21km from city center, 50km from airport. Well-connected by road transport. Easy access to tech hubs and IT corridor.";
  }
  
  if (userMessage.includes('hello') || userMessage.includes('hi') || userMessage.includes('hey')) {
    return "Hi! Please share your phone number so our admissions team can assist you better with Alliance University programs and opportunities.";
  }
  
  if (userMessage.includes('thank') || userMessage.includes('thanks')) {
    return "You're most welcome! 😊 Feel free to ask about any Alliance University programs, admissions, placements, or campus life. We're here to help you make the right choice for your future!";
  }
  
  // Default response
  return "I didn't understand, can you try again? I can help with Alliance University admissions, courses (B.Tech, MBA, Law), fees, placements, campus facilities, and more. What specific information do you need?";
}
