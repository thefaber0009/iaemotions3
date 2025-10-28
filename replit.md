# EmoLearn - Emotional Recognition Platform

## Overview

EmoLearn is a comprehensive emotional recognition platform designed to detect and analyze student emotions through facial recognition technology. The platform provides personalized recommendations and administrative alert systems to support student wellbeing in educational environments.

**IMPORTANTE**: Este proyecto ha sido reestructurado para desarrollo local y producción en AWS. Ya no depende de servicios de Replit.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js con estrategia local (email/password)
- **Session Management**: Express session con almacenamiento en memoria
- **Real-time Communication**: WebSocket server for live updates
- **API Design**: RESTful API with proper error handling and logging
- **Security**: bcrypt para hash de contraseñas

### Data Storage Solutions
- **Primary Database**: MySQL 8.0+ con Drizzle ORM
- **Database Provider**: MySQL local o AWS RDS
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Storage**: In-memory session storage

## Key Components

### Authentication System
- **Provider**: Replit Auth with OIDC integration
- **Session Management**: Secure session handling with MySQL persistence
- **User Management**: Automatic user creation and profile management
- **Security**: HTTP-only cookies with proper CSRF protection

### Emotion Detection System
- **Technology**: Face-api.js for client-side facial emotion recognition
- **Real-time Processing**: Continuous emotion monitoring with confidence scoring
- **Data Recording**: Automatic storage of emotion data with timestamps
- **Camera Integration**: WebRTC camera access with proper permissions

### Student Management
- **Registration**: Multi-step student profile creation
- **Profile Management**: Age, grade, and institution tracking
- **Relationship Mapping**: User-to-student profile associations

### Alert System
- **Real-time Monitoring**: Automatic detection of concerning emotional patterns
- **Alert Classification**: Critical, warning, and informational alert levels
- **Administrative Dashboard**: Centralized alert management interface
- **WebSocket Notifications**: Live updates for administrators

### Recommendation Engine
- **Personalized Content**: Music, motivational messages, and exercises
- **Emotion-based Filtering**: Content recommendations based on detected emotions
- **Interactive Elements**: Actionable recommendations with progress tracking

## Data Flow

1. **User Authentication**: Users authenticate via Replit Auth, creating sessions in MySQL
2. **Student Registration**: New users complete student profile creation
3. **Emotion Detection**: Real-time facial analysis captures emotional states
4. **Data Storage**: Emotion records stored with confidence scores (as double) and timestamps
5. **Alert Generation**: System analyzes patterns and creates alerts for concerning trends
6. **Real-time Updates**: WebSocket connections push updates to administrative interfaces
7. **Recommendations**: System provides personalized content based on emotional state

## External Dependencies

### Core Dependencies
- **mysql2**: MySQL client for Node.js
- **drizzle-orm**: Type-safe database ORM
- **face-api.js**: Client-side facial recognition (dynamically imported)
- **@tanstack/react-query**: Server state management
- **wouter**: Lightweight React routing

### UI and Styling
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### Authentication and Security
- **openid-client**: OIDC authentication
- **passport**: Authentication middleware
- **express-session**: Session management

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 runtime
- **Database**: MySQL 8.0+ (compatible with local MySQL or AWS RDS)
- **Development Server**: Vite dev server with Express backend
- **Hot Reload**: Automatic reloading for both frontend and backend changes

### Production Build
- **Frontend**: Vite build process generates optimized static assets
- **Backend**: ESBuild bundles server code for production
- **Deployment Target**: Replit Autoscale deployment
- **Port Configuration**: External port 80 mapping to internal port 5000

### Environment Configuration
- **Database**: MySQL database with DATABASE_URL environment variable
- **Session Management**: Secure session secret configuration
- **OIDC Setup**: Replit domain and issuer URL configuration
- **Build Process**: Parallel frontend and backend build processes

## Recent Changes
- October 28, 2025: Database configuration for multiple environments
  - Configured PostgreSQL for Replit development environment
  - Created MySQL schema and migration guide for AWS/local production
  - Updated timestamp fields with proper `mode: "date"` configuration
  - Changed confidence field to double precision for better accuracy
  - Created comprehensive guides for AWS deployment and local MySQL setup
  - Configured ecosystem.config.js for PM2 production deployment
  - Added schema.mysql.ts and MIGRACION-MYSQL.md for easy MySQL migration
- June 25, 2025: Complete mobile app redesign transformation
  - Redesigned UI to mobile-first app interface
  - Implemented glassmorphism effects and modern gradients
  - Added mobile navigation with bottom tab bar
  - Updated all components with rounded corners and app-style cards
  - Transformed emotion detection interface for mobile experience
  - Enhanced recommendations with modern card layouts
- June 25, 2025: AWS deployment configuration
  - Created comprehensive AWS deployment guide
  - Configured production build scripts and PM2 process management
  - Set up Nginx configuration for reverse proxy and SSL
  - Prepared CloudFormation templates for infrastructure as code
  - Added monitoring and logging configuration for production

## Changelog
- June 25, 2025. Initial setup
- June 25, 2025. Mobile app design transformation completed

## User Preferences

Preferred communication style: Simple, everyday language.
Design preference: Mobile app interface with modern, clean aesthetics.