# Overview

This is a full-stack chatbot application for a university (Alliance University) built with React frontend and Node.js backend. The chatbot serves as a university assistant that can help with information about courses, admissions, campus facilities, and more. It features real-time communication via WebSockets, contact information collection with validation, and a modern UI built with shadcn/ui components.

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

### WebSocket Implementation
- Custom WebSocket server on `/ws` path to avoid conflicts with Vite HMR
- Session-based message tracking without requiring user authentication
- Typing indicators and real-time message delivery

### Component Architecture
- Modular UI components following shadcn/ui patterns
- Custom components for chat-specific functionality (MessageBubble, TypingIndicator, ContactModal)
- Form validation with regex patterns for phone and email validation

### Data Validation
- Phone number validation: 10-digit format
- Email validation: Standard email regex pattern
- Zod schemas for type-safe data validation throughout the application

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Custom hooks for mobile detection
- Responsive chat interface optimized for both desktop and mobile

### Development Experience
- TypeScript throughout the stack for type safety
- Hot module replacement with Vite
- Path aliases for clean import statements
- ESM modules for modern JavaScript features