# Overview

This is a full-stack chatbot application specifically designed for Alliance University, Bangalore. The chatbot serves as an intelligent virtual assistant that helps prospective and current students with comprehensive information about courses, admissions, placements, campus facilities, scholarships, and more. It features real-time communication via WebSockets, automated contact collection, phone/email validation, and Alliance University branded UI with the university logo.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: Custom WebSocket hook for chat functionality

## Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Web Framework**: Express.js for HTTP server and API endpoints
- **WebSocket**: Native WebSocket implementation for real-time chat communication
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Session Management**: UUID-based session tracking for chat conversations

## Data Storage Solutions
- **Current**: In-memory storage using Maps for users, messages, and contacts
- **Database Ready**: Drizzle ORM configured with PostgreSQL schema for future migration
- **Schema**: Defined tables for users, messages, and contacts with proper relationships

## Authentication and Authorization
- **Current**: No authentication implemented (university assistant is public)
- **Future Ready**: User schema and authentication hooks prepared for implementation
- **Session Management**: WebSocket connections tracked with unique session IDs

## External Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **UI Components**: Extensive Radix UI component collection for accessibility
- **Form Handling**: React Hook Form with Zod validation resolvers
- **Date Utilities**: date-fns for timestamp formatting
- **Development**: Replit-specific plugins for development environment integration

## Key Design Decisions

### Alliance University Specific Features
- Custom branded bot responses for Alliance University programs (B.Tech, MBA, Law, etc.)
- Real-time phone number and email validation with appropriate Alliance-specific responses
- Alliance University logo integration throughout the chat interface
- Specific information about courses, fees, admissions, placements, and scholarships
- Quick action buttons for common queries (B.Tech Programs, MBA, Admissions, Placements, etc.)
- Interactive university facilities image with clickable hotspots (Academic Programs, Career Guidance, Campus Life, Scholarships)
- Modal popups with detailed information for each facility section
- Seamless integration between interactive image and chatbot functionality

### WebSocket Implementation
- Custom WebSocket server on `/ws` path to avoid conflicts with Vite HMR
- Session-based message tracking without requiring user authentication
- Typing indicators and real-time message delivery
- Alliance-specific bot intelligence with university information

### Component Architecture
- Modular UI components following shadcn/ui patterns
- Custom components for chat-specific functionality (MessageBubble, TypingIndicator, ContactModal)
- Alliance University logo integration in bot avatars and headers
- Form validation with regex patterns for phone and email validation

### Data Validation
- Phone number validation: 10-digit format with Alliance University contact information
- Email validation: Standard email regex pattern with university-specific responses
- Zod schemas for type-safe data validation throughout the application

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Custom hooks for mobile detection
- Responsive chat interface optimized for both desktop and mobile
- Alliance University branding and color scheme

### Development Experience
- TypeScript throughout the stack for type safety
- Hot module replacement with Vite
- Path aliases for clean import statements
- ESM modules for modern JavaScript features
- Custom SVG logo for Alliance University branding