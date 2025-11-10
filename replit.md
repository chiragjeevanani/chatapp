# ChatApp - Real-Time Messaging Application

## Overview

ChatApp is a full-stack real-time messaging application that enables one-to-one text and image communication. The application features user authentication with JWT, WebSocket-based real-time messaging, presence tracking, typing indicators, read receipts, and message deletion capabilities. Built with a modern tech stack, it provides a responsive, Material Design-inspired interface optimized for messaging workflows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool for fast development and optimized production builds
- Wouter for lightweight client-side routing

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and data synchronization
- Context API for global auth state (AuthContext) and WebSocket connection management (SocketContext)
- Local component state for UI interactions

**Real-Time Communication**
- WebSocket client for bidirectional communication with the server
- Custom SocketContext provider abstracts WebSocket connection lifecycle and message handling
- Automatic reconnection and connection state tracking

**UI Component System**
- Shadcn UI component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Material Design 3 principles adapted for messaging interfaces
- Comprehensive design system defined in `design_guidelines.md` with typography scale, spacing primitives, and component specifications

**Form Handling & Validation**
- React Hook Form for form state management
- Zod schemas for runtime validation (defined in `shared/schema.ts`)
- `@hookform/resolvers` for integrating Zod with React Hook Form

### Backend Architecture

**Server Framework**
- Express.js running on Node.js for HTTP request handling
- WebSocket server (ws package) for real-time bidirectional communication
- Hybrid architecture serving both REST API endpoints and WebSocket connections

**Authentication & Authorization**
- JWT (JSON Web Tokens) for stateless authentication
- bcrypt for password hashing with salt rounds
- Custom auth middleware (`authMiddleware`) validates JWT tokens on protected routes
- Token stored client-side in localStorage and sent via Authorization header

**Database & ORM**
- MongoDB as the primary database (via Mongoose ODM)
- Note: The codebase includes Drizzle configuration for PostgreSQL, but the actual implementation uses MongoDB with Mongoose models
- Two main collections: Users and Messages
- Mongoose schemas enforce data structure and validation

**Data Models**
- User: username, email, hashed password, avatar URL, online status, last seen timestamp
- Message: sender/receiver IDs, message type (text/image), content, timestamp, soft delete flag, read receipts array
- Indexes on frequently queried fields (senderId, receiverId, timestamp)

**WebSocket Real-Time Features**
- Connection management with user ID mapping
- Heartbeat mechanism (ping/pong) to detect disconnected clients
- Event-driven architecture for:
  - New messages (broadcast to recipient)
  - Typing indicators (temporary notification)
  - Read receipts (message status updates)
  - User presence (online/offline status)
  - Message deletion (soft delete notifications)

**File Upload & Storage**
- Multer middleware for multipart form data handling
- In-memory storage for file uploads (no disk persistence during upload)
- Cloudinary SDK for cloud-based image storage and CDN delivery
- Image URLs stored in database, actual files hosted on Cloudinary

### External Dependencies

**Third-Party Services**

1. **MongoDB Atlas** (Database)
   - Cloud-hosted MongoDB database
   - Connection string configured via `MONGO_URI` environment variable
   - Handles all persistent data storage

2. **Cloudinary** (Image Storage & CDN)
   - Cloud-based image hosting and transformation service
   - Credentials configured via environment variables:
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`
   - Provides public URLs for uploaded images with automatic optimization

**Key NPM Dependencies**

- **Authentication**: jsonwebtoken, bcrypt
- **Database**: mongoose, @neondatabase/serverless (Drizzle setup, not actively used)
- **Real-time**: ws (WebSocket server)
- **File Upload**: multer, cloudinary
- **Frontend**: react, wouter, @tanstack/react-query
- **UI Components**: @radix-ui/* (comprehensive set of accessible primitives)
- **Styling**: tailwindcss, class-variance-authority, clsx, tailwind-merge
- **Forms**: react-hook-form, @hookform/resolvers, zod
- **Utilities**: date-fns (date formatting)

**Development & Build Tools**
- TypeScript for type safety across the stack
- tsx for running TypeScript in development
- esbuild for production server bundling
- Vite plugins: runtime error overlay, Replit-specific tooling

**Environment Configuration**
Required environment variables:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for signing JWTs
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials
- `DATABASE_URL`: PostgreSQL connection (for Drizzle, currently unused)