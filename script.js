/**
 * Alliance University Chatbot - Main JavaScript File
 * A comprehensive chatbot application for Alliance University
 * Features: User data collection, conversation flow, responsive design
 */

// Application State
class ChatbotApp {
    constructor() {
        this.isOpen = false;
        this.currentStep = 'greeting'; // greeting, name, phone, email, conversation
        this.userData = {
            name: '',
            phone: '',
            email: ''
        };
        this.conversationHistory = [];
        this.init();
    }

    // Initialize the application
    init() {
        this.bindEvents();
        this.hideLoader();
        this.loadSessionData();
        this.initializeChat();
    }

    // Bind all event listeners
    bindEvents() {
        const toggle = document.getElementById('chatbotToggle');
        const minimizeBtn = document.getElementById('minimizeBtn');
        const clearBtn = document.getElementById('clearChatBtn');
        const sendBtn = document.getElementById('sendButton');
        const chatInput = document.getElementById('chatInput');
        const suggestions = document.querySelectorAll('.suggestion-chip');

        toggle.addEventListener('click', () => this.toggleChatbot());
        minimizeBtn.addEventListener('click', () => this.toggleChatbot());
        clearBtn.addEventListener('click', () => this.clearChat());
        sendBtn.addEventListener('click', () => this.sendMessage());
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Quick suggestions
        suggestions.forEach(chip => {
            chip.addEventListener('click', () => {
                const message = chip.getAttribute('data-message');
                if (this.currentStep === 'conversation') {
                    this.handleUserInput(message);
                }
            });
        });
    }

    // Hide loading overlay
    hideLoader() {
        setTimeout(() => {
            const overlay = document.getElementById('loadingOverlay');
            overlay.classList.add('hidden');
        }, 1500);
    }

    // Load session data from localStorage
    loadSessionData() {
        const saved = localStorage.getItem('allianceChat');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.userData = { ...this.userData, ...data.userData };
                this.currentStep = data.currentStep || 'greeting';
                this.conversationHistory = data.conversationHistory || [];
            } catch (e) {
                console.log('No valid session data found');
            }
        }
    }

    // Save session data to localStorage
    saveSessionData() {
        const data = {
            userData: this.userData,
            currentStep: this.currentStep,
            conversationHistory: this.conversationHistory
        };
        localStorage.setItem('allianceChat', JSON.stringify(data));
    }

    // Initialize chat with appropriate message
    initializeChat() {
        if (this.currentStep === 'greeting') {
            this.showGreeting();
        } else if (this.currentStep === 'conversation' && this.userData.name) {
            this.restoreConversation();
        }
    }

    // Show initial greeting
    showGreeting() {
        const messagesContainer = document.getElementById('chatMessages');
        const welcomeMsg = messagesContainer.querySelector('.welcome-message');
        
        if (welcomeMsg) {
            setTimeout(() => {
                this.addBotMessage("To get started, could you please tell me your full name?");
                this.currentStep = 'name';
            }, 1000);
        }
    }

    // Restore previous conversation
    restoreConversation() {
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.innerHTML = '';
        
        this.addBotMessage(`Welcome back, ${this.userData.name}! 👋 How can I help you today?`);
        this.showQuickSuggestions();
    }

    // Toggle chatbot window
    toggleChatbot() {
        const window = document.getElementById('chatbotWindow');
        const chatIcon = document.getElementById('chatIcon');
        const closeIcon = document.getElementById('closeIcon');

        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            window.classList.add('active');
            chatIcon.style.display = 'none';
            closeIcon.style.display = 'block';
            this.focusInput();
        } else {
            window.classList.remove('active');
            chatIcon.style.display = 'block';
            closeIcon.style.display = 'none';
        }
    }

    // Focus on input field
    focusInput() {
        setTimeout(() => {
            document.getElementById('chatInput').focus();
        }, 300);
    }

    // Clear entire chat
    clearChat() {
        if (confirm('Are you sure you want to clear the chat history?')) {
            localStorage.removeItem('allianceChat');
            this.userData = { name: '', phone: '', email: '' };
            this.currentStep = 'greeting';
            this.conversationHistory = [];
            
            const messagesContainer = document.getElementById('chatMessages');
            messagesContainer.innerHTML = `
                <div class="welcome-message">
                    <div class="bot-message">
                        <div class="message-avatar">
                            <img src="images/university-logo.svg" alt="Bot">
                        </div>
                        <div class="message-content">
                            <div class="message-bubble bot-bubble">
                                <p>Hello! Welcome to Alliance University. I'm here to assist you with admissions, courses, and campus information. 🎓</p>
                                <span class="message-time">Just now</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            this.hideQuickSuggestions();
            this.showGreeting();
        }
    }

    // Send message handler
    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;

        this.addUserMessage(message);
        input.value = '';
        
        this.handleUserInput(message);
    }

    // Handle user input based on current step
    handleUserInput(message) {
        switch (this.currentStep) {
            case 'name':
                this.handleNameInput(message);
                break;
            case 'phone':
                this.handlePhoneInput(message);
                break;
            case 'email':
                this.handleEmailInput(message);
                break;
            case 'conversation':
                this.handleConversationInput(message);
                break;
        }
        
        this.saveSessionData();
    }

    // Handle name input
    handleNameInput(message) {
        if (message.length < 2) {
            this.addBotMessage("Please enter a valid full name with at least 2 characters.");
            return;
        }

        this.userData.name = message;
        this.addBotMessage(`Nice to meet you, ${this.userData.name}! 😊 Now, could you please share your phone number? (10 digits)`);
        this.currentStep = 'phone';
    }

    // Handle phone input
    handlePhoneInput(message) {
        const phoneRegex = /^\d{10}$/;
        const cleanPhone = message.replace(/\D/g, '');
        
        if (!phoneRegex.test(cleanPhone)) {
            this.addBotMessage("Please enter a valid 10-digit phone number (e.g., 9876543210).");
            return;
        }

        this.userData.phone = cleanPhone;
        this.addBotMessage("✅ Phone number accepted! Finally, please provide your email address.");
        this.currentStep = 'email';
    }

    // Handle email input
    handleEmailInput(message) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(message.trim())) {
            this.addBotMessage("Please enter a valid email address (e.g., student@email.com).");
            return;
        }

        this.userData.email = message.trim();
        this.addBotMessage("📧 Email looks good! Thank you for providing your details. I'm now ready to assist you with any questions about Alliance University!");
        
        setTimeout(() => {
            this.addBotMessage(`What would you like to know about Alliance University, ${this.userData.name}? You can ask about courses, admissions, fees, campus facilities, placements, or anything else!`);
            this.currentStep = 'conversation';
            this.showQuickSuggestions();
        }, 1500);
    }

    // Handle conversation input
    handleConversationInput(message) {
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.getBotResponse(message.toLowerCase());
            this.addBotMessage(response);
        }, 1500);
    }

    // Generate bot response for queries
    getBotResponse(message) {
        // Phone number validation (if user enters phone again)
        const phoneRegex = /^\d{10}$/;
        const phoneNumber = message.replace(/\D/g, '');
        if (phoneRegex.test(phoneNumber)) {
            return "✅ Phone number accepted! I already have your contact details. How else can I help you today?";
        }
        
        // Email validation (if user enters email again)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(message.trim())) {
            return "📧 Email looks good! I already have your contact information. What would you like to know about Alliance University?";
        }

        // B.Tech and Engineering Programs
        if (message.includes('btech') || message.includes('b.tech') || message.includes('engineering') || 
            message.includes('computer') || message.includes('ai') || message.includes('ml') || 
            message.includes('cse') || message.includes('mechanical') || message.includes('civil')) {
            return `Great choice, ${this.userData.name}! 💻 Alliance University offers excellent B.Tech programs:\n\n• Computer Science & Engineering\n• AI & Data Science\n• AI & Machine Learning\n• Aerospace Engineering\n• Mechanical Engineering\n• Civil Engineering\n• Electronics & Communication\n• Cyber Security\n• Cloud Computing\n• Blockchain Technologies\n\nFees: ₹6.25-20 lakhs (total program)\nAdmission: Through JEE Main/CUET\n\nWould you like specific details about any program?`;
        }

        // MBA Programs
        if (message.includes('mba') || message.includes('business') || message.includes('management')) {
            return `Excellent choice! 📈 Our MBA program is IACBE accredited:\n\n• Duration: 2 years\n• Fees: ₹15-18 lakhs\n• Entrance: CAT/XAT/MAT/GMAT/CMAT accepted\n• Average Placement: ₹8.3 LPA\n• Highest Placement: ₹60 LPA\n• 800+ recruiting companies\n\nSpecializations available in Marketing, Finance, HR, Operations, and more. Need details about any specific area?`;
        }

        // Admissions
        if (message.includes('admission') || message.includes('apply') || message.includes('requirement') || 
            message.includes('eligibility') || message.includes('process')) {
            return `Here's the admission process, ${this.userData.name}: 📝\n\n**Undergraduate:**\n• 12th with 50% marks (45% for reserved)\n• Entrance: JEE Main/CUET/CLAT (program specific)\n\n**Postgraduate:**\n• Bachelor's degree with 50% marks\n• Relevant entrance exam scores\n\n**Application:**\n• Fee: ₹1,000\n• Apply online: apply.alliance.edu.in\n• Documents: Academic transcripts, ID proof\n\nWhich program interests you?`;
        }

        // Fees and Costs
        if (message.includes('fee') || message.includes('cost') || message.includes('tuition') || 
            message.includes('price') || message.includes('money') || message.includes('expensive')) {
            return `Here's our fee structure: 💰\n\n• **B.Tech:** ₹6.25-20 lakhs\n• **MBA:** ₹15-18 lakhs\n• **BCom (Hons):** ₹3-6 lakhs\n• **BBA:** Varies by specialization\n• **Law Programs:** Contact for details\n\n**Great News!** ₹6 crores in scholarships available annually!\n• Merit-based scholarships\n• Category-based (SC/ST/OBC)\n• Alumni scholarships\n\nNeed scholarship eligibility details?`;
        }

        // Campus and Facilities
        if (message.includes('campus') || message.includes('tour') || message.includes('visit') || 
            message.includes('facilities') || message.includes('hostel') || message.includes('accommodation')) {
            return `Our campus is stunning! 🏫\n\n**Campus Highlights:**\n• 55+ acre green campus with beautiful architecture\n• Modern classrooms with state-of-the-art technology\n• Impressive main atrium with grand staircases\n• 50,000 sq ft library with seating for 1,000+ students\n• Sports complex, gymnasium & recreational facilities\n• Fully Wi-Fi enabled campus\n• Multiple dining options with 4 meal times daily\n\n**Hostels:**\n• 6 separate hostels for boys & girls\n• Single/double/triple sharing options\n• 24x7 internet, security & modern amenities\n• Hostel fees: ₹60,000-₹96,000\n\n**Location:** Chikkahagade Cross, Chandapura-Anekal Main Road, Bengaluru\n\nCheck out our Campus Gallery section above to see actual photos of our facilities! Would you like to schedule a campus visit?`;
        }

        // Placements and Careers
        if (message.includes('placement') || message.includes('job') || message.includes('career') || 
            message.includes('recruiter') || message.includes('salary') || message.includes('package')) {
            return `Excellent placement record! 🎯\n\n**Placement Highlights:**\n• 800+ recruiting companies\n• 6,000+ job offers annually\n• Average package: ₹8.3 LPA\n• Highest package: ₹60 LPA\n• 100% placement claimed\n\n**Top Recruiters:**\n• Accenture, IBM, Tech Mahindra\n• HDFC Bank, Axis Bank, KPMG\n• Mahindra, Dell, HCL, Oracle\n• Cognizant, Nestle, BOSCH\n• PwC, Unacademy\n\nWhich field interests you for placement?`;
        }

        // Scholarships
        if (message.includes('scholarship') || message.includes('financial aid') || message.includes('discount')) {
            return `Great scholarship opportunities! 🏆\n\n**Total Value:** ₹6 crores annually\n\n**Types Available:**\n• Merit-based (CUET/JEE scores)\n• Category-based (SC/ST/OBC)\n• Alumni scholarships (15% for PG)\n• Employee scholarships\n• Co-curricular achievements\n• Sports scholarships\n\n**Eligibility:** Based on academic performance, entrance scores, and category.\n\nWant help with scholarship applications?`;
        }

        // Law Programs
        if (message.includes('law') || message.includes('legal') || message.includes('llb') || message.includes('clat')) {
            return `Alliance School of Law is top-ranked! ⚖️\n\n**Programs Offered:**\n• BA LLB (5 years)\n• BBA LLB (5 years)\n• LLM (Postgraduate)\n\n**Features:**\n• CLAT entrance required\n• Excellent moot court facilities\n• Legal internship opportunities\n• Strong industry connections\n• Corporate law focus\n\nInterested in legal career guidance?`;
        }

        // Contact Information
        if (message.includes('contact') || message.includes('phone') || message.includes('email') || 
            message.includes('address') || message.includes('location')) {
            return `Here's how to reach us: 📞\n\n**Phone:**\n• Main: +91 80 4619 9000\n• Admissions: +91 96200 09825\n\n**Email:** enquiry@alliance.edu.in\n\n**Address:**\nChikkahagade Cross,\nChandapura-Anekal Main Road,\nAnekal, Bengaluru - 562106\n\n**Website:** www.alliance.edu.in\n**Apply Online:** apply.alliance.edu.in\n\nI already have your contact details and can arrange a callback!`;
        }

        // Thank you responses
        if (message.includes('thank') || message.includes('thanks')) {
            return `You're most welcome, ${this.userData.name}! 😊 I'm here to help with any Alliance University questions. Feel free to ask about admissions, courses, campus life, or anything else!`;
        }

        // Greetings
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            return `Hello again, ${this.userData.name}! 👋 How can I assist you with Alliance University today? You can ask about our programs, admissions, campus facilities, or anything else!`;
        }

        // Default response for unrelated queries
        return `I'd love to help you with that, ${this.userData.name}! However, I specialize in Alliance University information. I can assist with:\n\n• Course details (B.Tech, MBA, Law, etc.)\n• Admission processes & requirements\n• Fees & scholarship information\n• Campus facilities & hostel details\n• Placement statistics\n• Contact information\n\nWhat would you like to know about Alliance University?`;
    }

    // Add user message to chat
    addUserMessage(message) {
        const messagesContainer = document.getElementById('chatMessages');
        const userInitial = this.userData.name ? this.userData.name.charAt(0).toUpperCase() : 'U';
        
        const messageHTML = `
            <div class="user-message">
                <div class="message-avatar">${userInitial}</div>
                <div class="message-content">
                    <div class="message-bubble user-bubble">
                        <p>${this.escapeHtml(message)}</p>
                        <span class="message-time">${this.getCurrentTime()}</span>
                    </div>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
        
        // Save to conversation history
        this.conversationHistory.push({
            type: 'user',
            message: message,
            timestamp: new Date().toISOString()
        });
    }

    // Add bot message to chat
    addBotMessage(message) {
        const messagesContainer = document.getElementById('chatMessages');
        
        const messageHTML = `
            <div class="bot-message">
                <div class="message-avatar">
                    <img src="images/university-logo.svg" alt="Bot">
                </div>
                <div class="message-content">
                    <div class="message-bubble bot-bubble">
                        <p>${this.formatBotMessage(message)}</p>
                        <span class="message-time">${this.getCurrentTime()}</span>
                    </div>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
        
        // Save to conversation history
        this.conversationHistory.push({
            type: 'bot',
            message: message,
            timestamp: new Date().toISOString()
        });
    }

    // Format bot message with line breaks
    formatBotMessage(message) {
        return this.escapeHtml(message).replace(/\n/g, '<br>');
    }

    // Show typing indicator
    showTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        indicator.style.display = 'flex';
        this.scrollToBottom();
    }

    // Hide typing indicator
    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        indicator.style.display = 'none';
    }

    // Show quick suggestions
    showQuickSuggestions() {
        const suggestions = document.getElementById('quickSuggestions');
        suggestions.style.display = 'flex';
        this.scrollToBottom();
    }

    // Hide quick suggestions
    hideQuickSuggestions() {
        const suggestions = document.getElementById('quickSuggestions');
        suggestions.style.display = 'none';
    }

    // Scroll to bottom of chat
    scrollToBottom() {
        setTimeout(() => {
            const messagesContainer = document.getElementById('chatMessages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
    }

    // Get current time formatted
    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// University Information Database
const universityDB = {
    courses: {
        btech: {
            programs: [
                'Computer Science & Engineering',
                'AI & Data Science',
                'AI & Machine Learning',
                'Aerospace Engineering',
                'Mechanical Engineering',
                'Civil Engineering',
                'Electronics & Communication',
                'Cyber Security',
                'Cloud Computing',
                'Blockchain Technologies'
            ],
            fees: '₹6.25-20 lakhs',
            duration: '4 years',
            entrance: 'JEE Main/CUET'
        },
        mba: {
            duration: '2 years',
            fees: '₹15-18 lakhs',
            entrance: 'CAT/XAT/MAT/GMAT/CMAT',
            accreditation: 'IACBE',
            avgPlacement: '₹8.3 LPA',
            highestPlacement: '₹60 LPA'
        },
        law: {
            programs: ['BA LLB (5 years)', 'BBA LLB (5 years)', 'LLM'],
            entrance: 'CLAT',
            features: 'Moot court, Legal internships'
        }
    },
    
    contact: {
        phone: '+91 80 4619 9000',
        admissions: '+91 96200 09825',
        email: 'enquiry@alliance.edu.in',
        website: 'www.alliance.edu.in',
        address: 'Chikkahagade Cross, Chandapura-Anekal Main Road, Anekal, Bengaluru - 562106'
    },
    
    facilities: {
        campus: '60-acre green campus',
        location: 'Anekal, Bangalore (21km from city)',
        amenities: [
            'Modern classrooms & laboratories',
            'State-of-the-art library',
            'Sports complex & gymnasium',
            'Wi-Fi enabled campus',
            'Hostels with modern amenities',
            'Multiple cafeterias'
        ]
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create placeholder logo if not exists
    const createPlaceholderLogo = () => {
        const img = new Image();
        img.onload = () => {
            console.log('University logo loaded successfully');
        };
        img.onerror = () => {
            console.log('Creating placeholder logo');
            // Create a simple SVG placeholder if image doesn't exist
            const svgLogo = `data:image/svg+xml;base64,${btoa(`
                <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="50" cy="50" r="45" fill="#1e3a8a"/>
                    <text x="50" y="60" font-family="Arial, sans-serif" font-size="24" fill="white" text-anchor="middle" font-weight="bold">AU</text>
                </svg>
            `)}`;
            
            // Replace all logo images with placeholder
            document.querySelectorAll('img[src*="university-logo"]').forEach(img => {
                img.src = svgLogo;
            });
        };
        img.src = 'images/university-logo.svg';
    };
    
    createPlaceholderLogo();
    
    // Initialize the chatbot application
    window.chatbotApp = new ChatbotApp();
    
    // Initialize interactive image functionality
    initializeInteractiveImage();
});

// Interactive Image Functionality
function initializeInteractiveImage() {
    // Comprehensive Alliance University Information Database
    const facilityInfo = {
        'academic-programs': {
            title: 'Academic Programs',
            icon: '🎓',
            description: 'Alliance University offers 11 specialized schools with comprehensive programs across multiple disciplines, focusing on innovation and industry-aligned curriculum.',
            details: {
                title: '11 Schools & Academic Programs',
                content: [
                    '<strong>B.Tech Programs:</strong> Computer Science, AI/ML, Aerospace, Mechanical, Civil, ECE, Cyber Security, Cloud Computing, Blockchain, IoT',
                    '<strong>MBA Program:</strong> IACBE Accredited, AACSB Member, ranked 3rd Best Private B-School in India',
                    '<strong>Law Programs:</strong> BA LLB (5 years), BBA LLB (5 years), LLB (3 years), LLM (1-2 years), PhD in Law',
                    '<strong>Design Programs:</strong> Game Design, Interaction Design, Interior Design, Product Design, Transportation Design',
                    '<strong>Liberal Arts:</strong> Media Studies, Creative Writing, Economics, Film & Media Studies',
                    '<strong>Science Programs:</strong> Applied Mathematics, Computer Science, Data Science, Psychology, Statistics',
                    '<strong>Business Programs:</strong> BBA (Business Analytics, FinTech, E-Commerce), BCom (Hons)',
                    '<strong>Doctoral Programs:</strong> PhD in Management, Engineering, Law, Economics, Liberal Arts',
                    '<strong>Specialized Schools:</strong> Advanced Computing, Applied Engineering, Economics, Performing Arts',
                    '<strong>Accreditations:</strong> UGC recognized, QS IGAUGE Diamond rating, NIRF ranked'
                ]
            }
        },
        'career-guidance': {
            title: 'Career Guidance & Placements',
            icon: '👨‍💼',
            description: 'Alliance University\'s Career Advancement and Networking (CAN) Cell provides comprehensive placement support with 800+ recruiting companies and consistent 93% placement rate.',
            details: {
                title: 'Placement Excellence (2024 Statistics)',
                content: [
                    '<strong>Placement Highlights:</strong> 93% placement rate, 800+ recruiting companies, 6,000+ job offers',
                    '<strong>Package Details:</strong> Highest ₹60.10 LPA (B.Tech CSE), Average ₹8.5 LPA, 11.8% growth in MBA packages',
                    '<strong>Top Recruiters:</strong> Amazon, Google, Microsoft, IBM, Deloitte, PwC, KPMG, Ernst & Young, HCL, TCS',
                    '<strong>Sector Distribution:</strong> IT/ITES (25%), Research & Consulting (20%), Business Development (15%), Finance (10%)',
                    '<strong>Career Services:</strong> One-on-one career counseling, mock interviews, resume building, skill development',
                    '<strong>Industry Exposure:</strong> Guest lectures, corporate events, workshops, live projects, internships',
                    '<strong>Alumni Network:</strong> Strong professional connections across industries, mentorship programs',
                    '<strong>International Opportunities:</strong> Global placement support, MoUs with international companies',
                    '<strong>Entrepreneurship Support:</strong> Startup incubation, business plan development, funding assistance',
                    '<strong>Contact:</strong> careers@alliance.edu.in, can.alliance.edu.in'
                ]
            }
        },
        'campus-life': {
            title: 'Campus Life & Facilities',
            icon: '🏛️',
            description: 'Experience vibrant campus life on our 55+ acre green campus with state-of-the-art infrastructure, modern facilities, and a thriving student community.',
            details: {
                title: 'World-Class Campus Infrastructure',
                content: [
                    '<strong>Campus Overview:</strong> 55+ acres with lush greenery, fully Wi-Fi enabled, air-conditioned classrooms',
                    '<strong>Library:</strong> 50,000 sq ft independent building, seating for 1,000+ students, extensive digital resources',
                    '<strong>Hostels:</strong> 6 hostels (boys & girls), single/double/triple sharing, 24x7 internet, ₹60,000-₹96,000 fees',
                    '<strong>Sports Facilities:</strong> Cricket & football fields, basketball court, volleyball court, gymnasium, badminton court',
                    '<strong>Recreation:</strong> Dancing/Zumba studio, yoga studio, table tennis, expert instructors available',
                    '<strong>Student Clubs:</strong> Marketrix, Prometheus, Genesis, Legal Aid Cell, Rotaract Club, Human Rights Cell',
                    '<strong>Cultural Activities:</strong> Debate, dance, drama, fashion shows, Athlos sports event (40 colleges)',
                    '<strong>Dining:</strong> Food court with 4 dining areas, multi-cuisine meals 4 times daily, veg & non-veg options',
                    '<strong>Health Services:</strong> Health center with resident doctor, 24x7 ambulance, psychological counselors',
                    '<strong>Other Amenities:</strong> ATMs, saloons, bookstores, modern laundry, transportation buses, guest house'
                ]
            }
        },
        'scholarships': {
            title: 'Scholarships & Financial Aid',
            icon: '💰',
            description: 'Alliance University offers scholarships worth ₹6 crores for high-achieving students, with merit-based and need-based financial assistance up to 100% fee waiver.',
            details: {
                title: 'Comprehensive Scholarship Programs',
                content: [
                    '<strong>Total Funding:</strong> ₹6 crores in scholarship pool across all programs',
                    '<strong>Merit Scholarships:</strong> Up to 100% tuition fee waiver for 95%+ in Class X, XII',
                    '<strong>AUSAT Scholarships:</strong> 25% fee waiver for 90%+ percentile + 80%+ academics',
                    '<strong>National Entrance:</strong> Up to 50% fee waiver based on JEE Mains/SAT scores for B.Tech',
                    '<strong>Sports Scholarships:</strong> 100% fee waiver + free accommodation for international level participation',
                    '<strong>Category-Based:</strong> SC/ST scholarships, differently abled support (40% disability)',
                    '<strong>Financial Need:</strong> Income-based assistance, tax return evaluation for eligibility',
                    '<strong>Alumni Benefits:</strong> Scholarships for family members (spouses, children, siblings)',
                    '<strong>PhD Support:</strong> ₹35,000 monthly fellowship + ₹25,000 annual research allowance',
                    '<strong>Application:</strong> scholarship.au@alliance.edu.in, July 30th renewal deadline, personal interview required'
                ]
            }
        }
    };

    // Setup info cards
    const infoCards = document.querySelectorAll('.info-card');
    infoCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const section = e.currentTarget.getAttribute('data-section');
            showModal(section, facilityInfo);
        });

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const section = e.currentTarget.getAttribute('data-section');
                showModal(section, facilityInfo);
            }
        });
    });

    // Setup gallery functionality
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const imageSrc = e.currentTarget.getAttribute('data-image');
            const title = e.currentTarget.getAttribute('data-title');
            showImagePreview(imageSrc, title);
        });
    });

    // Setup modal event listeners
    setupModalEventListeners();
}

function showModal(section, facilityInfo) {
    const info = facilityInfo[section];
    if (!info) return;

    const modal = document.getElementById('infoModal');
    
    // Update modal content
    document.getElementById('modalTitle').textContent = info.title;
    document.getElementById('modalIcon').textContent = info.icon;
    document.getElementById('modalDescription').textContent = info.description;

    const detailsContainer = document.getElementById('modalDetails');
    detailsContainer.innerHTML = `
        <h4>${info.details.title}</h4>
        <ul>
            ${info.details.content.map(item => `<li>${item}</li>`).join('')}
        </ul>
    `;

    // Show modal with animation
    modal.style.display = 'block';
    setTimeout(() => {
        modal.style.opacity = '1';
    }, 10);

    // Track interaction
    console.log(`User viewed information about: ${info.title}`);
}

// Image preview function
function showImagePreview(imageSrc, title) {
    const modal = document.createElement('div');
    modal.className = 'image-preview-modal';
    modal.innerHTML = `
        <div class="image-preview-content">
            <button class="image-preview-close" aria-label="Close image preview">&times;</button>
            <img src="${imageSrc}" alt="${title}" class="preview-image">
            <div class="image-preview-caption">
                <h3>${title}</h3>
                <p>Alliance University Campus</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close functionality
    const closeBtn = modal.querySelector('.image-preview-close');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
    
    // Escape key to close
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
            if (document.body.contains(modal)) {
                document.body.removeChild(modal);
            }
            document.removeEventListener('keydown', escapeHandler);
        }
    });
    
    // Animate in
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

function closeModal() {
    const modal = document.getElementById('infoModal');
    modal.style.opacity = '0';
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

function setupModalEventListeners() {
    const modal = document.getElementById('infoModal');
    
    // Close button handlers
    const closeButtons = [
        document.getElementById('closeModal'),
        document.getElementById('closeModalBtn')
    ];

    closeButtons.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', closeModal);
        }
    });

    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });

    // Ask Chatbot button
    const askChatbotBtn = document.getElementById('askChatbot');
    if (askChatbotBtn) {
        askChatbotBtn.addEventListener('click', () => {
            closeModal();
            openChatbot();
        });
    }
}

function openChatbot() {
    // Open the chatbot if it exists
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    
    if (chatbotToggle && chatbotWindow) {
        chatbotWindow.classList.add('active');
        chatbotToggle.style.display = 'none';
        
        // Focus on input field if available
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            setTimeout(() => messageInput.focus(), 500);
        }
    }
}

// Export for potential future integrations
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChatbotApp, universityDB, initializeInteractiveImage };
}