# Pool Shot Advisor

## Overview

Pool Shot Advisor is an AI-powered mobile-first web application that helps pool players analyze table layouts and receive shot recommendations. Users capture images of pool tables via camera or upload, and the application uses Claude Vision API to detect ball positions, analyze possible shots, and provide detailed recommendations with visual overlays showing optimal shot paths.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite as build tool and dev server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens

**Design Pattern:**
The frontend follows a component-based architecture with three main screen states managed in the Home page:
1. Camera capture screen - handles device camera access and image upload
2. Processing screen - displays loading state during AI analysis
3. Results screen - visualizes shot recommendations with SVG overlays

**Key Architectural Decisions:**
- Mobile-first responsive design with safe area handling
- Camera API integration with fallback to file upload
- Real-time video preview with adjustable grid overlay and camera switching
- SVG-based shot visualization overlaid on captured images
- Tab-based navigation for viewing recommended vs alternative shots

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js
- TypeScript with ES modules
- In-memory storage (MemStorage class) for shot analysis data
- Anthropic Claude SDK for vision analysis

**API Design:**
RESTful API with single analysis endpoint:
- `POST /api/analyze` - Accepts base64 image data, returns shot analysis with ball positions and recommendations

**Key Architectural Decisions:**
- Modular route registration pattern with HTTP server factory
- In-memory storage implementation (IStorage interface) allows easy migration to database
- Separation of concerns: routes, storage, and AI service in distinct modules
- Request/response logging middleware for API debugging
- Zod schema validation for type-safe data handling

### Data Models

**Database Schema (Drizzle ORM):**
Configured for PostgreSQL but currently using in-memory storage:

```typescript
shotAnalyses {
  id: varchar (primary key)
  imageData: text (base64 encoded image)
  analysisResult: jsonb (structured analysis data)
  createdAt: timestamp
}
```

**Analysis Result Structure:**
- Ball positions with normalized coordinates (0-1 range)
- Cue ball position
- Recommended shot with difficulty rating, success probability, power level
- Shot path visualization data (cue-to-ball and ball-to-pocket vectors)
- Alternative shot recommendations
- Table analysis metadata (balls remaining, blocking balls, etc.)
- AI confidence metrics

**Type Safety:**
- Shared schema definitions between client and server via `@shared/schema`
- Drizzle-Zod integration for runtime validation
- TypeScript interfaces for all data structures

### AI Integration

**Service:** Anthropic Claude Vision API (claude-sonnet-4-20250514)

**Functionality:**
- Computer vision for pool table and ball detection
- Position estimation with normalized coordinates
- Shot trajectory calculation
- Difficulty and success probability scoring
- Natural language shot instructions

**Data Flow:**
1. Client captures/uploads image → base64 encoding
2. Server receives base64 string
3. Claude Vision API analyzes image
4. Structured JSON response validated against schema
5. Analysis stored with generated UUID
6. Results returned to client for visualization

### Development & Build

**Development Mode:**
- Vite dev server with HMR
- Express middleware mode for API proxy
- TSX for TypeScript execution
- Replit-specific plugins (cartographer, dev banner, error overlay)

**Production Build:**
- Vite bundles client to `dist/public`
- esbuild bundles server to `dist` with external package references
- Static file serving from built client bundle
- Environment-based configuration (NODE_ENV)

**Type Checking:**
- Strict TypeScript configuration
- Path aliases for clean imports (@/, @shared/, @assets/)
- Incremental compilation with build info cache

## External Dependencies

### Third-Party Services

**Anthropic Claude API:**
- Vision analysis service
- Requires `ANTHROPIC_API_KEY` environment variable
- Model: claude-sonnet-4-20250514

**Neon Database (Configured but not actively used):**
- PostgreSQL-compatible serverless database
- Drizzle ORM configuration points to Neon
- Requires `DATABASE_URL` environment variable
- Currently using in-memory storage instead

### Key Libraries

**UI Framework:**
- @radix-ui/* - Accessible component primitives (40+ packages)
- class-variance-authority - Component variant styling
- tailwindcss - Utility-first CSS framework
- lucide-react - Icon library

**Data & Validation:**
- drizzle-orm & drizzle-kit - TypeScript ORM
- zod & drizzle-zod - Schema validation
- @tanstack/react-query - Server state management

**Utilities:**
- date-fns - Date manipulation
- nanoid - Unique ID generation
- wouter - Lightweight routing
- react-hook-form - Form state management

**Development:**
- vite - Build tool and dev server
- tsx - TypeScript execution
- esbuild - Server bundling
- @replit/* plugins - Replit IDE integration