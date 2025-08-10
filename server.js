/**
 * Modern Alliance University Chatbot Server
 * Features: WebSocket support, session management, file upload, API endpoints
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Environment configuration
require('dotenv').config();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Initialize Express app
const app = express();
const server = http.createServer(app);

// WebSocket server setup (on a distinct path to avoid Vite HMR conflicts)
const wss = new WebSocket.Server({ 
    server: server, 
    path: '/ws',
    perMessageDeflate: false
});

// In-memory session storage
class SessionManager {
    constructor() {
        this.sessions = new Map();
        this.messageHistory = new Map();
        this.maxSessionAge = 24 * 60 * 60 * 1000; // 24 hours
        this.maxMessagesPerSession = 100;
        
        // Cleanup old sessions every hour
        setInterval(() => this.cleanupSessions(), 60 * 60 * 1000);
    }

    createSession() {
        const sessionId = uuidv4();
        const session = {
            id: sessionId,
            createdAt: Date.now(),
            lastActivity: Date.now(),
            messageCount: 0,
            connected: false
        };
        
        this.sessions.set(sessionId, session);
        this.messageHistory.set(sessionId, []);
        
        return sessionId;
    }

    getSession(sessionId) {
        return this.sessions.get(sessionId);
    }

    updateSession(sessionId, updates) {
        const session = this.sessions.get(sessionId);
        if (session) {
            Object.assign(session, updates, { lastActivity: Date.now() });
            this.sessions.set(sessionId, session);
        }
    }

    addMessage(sessionId, message) {
        const messages = this.messageHistory.get(sessionId) || [];
        messages.push({
            ...message,
            timestamp: Date.now(),
            id: uuidv4()
        });

        // Keep only last N messages
        if (messages.length > this.maxMessagesPerSession) {
            messages.splice(0, messages.length - this.maxMessagesPerSession);
        }

        this.messageHistory.set(sessionId, messages);
        
        // Update session message count
        this.updateSession(sessionId, { messageCount: messages.length });
    }

    getMessages(sessionId, limit = 50) {
        const messages = this.messageHistory.get(sessionId) || [];
        return messages.slice(-limit);
    }

    cleanupSessions() {
        const now = Date.now();
        let cleaned = 0;

        for (const [sessionId, session] of this.sessions.entries()) {
            if (now - session.lastActivity > this.maxSessionAge) {
                this.sessions.delete(sessionId);
                this.messageHistory.delete(sessionId);
                cleaned++;
            }
        }

        if (cleaned > 0) {
            console.log(`🧹 Cleaned up ${cleaned} old sessions`);
        }
    }

    getStats() {
        return {
            totalSessions: this.sessions.size,
            totalMessages: Array.from(this.messageHistory.values()).reduce((sum, msgs) => sum + msgs.length, 0),
            activeSessions: Array.from(this.sessions.values()).filter(s => s.connected).length
        };
    }
}

// Initialize session manager
const sessionManager = new SessionManager();

// Middleware setup
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 1
    },
    fileFilter: (req, file, cb) => {
        // Allow images only
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Static file serving
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/attached_assets', express.static(path.join(__dirname, 'attached_assets')));
app.use(express.static(__dirname));

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// API Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        sessions: sessionManager.getStats()
    });
});

// Create new chat session
app.post('/api/session', (req, res) => {
    try {
        const sessionId = sessionManager.createSession();
        res.json({
            success: true,
            sessionId: sessionId,
            message: 'Session created successfully'
        });
    } catch (error) {
        console.error('Session creation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create session'
        });
    }
});

// Get session info and message history
app.get('/api/session/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const session = sessionManager.getSession(sessionId);
        
        if (!session) {
            return res.status(404).json({
                success: false,
                error: 'Session not found'
            });
        }

        const messages = sessionManager.getMessages(sessionId);
        
        res.json({
            success: true,
            session: session,
            messages: messages
        });
    } catch (error) {
        console.error('Session retrieval error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve session'
        });
    }
});

// Send message to bot
app.post('/api/message', (req, res) => {
    try {
        const { sessionId, message, type = 'text' } = req.body;
        
        if (!sessionId || !message) {
            return res.status(400).json({
                success: false,
                error: 'Session ID and message are required'
            });
        }

        const session = sessionManager.getSession(sessionId);
        if (!session) {
            return res.status(404).json({
                success: false,
                error: 'Session not found'
            });
        }

        // Add user message
        sessionManager.addMessage(sessionId, {
            sender: 'user',
            content: message,
            type: type
        });

        // Generate bot response
        const botResponse = generateBotResponse(message, sessionId);
        
        // Add bot message
        sessionManager.addMessage(sessionId, {
            sender: 'bot',
            content: botResponse,
            type: 'text'
        });

        res.json({
            success: true,
            response: botResponse,
            messageCount: session.messageCount + 2
        });

    } catch (error) {
        console.error('Message processing error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process message'
        });
    }
});

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
        }

        const fileUrl = `/uploads/${req.file.filename}`;
        
        res.json({
            success: true,
            file: {
                url: fileUrl,
                filename: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            }
        });

    } catch (error) {
        console.error('File upload error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to upload file'
        });
    }
});

// Export chat endpoint
app.get('/api/export/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const { format = 'json' } = req.query;
        
        const session = sessionManager.getSession(sessionId);
        if (!session) {
            return res.status(404).json({
                success: false,
                error: 'Session not found'
            });
        }

        const messages = sessionManager.getMessages(sessionId);
        
        if (format === 'markdown') {
            let markdown = `# Alliance University Chat Export\n\n`;
            markdown += `**Date:** ${new Date().toLocaleString()}\n`;
            markdown += `**Session ID:** ${sessionId}\n`;
            markdown += `**Messages:** ${messages.length}\n\n`;
            markdown += `---\n\n`;
            
            messages.forEach(msg => {
                const sender = msg.sender === 'user' ? '👤 **You**' : '🤖 **Alliance Bot**';
                const time = new Date(msg.timestamp).toLocaleTimeString();
                markdown += `${sender} *(${time})*\n\n${msg.content}\n\n---\n\n`;
            });

            res.setHeader('Content-Type', 'text/markdown');
            res.setHeader('Content-Disposition', `attachment; filename="alliance-chat-${sessionId}.md"`);
            res.send(markdown);
        } else {
            res.json({
                success: true,
                export: {
                    session: session,
                    messages: messages,
                    exportedAt: new Date().toISOString()
                }
            });
        }

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to export chat'
        });
    }
});

// WebSocket connection handling
wss.on('connection', (ws, req) => {
    let sessionId = null;
    let isAlive = true;

    console.log('🔌 New WebSocket connection established');

    // Send welcome message
    ws.send(JSON.stringify({
        type: 'connection',
        status: 'connected',
        message: 'Connected to Alliance University AI Assistant'
    }));

    ws.on('message', async (data) => {
        try {
            const message = JSON.parse(data.toString());
            
            switch (message.type) {
                case 'session_init':
                    sessionId = message.sessionId || sessionManager.createSession();
                    sessionManager.updateSession(sessionId, { connected: true });
                    
                    ws.send(JSON.stringify({
                        type: 'session_ready',
                        sessionId: sessionId
                    }));
                    break;

                case 'message':
                    if (!sessionId) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            message: 'No active session'
                        }));
                        return;
                    }

                    // Add user message
                    sessionManager.addMessage(sessionId, {
                        sender: 'user',
                        content: message.content,
                        type: message.messageType || 'text'
                    });

                    // Send typing indicator
                    ws.send(JSON.stringify({
                        type: 'typing',
                        isTyping: true
                    }));

                    // Simulate processing delay
                    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

                    // Generate and send bot response
                    const botResponse = generateBotResponse(message.content, sessionId);
                    
                    sessionManager.addMessage(sessionId, {
                        sender: 'bot',
                        content: botResponse,
                        type: 'text'
                    });

                    ws.send(JSON.stringify({
                        type: 'typing',
                        isTyping: false
                    }));

                    ws.send(JSON.stringify({
                        type: 'message',
                        sender: 'bot',
                        content: botResponse,
                        timestamp: Date.now()
                    }));
                    break;

                case 'ping':
                    isAlive = true;
                    ws.send(JSON.stringify({ type: 'pong' }));
                    break;

                default:
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'Unknown message type'
                    }));
            }

        } catch (error) {
            console.error('WebSocket message error:', error);
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Failed to process message'
            }));
        }
    });

    ws.on('close', () => {
        if (sessionId) {
            sessionManager.updateSession(sessionId, { connected: false });
        }
        console.log('🔌 WebSocket connection closed');
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });

    // Heartbeat mechanism
    const heartbeat = setInterval(() => {
        if (!isAlive) {
            ws.terminate();
            return;
        }
        
        isAlive = false;
        ws.send(JSON.stringify({ type: 'ping' }));
    }, 30000);

    ws.on('close', () => {
        clearInterval(heartbeat);
    });
});

// Bot response generation function
function generateBotResponse(message, sessionId) {
    const msg = message.toLowerCase();
    
    // Get recent conversation context
    const recentMessages = sessionManager.getMessages(sessionId, 5);
    const hasContext = recentMessages.length > 0;
    
    // Phone number validation
    const phoneRegex = /^\d{10}$/;
    const phoneNumber = message.replace(/\D/g, '');
    if (phoneRegex.test(phoneNumber)) {
        return "✅ Thank you for sharing your contact number! I've noted it down. How else can I help you with Alliance University information?";
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(message.trim())) {
        return "📧 Perfect! I've recorded your email address. What would you like to know about Alliance University programs and facilities?";
    }

    // Contextual responses based on conversation history
    if (hasContext) {
        const lastBotMessage = recentMessages.filter(m => m.sender === 'bot').pop();
        if (lastBotMessage && lastBotMessage.content.includes('Which specific program')) {
            if (msg.includes('btech') || msg.includes('engineering')) {
                return generateBTechResponse();
            } else if (msg.includes('mba') || msg.includes('business')) {
                return generateMBAResponse();
            }
        }
    }

    // Main response logic (same as client-side but enhanced)
    if (msg.includes('btech') || msg.includes('engineering') || msg.includes('computer') || msg.includes('ai')) {
        return generateBTechResponse();
    }

    if (msg.includes('mba') || msg.includes('business') || msg.includes('management')) {
        return generateMBAResponse();
    }

    if (msg.includes('admission') || msg.includes('apply') || msg.includes('requirement')) {
        return generateAdmissionResponse();
    }

    if (msg.includes('fee') || msg.includes('cost') || msg.includes('scholarship')) {
        return generateFeeScholarshipResponse();
    }

    if (msg.includes('campus') || msg.includes('facilities') || msg.includes('hostel')) {
        return generateCampusResponse();
    }

    if (msg.includes('placement') || msg.includes('job') || msg.includes('career')) {
        return generatePlacementResponse();
    }

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return "Hello! 👋 Welcome to Alliance University! I'm here to help you with all your questions about our programs, admissions, campus life, and more. What would you like to know today?";
    }

    if (msg.includes('thank')) {
        return "You're very welcome! 😊 If you have any more questions about Alliance University, feel free to ask anytime. I'm here to help!";
    }

    // Default response
    return `I'd be happy to help you with information about Alliance University! 🎓

I can provide detailed information about:
• **Academic Programs** - B.Tech, MBA, Law, Design, Liberal Arts
• **Admissions** - Requirements, process, entrance exams
• **Campus Life** - Facilities, hostels, sports, clubs
• **Scholarships** - ₹6 crores in financial assistance
• **Placements** - Career opportunities, company partnerships
• **Contact Details** - Phone, email, address

What would you like to know more about?`;
}

function generateBTechResponse() {
    return `**Excellent choice! 💻 Alliance University B.Tech Programs:**

**Computer Science & Engineering Specializations:**
• AI & Machine Learning
• AI & Future Technologies  
• Blockchain Technologies
• Cloud Computing & DevOps
• Cyber Security
• Full Stack Development
• Internet of Things (IoT)

**Other Engineering Streams:**
• Aerospace Engineering
• Mechanical Engineering
• Civil Engineering
• Electronics & Communication
• Electrical & Electronics

**Program Highlights:**
• Duration: 4 years
• Industry-aligned curriculum with latest technology
• Hands-on practical exposure in modern labs
• International collaborations and exchange programs
• Strong placement support with top companies
• Research opportunities with faculty

**Admission Requirements:**
• 10+2 with Physics, Chemistry, Mathematics
• Minimum 50% aggregate marks
• JEE Main / CUET / University entrance exam

Need specific details about any particular specialization?`;
}

function generateMBAResponse() {
    return `**Outstanding choice! 📈 Alliance University MBA Program:**

**Accreditations & Rankings:**
• IACBE Accredited from USA
• AACSB Member Institution  
• Ranked among top private B-Schools in India

**Specializations Available:**
• Marketing Management
• Finance & Investment Banking
• Human Resource Management
• Operations & Supply Chain Management
• International Business
• Digital Marketing & E-commerce
• Business Analytics & Data Science

**Program Features:**
• Duration: 2 years (4 semesters)
• Industry mentorship programs
• Global exposure opportunities
• Live corporate projects
• Case study methodology
• Average Package: ₹8.5 LPA
• Highest Package: ₹60.10 LPA

**Admission Requirements:**
• Bachelor's degree with 50% marks
• CAT/XAT/MAT/GMAT/CMAT scores accepted
• Work experience preferred but not mandatory
• Personal interview and group discussion

Would you like more details about the admission process or specific specializations?`;
}

function generateAdmissionResponse() {
    return `**Alliance University Admission Process 📝**

**Application Timeline:**
• Applications typically open in February
• Multiple admission cycles throughout the year
• Merit lists published regularly
• Direct admissions also available

**For Undergraduate Programs:**
• **Eligibility:** 12th grade with 50% marks (45% for reserved categories)
• **Entrance Exams:** JEE Main, CUET, CLAT (program-specific)
• **Application Fee:** ₹1,000

**For Postgraduate Programs:**
• **Eligibility:** Bachelor's degree with 50% marks
• **Entrance Exams:** CAT, XAT, MAT, GMAT, CMAT for MBA
• **Work Experience:** Preferred for some programs

**Application Steps:**
1. **Online Application:** apply.alliance.edu.in
2. **Document Upload:** Academic transcripts, certificates
3. **Entrance Exam Scores** submission
4. **Personal Interview** (for selected programs)
5. **Merit List & Final Admission**

**Required Documents:**
• 10th & 12th mark sheets and certificates
• Entrance exam scorecard
• Transfer certificate from last attended institution
• Migration certificate (for other state students)
• Category certificate (if applicable)
• Passport size photographs

**Contact for Admissions:**
📧 admissions@alliance.edu.in
📞 +91-80-4619-9000

Which specific program are you interested in applying for?`;
}

function generateFeeScholarshipResponse() {
    return `**Alliance University Fee Structure & Scholarships 💰**

**Undergraduate Program Fees:**
• **B.Tech:** ₹8.00-15.00 lakhs (total 4 years)
• **BBA:** ₹3.00-6.00 lakhs (total 3 years)
• **BCom (Hons):** ₹3.00-6.00 lakhs (total 3 years)
• **BA LLB/BBA LLB:** ₹10.00-12.00 lakhs (total 5 years)
• **Design Programs:** ₹8.00-12.00 lakhs (total 4 years)

**Postgraduate Program Fees:**
• **MBA:** ₹15.00-18.00 lakhs (2 years)
• **LLM:** ₹2.50-4.00 lakhs (1-2 years)
• **M.Tech:** ₹3.00-5.00 lakhs (2 years)

**💸 MASSIVE SCHOLARSHIP OPPORTUNITIES - ₹6 CRORES ANNUALLY!**

**Merit-Based Scholarships:**
• **95%+ in Class X & XII:** Up to 100% tuition fee waiver
• **90%+ AUSAT percentile:** 25% fee waiver + ₹50,000 cash award
• **80%+ AUSAT percentile:** 15% fee waiver + ₹25,000 cash award

**Entrance Exam Scholarships:**
• **JEE Main/SAT:** Up to 50% fee waiver for B.Tech
• **CAT/XAT 70%+ percentile:** 15% fee waiver for female MBA candidates

**Special Scholarships:**
• **Sports Scholarships:** 100% tuition + free accommodation for international level
• **SC/ST/OBC:** Category-based financial assistance
• **Alumni Family:** Special discounts for family members

**Additional Costs:**
• **Hostel:** ₹60,000-96,000 per year (all amenities included)
• **Food:** ₹40,000-50,000 per year (4 meals daily)
• **Books & Supplies:** ₹15,000-20,000 per year

**Scholarship Contact:**
📧 scholarship.au@alliance.edu.in

Which scholarship category might you be eligible for?`;
}

function generateCampusResponse() {
    return `**Alliance University Campus - World-Class Facilities! 🏫**

**Campus Overview:**
• **Size:** 55+ acres of beautifully landscaped campus
• **Location:** Chikkahagade Cross, Chandapura-Anekal Main Road, Bengaluru
• **Architecture:** Modern infrastructure with sustainable design

**Academic Infrastructure:**
• **Central Library:** 50,000 sq ft with 1,000+ seating capacity
• **Smart Classrooms:** 200+ fully air-conditioned with latest AV technology
• **Research Labs:** State-of-the-art facilities for all disciplines
• **Computer Centers:** High-speed internet and latest software
• **Wi-Fi Campus:** Seamless connectivity throughout

**Residential Life:**
• **6 Modern Hostels:** Separate accommodation for boys and girls
• **Room Options:** Single, double, triple sharing with attached bathrooms
• **24x7 Amenities:** High-speed internet, security, hot water, power backup
• **Common Areas:** Study rooms, recreation areas, TV lounges

**Sports & Recreation:**
• **Outdoor Sports:** Cricket, football, basketball, volleyball courts
• **Indoor Facilities:** Gymnasium, badminton, table tennis
• **Swimming Pool:** Olympic-size with trained lifeguards
• **Fitness Center:** Modern equipment with personal trainers
• **Yoga & Dance Studios:** For wellness and cultural activities

**Dining & Lifestyle:**
• **Food Courts:** 4 dining areas with multi-cuisine options
• **Meal Plans:** 4 nutritious meals daily (breakfast, lunch, snacks, dinner)
• **Cafeterias:** Multiple options across campus
• **Health Center:** 24x7 medical facility with resident doctor
• **Banking:** ATMs and banking services on campus

**Student Life:**
• **50+ Active Clubs:** Technical, cultural, sports, social service
• **Annual Events:** Tech fests, cultural festivals, sports meets
• **International Programs:** Student exchange opportunities
• **Industry Connect:** Regular guest lectures and workshops

**Sustainability Features:**
• Solar power generation
• Rainwater harvesting
• Waste management systems
• Green building practices

**Campus Visit:**
We'd love to show you around! Schedule a campus tour:
📧 admissions@alliance.edu.in
📞 +91-80-4619-9000

Would you like to schedule a campus visit or know more about any specific facility?`;
}

function generatePlacementResponse() {
    return `**Alliance University Placements - Outstanding Success! 🎯**

**2024 Placement Achievements:**
• **Overall Placement Rate:** 93% (consistent year-on-year)
• **Total Recruiting Partners:** 800+ companies
• **Annual Job Offers:** 6,000+ positions
• **Highest Package:** ₹60.10 LPA (B.Tech Computer Science)
• **Average Package:** ₹8.5 LPA across all programs
• **MBA Package Growth:** 11.8% increase from previous year

**Top Recruiting Companies:**

**Technology Giants:**
• Amazon, Google, Microsoft, Meta, Apple
• IBM, Oracle, SAP, Adobe, Salesforce
• TCS, Infosys, Wipro, HCL, Capgemini
• Dell Technologies, HP, Intel, Cisco

**Consulting & Finance:**
• Deloitte, PwC, KPMG, Ernst & Young
• Accenture, McKinsey & Company
• Boston Consulting Group, Bain & Company
• Goldman Sachs, Morgan Stanley, JP Morgan

**Banking & Financial Services:**
• HDFC Bank, ICICI Bank, Axis Bank
• Kotak Mahindra, Yes Bank, IndusInd Bank
• Mutual fund companies and insurance firms

**Other Major Recruiters:**
• Hindustan Unilever, Nestlé, P&G
• Flipkart, Amazon (E-commerce), Swiggy
• Aditya Birla Group, Tata Group, Mahindra
• Bosch, Mercedes-Benz, BMW, Ashok Leyland

**Career Advancement & Networking (CAN) Cell Services:**
• **Pre-placement Training:** Resume writing, interview skills, GD practice
• **Industry Mentorship:** One-on-one guidance from professionals
• **Mock Interviews:** Sector-specific preparation sessions
• **Soft Skills Development:** Communication, leadership, teamwork
• **Entrepreneurship Support:** Incubation and startup guidance
• **Alumni Network:** 25,000+ successful professionals worldwide

**Sector-wise Placement Distribution:**
• Information Technology: 25%
• Research & Consulting: 20%
• Business Development & Sales: 15%
• Finance & Banking: 10%
• Core Engineering: 8%
• Healthcare & Pharma: 7%
• Others: 15%

**Internship Programs:**
• 100% students complete industry internships
• Average stipend: ₹15,000-25,000 per month
• Many internships convert to full-time offers

**Career Support Features:**
• Lifetime placement assistance
• Career transition support for alumni
• Professional development workshops
• Industry networking events

**Placement Contact:**
📧 careers@alliance.edu.in
🌐 can.alliance.edu.in
📞 +91-80-26786020

Which industry sector are you most interested in for your career goals?`;
}

// Main application routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'chatbot.html'));
});

app.get('/old', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({
        success: false,
        error: error.message || 'Internal server error'
    });
});

// Start the server
server.listen(PORT, HOST, () => {
    console.log(`🎓 Alliance University Modern Chatbot Server running at http://${HOST}:${PORT}`);
    console.log(`📱 Open http://localhost:${PORT} in your browser to start chatting!`);
    console.log(`🔌 WebSocket server available at ws://localhost:${PORT}/ws`);
    console.log(`🔄 Server started on ${new Date().toLocaleString()}`);
    console.log(`\n✨ Features enabled:`);
    console.log(`   • Glassmorphism UI with light/dark themes`);
    console.log(`   • Real-time WebSocket communication`);
    console.log(`   • Session management and message history`);
    console.log(`   • File upload and emoji picker`);
    console.log(`   • PDF/Markdown export functionality`);
    console.log(`   • Mobile-responsive design`);
    console.log(`   • Sound notifications`);
    console.log(`   • Alliance University authentic data\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n🛑 SIGINT received, shutting down gracefully');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});