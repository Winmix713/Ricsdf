# WinMix Sports Prediction Platform

## Overview

WinMix is an AI-powered sports prediction platform that enables users to make informed betting decisions through real-time odds tracking, machine learning-driven insights, and comprehensive analytics. The platform supports multiple sports (football, basketball, tennis) and provides features including live match tracking, prediction history, leaderboards, and administrative tools for platform management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- TanStack React Query for server state management and data fetching with automatic caching

**UI Component System**
- Shadcn/ui component library (New York variant) with Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system based on Material Design principles for data-heavy interfaces
- Custom CSS variables for theming supporting light/dark modes
- Typography: Inter font family for body text, Roboto Mono for numerical data

**State Management**
- React Context API for authentication state (AuthContext)
- React Context API for theme management (ThemeProvider)
- TanStack Query for all server data with query invalidation patterns
- Local storage for user session persistence

**Key Design Decisions**
- Component-driven architecture with reusable UI primitives
- Form handling via react-hook-form with Zod schema validation
- Toast notifications for user feedback
- Responsive design with mobile-first breakpoints
- Data visualization using Recharts library for analytics

### Backend Architecture

**Server Framework**
- Express.js HTTP server with TypeScript
- HTTP server instance for potential WebSocket upgrades
- Custom middleware for request logging with timestamps
- JSON body parsing with raw body preservation for webhooks

**API Design**
- RESTful API endpoints under `/api` prefix
- Header-based authentication using `X-User-Id` custom header (simple auth pattern)
- Role-based access control with middleware (`requireAuth`, `requireAdmin`)
- Separation of concerns: routes definition, business logic, and data access

**Authentication & Authorization**
- Username/password authentication (stored credentials in database)
- Session management via localStorage on client (user object stored directly)
- Role-based permissions: "user" and "admin" roles
- Middleware guards for protected routes

**Build & Deployment**
- esbuild for server bundling with selective dependency bundling
- Vite for client bundling with SSR-ready middleware mode
- Separate build outputs: `dist/public` for client, `dist` for server
- Production-ready with static file serving fallback to index.html

### Data Storage Solutions

**Database**
- PostgreSQL as the primary relational database
- Neon Database serverless driver (`@neondatabase/serverless`) for connection pooling
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with TypeScript types generated from Drizzle schemas

**Database Schema**
- **Users**: Authentication, balance tracking, prediction statistics
- **Teams**: Sports team information with league/country metadata
- **Matches**: Game data with home/away teams, scores, odds, status tracking
- **Predictions**: User predictions linked to matches with stake, odds, status

**Data Access Pattern**
- Storage abstraction layer (`IStorage` interface) for database operations
- Centralized data access through storage module
- Type-safe queries using Drizzle ORM with TypeScript inference
- Support for complex queries: joins (MatchWithTeams), aggregations (stats, leaderboards)

**Schema Migration**
- Drizzle Kit for schema migrations in `./migrations` directory
- `db:push` script for development schema synchronization
- Environment-based database URL configuration

### External Dependencies

**Core Libraries**
- **Drizzle ORM** (`drizzle-orm`, `drizzle-zod`): Database ORM with Zod schema integration
- **Neon Database** (`@neondatabase/serverless`): Serverless PostgreSQL driver
- **TanStack React Query**: Server state management and caching
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management with validation
- **Recharts**: Data visualization and charting

**UI Component Libraries**
- **Radix UI**: Unstyled, accessible component primitives (20+ components)
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **class-variance-authority**: Type-safe component variants
- **date-fns**: Date manipulation and formatting

**Development Tools**
- **TypeScript**: Static type checking across client/server/shared code
- **Vite Plugins**: Development banner, error overlay, cartographer (Replit-specific)
- **ESBuild**: Fast server bundling for production

**Potential Future Integrations**
- AI/ML services for prediction algorithms (noted in dashboard stats interface)
- Real-time data providers for live match updates
- Payment processing for deposits/withdrawals (balance system exists)
- Email services for notifications (mentioned in admin settings)
- External sports data APIs for match odds and team information