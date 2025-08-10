/**
 * Modern AI Chatbot Application
 * Alliance University Virtual Assistant
 * Features: Glassmorphism UI, Theme Toggle, Emoji Picker, File Upload, Export
 */

class AllianceChatbot {
    constructor() {
        this.messages = [];
        this.sessionMemory = [];
        this.isTyping = false;
        this.currentTheme = 'light';
        this.userAvatarSrc = null;
        this.messageCount = 0;
        this.maxMemoryLength = 10;
        this.isConnected = true;
        
        // Audio context for notifications
        this.audioContext = null;
        this.notificationEnabled = true;
        
        // Initialize the application
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.setupTheme();
        this.setupEmojiPicker();
        this.setupWebSocket();
        this.updateConnectionStatus();
        this.loadSessionData();
        
        // Auto-resize textarea
        this.setupTextareaAutoResize();
        
        // Initialize focus
        document.getElementById('messageInput').focus();
        
        console.log('🎓 Alliance University Chatbot initialized');
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Message input
        const messageInput = document.getElementById('messageInput');
        messageInput.addEventListener('input', (e) => {
            this.handleInputChange(e);
        });
        
        messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Send button
        document.getElementById('sendBtn').addEventListener('click', () => {
            this.sendMessage();
        });

        // Emoji picker
        document.getElementById('emojiBtn').addEventListener('click', () => {
            this.toggleEmojiPicker();
        });

        // Image upload
        document.getElementById('imageBtn').addEventListener('click', () => {
            document.getElementById('imageUpload').click();
        });
        
        document.getElementById('imageUpload').addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });

        // Avatar upload
        document.getElementById('userAvatar').addEventListener('click', () => {
            document.getElementById('avatarUpload').click();
        });
        
        document.getElementById('avatarUpload').addEventListener('change', (e) => {
            this.handleAvatarUpload(e);
        });

        // Close emoji picker when clicking outside
        document.addEventListener('click', (e) => {
            const emojiPicker = document.getElementById('emojiPicker');
            const emojiBtn = document.getElementById('emojiBtn');
            
            if (!emojiPicker.contains(e.target) && e.target !== emojiBtn) {
                emojiPicker.style.display = 'none';
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'k':
                        e.preventDefault();
                        this.clearChat();
                        break;
                    case 's':
                        e.preventDefault();
                        this.exportChat();
                        break;
                    case 'd':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                }
            }
        });
    }

    setupTheme() {
        // Load saved theme
        const savedTheme = localStorage.getItem('chatbot-theme') || 'light';
        this.setTheme(savedTheme);
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.body.className = `${theme}-theme`;
        
        const themeIcon = document.getElementById('themeIcon');
        themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        localStorage.setItem('chatbot-theme', theme);
        
        // Animate theme transition
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    setupEmojiPicker() {
        const emojiCategories = {
            smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏'],
            people: ['👨', '👩', '🧑', '👶', '👧', '🧒', '👦', '👴', '👵', '🧓', '👨‍💼', '👩‍💼', '👨‍🎓', '👩‍🎓', '👨‍🏫', '👩‍🏫', '👨‍💻', '👩‍💻', '👨‍🔬', '👩‍🔬', '👷', '👮', '🕵️', '💂', '👸', '🤴', '👳', '👲'],
            objects: ['📱', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '⏰', '⏲️', '⏱️', '⏳', '📚', '📖', '📝'],
            symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈']
        };

        const emojiGrid = document.getElementById('emojiGrid');
        const categories = document.querySelectorAll('.emoji-category');
        
        // Set default category
        this.showEmojiCategory('smileys', emojiCategories);
        
        categories.forEach(category => {
            category.addEventListener('click', (e) => {
                categories.forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                this.showEmojiCategory(e.target.dataset.category, emojiCategories);
            });
        });
    }

    showEmojiCategory(category, emojiCategories) {
        const emojiGrid = document.getElementById('emojiGrid');
        emojiGrid.innerHTML = '';
        
        emojiCategories[category].forEach(emoji => {
            const emojiBtn = document.createElement('button');
            emojiBtn.className = 'emoji-item';
            emojiBtn.textContent = emoji;
            emojiBtn.addEventListener('click', () => {
                this.insertEmoji(emoji);
            });
            emojiGrid.appendChild(emojiBtn);
        });
    }

    toggleEmojiPicker() {
        const emojiPicker = document.getElementById('emojiPicker');
        const isVisible = emojiPicker.style.display === 'block';
        emojiPicker.style.display = isVisible ? 'none' : 'block';
    }

    insertEmoji(emoji) {
        const messageInput = document.getElementById('messageInput');
        const start = messageInput.selectionStart;
        const end = messageInput.selectionEnd;
        const text = messageInput.value;
        
        messageInput.value = text.substring(0, start) + emoji + text.substring(end);
        messageInput.focus();
        messageInput.setSelectionRange(start + emoji.length, start + emoji.length);
        
        this.handleInputChange({ target: messageInput });
        document.getElementById('emojiPicker').style.display = 'none';
    }

    setupTextareaAutoResize() {
        const textarea = document.getElementById('messageInput');
        
        textarea.addEventListener('input', () => {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        });
    }

    handleInputChange(e) {
        const input = e.target;
        const length = input.value.length;
        const maxLength = parseInt(input.getAttribute('maxlength'));
        
        // Update character counter
        document.getElementById('charCount').textContent = length;
        
        // Update send button state
        const sendBtn = document.getElementById('sendBtn');
        sendBtn.disabled = length === 0 || length > maxLength;
        
        // Hide emoji picker if open
        if (document.getElementById('emojiPicker').style.display === 'block') {
            document.getElementById('emojiPicker').style.display = 'none';
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();
        
        if (!message) return;
        
        // Add user message
        this.addMessage('user', message);
        messageInput.value = '';
        this.handleInputChange({ target: messageInput });
        
        // Hide welcome section
        const welcomeSection = document.getElementById('welcomeSection');
        if (welcomeSection) {
            welcomeSection.style.display = 'none';
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Simulate API call delay
        await this.delay(1500 + Math.random() * 1000);
        
        // Get bot response
        const response = this.getBotResponse(message);
        
        // Hide typing indicator and add bot response
        this.hideTypingIndicator();
        this.addMessage('bot', response);
        
        // Play notification sound
        this.playNotificationSound();
        
        // Save to session memory
        this.sessionMemory.push({ user: message, bot: response });
        if (this.sessionMemory.length > this.maxMemoryLength) {
            this.sessionMemory.shift();
        }
        
        this.saveSessionData();
    }

    sendQuickMessage(message) {
        const messageInput = document.getElementById('messageInput');
        messageInput.value = message;
        messageInput.focus();
        this.sendMessage();
    }

    addMessage(sender, content, timestamp = new Date()) {
        const chatMessages = document.getElementById('chatMessages');
        const messageContainer = document.createElement('div');
        messageContainer.className = `message-container ${sender}-message`;
        
        const avatarHtml = sender === 'user' 
            ? `<div class="message-avatar">
                 <div class="user-avatar-msg">
                   ${this.userAvatarSrc ? 
                     `<img src="${this.userAvatarSrc}" alt="User" class="avatar-img">` : 
                     this.getUserInitial()}
                 </div>
               </div>`
            : `<div class="message-avatar">
                 <div class="bot-avatar">
                   <img src="attached_assets/image_1754803881809.png" alt="Bot" class="avatar-img">
                 </div>
               </div>`;
        
        messageContainer.innerHTML = `
            ${avatarHtml}
            <div class="message-content">
                <div class="message-bubble">
                    <div class="message-text">${this.formatMessage(content)}</div>
                    <div class="message-time">${this.formatTime(timestamp)}</div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
        
        // Update message count
        this.messageCount++;
        document.getElementById('messageCount').textContent = this.messageCount;
        
        // Store message
        this.messages.push({ sender, content, timestamp });
    }

    formatMessage(content) {
        // Convert markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/https?:\/\/[^\s]+/g, '<a href="$&" target="_blank" rel="noopener">$&</a>');
    }

    formatTime(timestamp) {
        return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    getUserInitial() {
        const userName = localStorage.getItem('chatbot-username') || 'U';
        return userName.charAt(0).toUpperCase();
    }

    showTypingIndicator() {
        this.isTyping = true;
        document.getElementById('typingIndicator').style.display = 'block';
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        document.getElementById('typingIndicator').style.display = 'none';
    }

    scrollToBottom() {
        const chatArea = document.getElementById('chatArea');
        setTimeout(() => {
            chatArea.scrollTo({
                top: chatArea.scrollHeight,
                behavior: 'smooth'
            });
        }, 100);
    }

    // Alliance University Bot Intelligence
    getBotResponse(message) {
        const msg = message.toLowerCase();
        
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

        // B.Tech and Engineering Programs
        if (msg.includes('btech') || msg.includes('b.tech') || msg.includes('engineering') || 
            msg.includes('computer') || msg.includes('ai') || msg.includes('ml') || 
            msg.includes('cse') || msg.includes('mechanical') || msg.includes('civil')) {
            return `**Excellent choice! 💻 Alliance University B.Tech Programs:**

**Computer Science & Engineering:**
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
• Industry-aligned curriculum
• Hands-on practical exposure
• International collaborations
• Excellent placement opportunities

Would you like specific details about any particular specialization?`;
        }

        // MBA Programs
        if (msg.includes('mba') || msg.includes('business') || msg.includes('management')) {
            return `**Outstanding choice! 📈 Alliance University MBA Program:**

**Accreditations & Rankings:**
• IACBE Accredited from USA
• AACSB Member Institution
• Ranked 3rd Best Private B-School in India

**Specializations Available:**
• Marketing Management
• Finance & Investment
• Human Resource Management
• Operations & Supply Chain
• International Business
• Digital Marketing
• Business Analytics

**Program Features:**
• Duration: 2 years
• Industry mentorship programs
• Global exposure opportunities
• Live projects with companies
• Average Package: ₹8.5 LPA
• Highest Package: ₹60.10 LPA

**Admission Requirements:**
• Bachelor's degree with 50% marks
• CAT/XAT/MAT/GMAT/CMAT scores accepted

Need more details about the admission process?`;
        }

        // Law Programs
        if (msg.includes('law') || msg.includes('legal') || msg.includes('llb') || msg.includes('clat')) {
            return `**Great choice for a legal career! ⚖️ Alliance University Law Programs:**

**Programs Offered:**
• **BA LLB (5 years)** - Integrated undergraduate law
• **BBA LLB (5 years)** - Business + Legal studies
• **LLB (3 years)** - For graduates
• **LLM (1-2 years)** - Master of Laws
• **PhD in Law** - Research programs

**Specializations:**
• Corporate Law
• Intellectual Property Rights
• Constitutional Law
• Criminal Law
• International Law
• Cyber Law
• Human Rights Law

**Key Features:**
• Experienced faculty with industry background
• Moot court competitions
• Legal aid clinic
• Internships with top law firms
• Strong alumni network
• Excellent placement support

**Admission:**
• CLAT/LSAT scores accepted
• Merit-based selection
• Scholarships available

Would you like information about the admission process or specific specializations?`;
        }

        // Design Programs
        if (msg.includes('design') || msg.includes('creative') || msg.includes('art') || msg.includes('ui') || msg.includes('ux')) {
            return `**Perfect for creative minds! 🎨 Alliance University Design Programs:**

**Programs Available:**
• **Game Design & Development**
• **Interaction Design (UI/UX)**
• **Interior & Spatial Design**
• **Product Design**
• **Transportation Design**
• **Communication Design**
• **Fashion Design**

**Program Highlights:**
• State-of-the-art design studios
• Industry-standard software training
• Portfolio development support
• Internships with design agencies
• Guest lectures by industry experts
• Design thinking methodology
• Hands-on project-based learning

**Career Opportunities:**
• UX/UI Designer
• Game Designer
• Product Designer
• Creative Director
• Design Consultant
• Freelance Designer

**Facilities:**
• Mac labs with latest software
• 3D printing facility
• Photography studio
• Material library
• Exhibition spaces

Interested in any specific design specialization?`;
        }

        // Admissions
        if (msg.includes('admission') || msg.includes('apply') || msg.includes('requirement') || 
            msg.includes('eligibility') || msg.includes('process') || msg.includes('entrance')) {
            return `**Alliance University Admission Process 📝**

**For Undergraduate Programs:**
• **Eligibility:** 12th grade with 50% marks (45% for reserved categories)
• **Entrance Exams:** JEE Main, CUET, CLAT (program-specific)
• **Application Fee:** ₹1,000

**For Postgraduate Programs:**
• **Eligibility:** Bachelor's degree with 50% marks
• **Entrance Exams:** CAT, XAT, MAT, GMAT, CMAT for MBA
• **Work Experience:** Preferred for some programs

**Application Process:**
1. **Online Application:** apply.alliance.edu.in
2. **Document Submission:** Academic transcripts, ID proof
3. **Entrance Exam Scores**
4. **Personal Interview** (for selected programs)
5. **Merit List & Admission**

**Important Dates:**
• Applications typically open in February
• Multiple admission cycles available
• Merit lists published regularly

**Required Documents:**
• 10th & 12th mark sheets
• Entrance exam scorecard
• Transfer certificate
• Migration certificate
• Category certificate (if applicable)

Which specific program are you interested in applying for?`;
        }

        // Fees and Costs
        if (msg.includes('fee') || msg.includes('cost') || msg.includes('tuition') || 
            msg.includes('price') || msg.includes('money') || msg.includes('expensive')) {
            return `**Alliance University Fee Structure 💰**

**Undergraduate Programs:**
• **B.Tech:** ₹8.00-15.00 lakhs (total program)
• **BBA:** ₹3.00-6.00 lakhs
• **BCom (Hons):** ₹3.00-6.00 lakhs
• **BA LLB/BBA LLB:** ₹10.00-12.00 lakhs (5 years)
• **Design Programs:** ₹8.00-12.00 lakhs

**Postgraduate Programs:**
• **MBA:** ₹15.00-18.00 lakhs (2 years)
• **LLM:** ₹2.50-4.00 lakhs
• **M.Tech:** ₹3.00-5.00 lakhs

**Additional Costs:**
• Hostel: ₹60,000-96,000 per year
• Food: ₹40,000-50,000 per year
• Books & Supplies: ₹15,000-20,000 per year

**💸 SCHOLARSHIP OPPORTUNITIES:**
**Total Scholarship Pool: ₹6 CRORES annually!**

• **Merit Scholarships:** Up to 100% fee waiver
• **AUSAT Scholarships:** 25% fee waiver for top performers
• **Sports Scholarships:** 100% waiver + free accommodation
• **Category-based:** SC/ST/OBC scholarships
• **Alumni Scholarships:** For family members

**Payment Options:**
• Semester-wise payment available
• Education loan assistance provided
• EMI options through partner banks

Would you like specific scholarship eligibility details?`;
        }

        // Campus and Facilities
        if (msg.includes('campus') || msg.includes('tour') || msg.includes('visit') || 
            msg.includes('facilities') || msg.includes('hostel') || msg.includes('accommodation')) {
            return `**Alliance University Campus - A World-Class Experience! 🏫**

**Campus Overview:**
• **Size:** 55+ acres of lush green campus
• **Location:** Chikkahagade Cross, Chandapura-Anekal Main Road, Bengaluru
• **Architecture:** Modern buildings with traditional Indian elements

**Academic Facilities:**
• **Library:** 50,000 sq ft with 1,000+ seating capacity
• **Smart Classrooms:** Fully air-conditioned with latest technology
• **Laboratories:** State-of-the-art labs for all disciplines
• **Research Centers:** Dedicated spaces for innovation
• **Wi-Fi Campus:** High-speed internet throughout

**Residential Facilities:**
• **6 Hostels:** Separate for boys and girls
• **Room Types:** Single, double, triple sharing
• **Amenities:** 24x7 internet, security, hot water
• **Hostel Fees:** ₹60,000-96,000 per year

**Sports & Recreation:**
• Cricket & Football fields
• Basketball & Volleyball courts
• Gymnasium with modern equipment
• Badminton courts
• Table Tennis facilities
• Yoga & Dance studios

**Dining & Amenities:**
• **Food Court:** 4 dining areas, multi-cuisine
• **4 Meals Daily:** Vegetarian & non-vegetarian options
• **Medical Center:** 24x7 with resident doctor
• **ATMs & Banking:** On-campus facilities
• **Bookstore & Stationery**
• **Laundry Services**

**Student Life:**
• **50+ Student Clubs:** Technical, cultural, sports
• **Events:** Inter-college competitions, festivals
• **Cultural Activities:** Dance, music, drama, debates

Check out our Campus Gallery above to see actual photos! Would you like to schedule a campus visit?`;
        }

        // Placements and Careers
        if (msg.includes('placement') || msg.includes('job') || msg.includes('career') || 
            msg.includes('recruiter') || msg.includes('salary') || msg.includes('package')) {
            return `**Alliance University Placements - Exceptional Success! 🎯**

**2024 Placement Highlights:**
• **Placement Rate:** 93% consistent success
• **Total Recruiters:** 800+ companies
• **Job Offers:** 6,000+ annually
• **Highest Package:** ₹60.10 LPA (B.Tech CSE)
• **Average Package:** ₹8.5 LPA
• **Package Growth:** 11.8% increase in MBA packages

**Top Recruiting Companies:**
**Technology Sector:**
• Amazon, Google, Microsoft, IBM
• HCL, TCS, Infosys, Wipro
• Capgemini, Cognizant, Oracle
• Dell, HP, Bosch

**Consulting & Finance:**
• Deloitte, PwC, KPMG, Ernst & Young
• Accenture, McKinsey, Boston Consulting
• Morgan Stanley, Goldman Sachs
• HDFC Bank, Axis Bank, Kotak Mahindra

**Other Major Recruiters:**
• Hindustan Unilever, Nestlé
• Flipkart, Amazon (E-commerce)
• Aditya Birla Group, Tata Group
• Ashok Leyland, TVS Motors

**Career Support Services:**
• **Career Advancement & Networking (CAN) Cell**
• One-on-one career counseling
• Mock interviews & GD preparation
• Resume building workshops
• Industry mentorship programs
• Internship placement assistance
• Entrepreneurship development

**Sector-wise Placement Distribution:**
• IT/ITES: 25%
• Research & Consulting: 20%
• Business Development: 15%
• Finance & Banking: 10%
• Engineering: 8%
• Others: 22%

**Contact for Placements:**
📧 careers@alliance.edu.in
🌐 can.alliance.edu.in

Which industry sector interests you most for your career?`;
        }

        // Scholarships
        if (msg.includes('scholarship') || msg.includes('financial aid') || msg.includes('discount') || 
            msg.includes('waiver') || msg.includes('funding')) {
            return `**Alliance University Scholarships - ₹6 Crores Available! 🏆**

**Merit-Based Scholarships:**
• **Academic Excellence:** Up to 100% tuition fee waiver for 95%+ in Class X, XII
• **AUSAT Scholarships:** 
  - 90%+ percentile + 80%+ academics: 25% fee waiver
  - 80%+ percentile + 75%+ academics: 15% fee waiver
  - 70%+ percentile + 70%+ academics: 10% fee waiver

**National Entrance Exam Scholarships:**
• **JEE Main/SAT:** Up to 50% fee waiver for B.Tech students
• **CAT/XAT:** 15% fee waiver for female MBA candidates (70+ percentile)

**Category-Based Scholarships:**
• **SC/ST Categories:** Special scholarships with 60%+ in Class X, XII
• **Differently Abled:** Support for 40%+ permanent disability
• **Karnataka Domicile:** For students with 7+ years Karnataka education

**Sports Scholarships:**
• **International Level:** 100% tuition waiver + free accommodation & food
• **National Level:** Significant fee waiver
• **State Level:** Partial scholarships available

**Other Scholarship Programs:**
• **Alumni Scholarships:** For spouses, children, siblings of alumni
• **Employee Benefits:** For university employee families
• **Financial Need-Based:** Income evaluation required
• **PhD Support:** ₹35,000 monthly fellowship + ₹25,000 research allowance

**AUSAT Freeships (Cash Awards):**
• 90%+ AUSAT percentile: ₹50,000
• 80-89.99% AUSAT percentile: ₹25,000

**Application Process:**
📧 scholarship.au@alliance.edu.in
🗓️ Renewal deadline: July 30th annually
📋 Personal interview required
⚠️ First-come-first-served basis

**Important Notes:**
• One scholarship per student for entire program duration
• Must maintain CGPA above 6.5 each semester for renewal
• Cannot have academic gaps
• Committee decisions are final

Which type of scholarship are you eligible for? I can help you with the application process!`;
        }

        // Contact Information
        if (msg.includes('contact') || msg.includes('phone') || msg.includes('email') || 
            msg.includes('address') || msg.includes('location') || msg.includes('reach')) {
            return `**Alliance University Contact Information 📞**

**Main Campus Address:**
Alliance University
Chikkahagade Cross, Chandapura-Anekal Main Road
Anekal, Bengaluru – 562 106, Karnataka, India

**Contact Numbers:**
📞 **Main:** +91-80-26786020 / 26786021
📞 **Admissions:** +91-80-4619-9000
📞 **Career Cell:** +91-80-26786020

**Email Addresses:**
📧 **General Enquiry:** enquiry@alliance.edu.in
📧 **Admissions:** admissions@alliance.edu.in
📧 **Scholarships:** scholarship.au@alliance.edu.in
📧 **Placements:** careers@alliance.edu.in
📧 **International:** international@alliance.edu.in

**Department-Specific Contacts:**

**Engineering & Technology:**
📧 engineering@alliance.edu.in

**Business School:**
📧 mba@alliance.edu.in

**School of Law:**
📧 law@alliance.edu.in

**School of Liberal Arts:**
📧 liberalarts@alliance.edu.in

**Online Portals:**
🌐 **Main Website:** www.alliance.edu.in
🌐 **Application Portal:** apply.alliance.edu.in
🌐 **Career Portal:** can.alliance.edu.in
🌐 **Student Portal:** student.alliance.edu.in

**Social Media:**
📘 Facebook: Alliance University Official
📷 Instagram: @allianceuniversity
🐦 Twitter: @AllianceUni
📺 YouTube: Alliance University Channel

**Campus Visit:**
To schedule a campus tour, contact our admissions office or book online through our website.

**Location Benefits:**
• 21 km from Bangalore city center
• Well-connected by public transport
• University bus service available
• Close to Electronic City IT hub

How can I help you get in touch with the right department?`;
        }

        // Greeting responses
        if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('good morning') || msg.includes('good afternoon')) {
            return `Hello! 👋 Welcome to Alliance University! I'm here to help you with all your questions about our programs, admissions, campus life, and more. 

What would you like to know about Alliance University today? You can ask me about:
• **Academic Programs** (B.Tech, MBA, Law, Design)
• **Admission Process** & Requirements
• **Campus Facilities** & Student Life
• **Scholarships** & Financial Aid
• **Placements** & Career Opportunities
• **Contact Information**

How can I assist you?`;
        }

        // Thanks responses
        if (msg.includes('thank') || msg.includes('thanks') || msg.includes('appreciate')) {
            return `You're very welcome! 😊 I'm glad I could help you learn more about Alliance University. 

If you have any more questions about our programs, admissions, campus facilities, or anything else, feel free to ask anytime. I'm here to make your journey with Alliance University as smooth as possible!

Is there anything else you'd like to know about Alliance University?`;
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

Please feel free to ask me anything specific about Alliance University programs or services. What would you like to know more about?`;
    }

    async handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file');
            return;
        }

        try {
            const imageUrl = await this.fileToDataURL(file);
            this.addImageMessage(imageUrl, file.name);
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Failed to upload image. Please try again.');
        }
    }

    async handleAvatarUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const imageUrl = await this.fileToDataURL(file);
            this.userAvatarSrc = imageUrl;
            
            // Update avatar display
            const userAvatar = document.getElementById('userAvatar');
            userAvatar.innerHTML = `<img src="${imageUrl}" alt="User Avatar" class="avatar-img">`;
            
            // Save to localStorage
            localStorage.setItem('chatbot-avatar', imageUrl);
        } catch (error) {
            console.error('Error uploading avatar:', error);
            alert('Failed to upload avatar. Please try again.');
        }
    }

    fileToDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    addImageMessage(imageSrc, fileName) {
        const chatMessages = document.getElementById('chatMessages');
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container user-message';
        
        messageContainer.innerHTML = `
            <div class="message-avatar">
                <div class="user-avatar-msg">
                    ${this.userAvatarSrc ? 
                      `<img src="${this.userAvatarSrc}" alt="User" class="avatar-img">` : 
                      this.getUserInitial()}
                </div>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="image-message">
                        <img src="${imageSrc}" alt="${fileName}" style="max-width: 200px; border-radius: 8px;">
                        <p style="margin-top: 8px; font-size: 0.9em; opacity: 0.8;">${fileName}</p>
                    </div>
                    <div class="message-time">${this.formatTime(new Date())}</div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
        
        // Add bot response about image
        setTimeout(() => {
            this.addMessage('bot', "I can see you've shared an image! While I can't process images directly yet, I'm here to help with any questions about Alliance University programs, admissions, or campus information. What would you like to know?");
        }, 1000);
    }

    async exportChat() {
        if (this.messages.length === 0) {
            alert('No messages to export');
            return;
        }

        const format = await this.showExportDialog();
        if (!format) return;

        try {
            let content;
            let filename;
            let mimeType;

            if (format === 'pdf') {
                content = await this.generatePDF();
                filename = `alliance-chat-${new Date().toISOString().split('T')[0]}.pdf`;
                mimeType = 'application/pdf';
            } else {
                content = this.generateMarkdown();
                filename = `alliance-chat-${new Date().toISOString().split('T')[0]}.md`;
                mimeType = 'text/markdown';
            }

            this.downloadFile(content, filename, mimeType);
        } catch (error) {
            console.error('Export failed:', error);
            alert('Failed to export chat. Please try again.');
        }
    }

    showExportDialog() {
        return new Promise((resolve) => {
            const dialog = document.createElement('div');
            dialog.style.cssText = `
                position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                background: rgba(0,0,0,0.5); display: flex; align-items: center;
                justify-content: center; z-index: 3000;
            `;
            
            dialog.innerHTML = `
                <div style="background: var(--bg-primary); padding: 2rem; border-radius: 15px; text-align: center; max-width: 300px;">
                    <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Export Chat</h3>
                    <p style="margin-bottom: 1.5rem; color: var(--text-secondary);">Choose export format:</p>
                    <div style="display: flex; gap: 1rem; justify-content: center;">
                        <button id="exportPdf" style="padding: 0.75rem 1.5rem; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer;">PDF</button>
                        <button id="exportMd" style="padding: 0.75rem 1.5rem; background: var(--bg-glass); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;">Markdown</button>
                        <button id="exportCancel" style="padding: 0.75rem 1.5rem; background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;">Cancel</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(dialog);
            
            dialog.querySelector('#exportPdf').onclick = () => {
                document.body.removeChild(dialog);
                resolve('pdf');
            };
            
            dialog.querySelector('#exportMd').onclick = () => {
                document.body.removeChild(dialog);
                resolve('markdown');
            };
            
            dialog.querySelector('#exportCancel').onclick = () => {
                document.body.removeChild(dialog);
                resolve(null);
            };
        });
    }

    generateMarkdown() {
        let markdown = `# Alliance University Chat Export\n\n`;
        markdown += `**Date:** ${new Date().toLocaleString()}\n`;
        markdown += `**Messages:** ${this.messages.length}\n\n`;
        markdown += `---\n\n`;
        
        this.messages.forEach(msg => {
            const sender = msg.sender === 'user' ? '👤 **You**' : '🤖 **Alliance Bot**';
            const time = this.formatTime(msg.timestamp);
            markdown += `${sender} *(${time})*\n\n${msg.content}\n\n---\n\n`;
        });
        
        return markdown;
    }

    async generatePDF() {
        // Simple PDF generation - in a real app, you'd use a library like jsPDF
        const content = this.generateMarkdown();
        return new Blob([content], { type: 'text/plain' });
    }

    downloadFile(content, filename, mimeType) {
        const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
    }

    clearChat() {
        if (this.messages.length === 0) return;
        
        if (confirm('Are you sure you want to clear the chat history?')) {
            this.messages = [];
            this.sessionMemory = [];
            this.messageCount = 0;
            
            document.getElementById('chatMessages').innerHTML = '';
            document.getElementById('welcomeSection').style.display = 'flex';
            document.getElementById('messageCount').textContent = '0';
            
            // Clear localStorage
            localStorage.removeItem('chatbot-messages');
            localStorage.removeItem('chatbot-session');
            
            console.log('Chat cleared');
        }
    }

    setupWebSocket() {
        // Simulate WebSocket connection
        this.isConnected = true;
        console.log('WebSocket connection established (simulated)');
        
        // Simulate occasional disconnection for demo
        setInterval(() => {
            this.updateConnectionStatus();
        }, 30000);
    }

    updateConnectionStatus() {
        const indicator = document.getElementById('connectionIndicator');
        const text = document.getElementById('connectionText');
        
        if (this.isConnected) {
            indicator.className = 'fas fa-circle';
            indicator.style.color = '#10b981';
            text.textContent = 'Connected';
        } else {
            indicator.className = 'fas fa-circle';
            indicator.style.color = '#ef4444';
            text.textContent = 'Disconnected';
        }
    }

    playNotificationSound() {
        if (!this.notificationEnabled) return;
        
        try {
            const audio = document.getElementById('notificationSound');
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } catch (error) {
            console.log('Notification sound failed:', error);
        }
    }

    saveSessionData() {
        const sessionData = {
            messages: this.messages,
            sessionMemory: this.sessionMemory,
            messageCount: this.messageCount,
            timestamp: Date.now()
        };
        
        localStorage.setItem('chatbot-session', JSON.stringify(sessionData));
    }

    loadSessionData() {
        try {
            const saved = localStorage.getItem('chatbot-session');
            if (saved) {
                const data = JSON.parse(saved);
                
                // Only load if session is less than 24 hours old
                if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
                    this.messages = data.messages || [];
                    this.sessionMemory = data.sessionMemory || [];
                    this.messageCount = data.messageCount || 0;
                    
                    // Restore chat messages
                    if (this.messages.length > 0) {
                        document.getElementById('welcomeSection').style.display = 'none';
                        this.messages.forEach(msg => {
                            this.addMessage(msg.sender, msg.content, new Date(msg.timestamp));
                        });
                    }
                    
                    document.getElementById('messageCount').textContent = this.messageCount;
                }
            }
            
            // Load saved avatar
            const savedAvatar = localStorage.getItem('chatbot-avatar');
            if (savedAvatar) {
                this.userAvatarSrc = savedAvatar;
                const userAvatar = document.getElementById('userAvatar');
                userAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Avatar" class="avatar-img">`;
            }
        } catch (error) {
            console.error('Failed to load session data:', error);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global functions for HTML event handlers
window.sendQuickMessage = function(message) {
    chatbot.sendQuickMessage(message);
};

window.exportChat = function() {
    chatbot.exportChat();
};

window.clearChat = function() {
    chatbot.clearChat();
};

// Initialize the chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new AllianceChatbot();
});

// Service Worker Registration for PWA features
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(registration => console.log('SW registered'))
        .catch(error => console.log('SW registration failed'));
}