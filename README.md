# Alliance University Chatbot

A comprehensive, responsive chatbot web application specifically designed for Alliance University, Bangalore. This intelligent virtual assistant helps prospective and current students with information about courses, admissions, placements, campus facilities, scholarships, and more.

## 🌟 Features

### Core Functionality
- **Smart Conversation Flow**: Collects user details (name, phone, email) before providing assistance
- **University-Specific Intelligence**: Comprehensive knowledge about Alliance University programs and services
- **Real-time Validation**: Phone number (10-digit) and email format validation
- **Session Persistence**: Saves user data and conversation history in browser storage
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

### User Experience
- **Professional UI**: Alliance University branded design with blue, white, and gold color scheme
- **Smooth Animations**: Typing indicators, message animations, and smooth transitions
- **Quick Suggestions**: Pre-defined buttons for common queries
- **Clear Chat Function**: Reset conversation and start fresh
- **Accessibility**: High contrast support, reduced motion preferences, and keyboard navigation

### Technical Features
- **Pure JavaScript**: No external dependencies, runs entirely in the browser
- **Local Storage**: Session data persistence without backend requirements
- **Cross-Browser Compatible**: Works in all modern browsers
- **SEO Optimized**: Proper meta tags and semantic HTML structure

## 🎓 Alliance University Information Covered

### Academic Programs
- **B.Tech Programs**: CSE, AI/ML, AI & Data Science, Aerospace, Mechanical, Civil, ECE, Cyber Security, Cloud Computing, Blockchain
- **MBA Program**: IACBE accredited, multiple specializations
- **Law Programs**: BA LLB, BBA LLB, LLM
- **Other Programs**: BCom, BBA, Design, PhD programs

### Key Information
- **Fees Structure**: Detailed fee information for all programs
- **Admission Process**: Requirements, entrance exams, application procedures
- **Scholarships**: ₹6 crores in annual scholarships
- **Placements**: 800+ recruiters, average ₹8.3 LPA, highest ₹60 LPA
- **Campus Facilities**: 60-acre campus, hostels, sports, libraries
- **Contact Information**: Phone numbers, email, address

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone or Download the Project**
   ```bash
   git clone <repository-url>
   cd alliance-university-chatbot
   ```

2. **Start the Server**
   ```bash
   npm start
   # or
   node server.js
   ```

3. **Open in Browser**
   - Visit `http://localhost:5000`
   - The chatbot will automatically initialize

### Alternative Setup (Static Hosting)
You can also serve the files using any static web server:
```bash
# Using Python 3
python3 -m http.server 8000

# Using PHP
php -S localhost:8000

# Using live-server (if installed)
live-server
```

## 📁 Project Structure

```
alliance-university-chatbot/
├── index.html              # Main HTML file
├── style.css               # Comprehensive CSS styles
├── script.js               # Main JavaScript application
├── server.js               # Simple Node.js static server
├── package.json            # Project configuration
├── README.md               # This file
└── images/
    └── university-logo.svg  # Alliance University logo
```

## 🎨 Customization

### Branding
- **Logo**: Replace `images/university-logo.svg` with your institution's logo
- **Colors**: Modify CSS variables in `style.css` under `:root` selector
- **University Info**: Update the `universityDB` object in `script.js`

### Content Updates
- **Bot Responses**: Modify the `getBotResponse()` function in `script.js`
- **University Data**: Update information in the `universityDB` object
- **Quick Suggestions**: Change options in the `QUICK_ACTIONS` array (HTML)

### Styling
- **Theme Colors**: Edit CSS custom properties in `style.css`
- **Layout**: Modify responsive breakpoints and grid layouts
- **Animations**: Adjust animation timings and effects

## 💬 Conversation Flow

1. **Welcome**: Bot greets the user and introduces Alliance University
2. **Name Collection**: Asks for user's full name
3. **Phone Collection**: Requests 10-digit phone number with validation
4. **Email Collection**: Asks for email address with format validation
5. **Conversation**: Provides comprehensive assistance about Alliance University

### Sample Interaction
```
Bot: Hello! Welcome to Alliance University. I'm here to assist you...
Bot: To get started, could you please tell me your full name?
User: John Smith
Bot: Nice to meet you, John! Now, could you please share your phone number?
User: 9876543210
Bot: ✅ Phone number accepted! Finally, please provide your email address.
User: john@email.com
Bot: 📧 Email looks good! I'm now ready to assist you with Alliance University!
```

## 🔧 Technical Details

### Browser Compatibility
- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

### Performance Optimizations
- Lazy loading of images
- Efficient scroll handling
- Minimal DOM manipulation
- CSS animations with GPU acceleration

### Security Features
- XSS prevention with HTML escaping
- No external API dependencies
- Local storage only (no server-side data storage)
- CORS headers for development

## 📱 Mobile Responsiveness

The chatbot is fully responsive and includes:
- Touch-friendly interface
- Optimized for small screens
- Swipe gestures support
- Mobile keyboard handling
- Adaptive font sizes

## 🎯 Use Cases

### For Prospective Students
- Course information and comparisons
- Admission requirements and deadlines
- Fee structure and payment options
- Scholarship opportunities
- Campus facilities and life

### For Current Students
- Academic support information
- Campus facilities
- Placement preparation
- Contact information for departments

### For Parents
- Comprehensive program information
- Safety and security details
- Financial information
- Campus visit arrangements

## 🔍 SEO Features

- Semantic HTML structure
- Proper meta tags
- Open Graph tags for social sharing
- Descriptive alt texts for images
- Accessible navigation

## 🤝 Contributing

To contribute to this project:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Areas for Enhancement
- Integration with real AI/NLP services
- Backend integration for data persistence
- Analytics and usage tracking
- Multi-language support
- Voice interaction capabilities

## 📞 Support

For technical support or questions about Alliance University:
- **Email**: enquiry@alliance.edu.in
- **Phone**: +91 80 4619 9000
- **Admissions**: +91 96200 09825
- **Website**: www.alliance.edu.in

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏆 Acknowledgments

- Alliance University for institutional information
- Modern web standards and best practices
- Responsive design principles
- Accessibility guidelines (WCAG 2.1)

---

**Built with ❤️ for Alliance University**

*Last updated: August 2025*